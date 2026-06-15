import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  WhatsappCampaign,
  WhatsappCampaignDocument,
} from '../schemas/campaign.schema';
import {
  BroadcastLog,
  BroadcastLogDocument,
} from '../schemas/broadcast-log.schema';
import { WhatsappService } from './whatsapp.service';
import { WhatsappTemplatesService } from './templates.service';
import { randomDelayMs, sleep } from '../utils/delay.util';
import { QueueItem } from '../utils/queue-manager';
import { renderTemplate } from '../utils/template-renderer';

@Injectable()
export class WhatsappQueueService {
  private readonly logger = new Logger(WhatsappQueueService.name);
  private readonly queue: QueueItem[] = [];
  private readonly successfulSendTimestamps: number[] = [];
  private readonly groupLastSentAt = new Map<string, number>();
  private readonly maxPerMinute: number;
  private readonly maxPerHour: number;
  private readonly maxPerDay: number;
  private readonly groupCooldownMs: number;
  private readonly minDelaySeconds: number;
  private readonly maxDelaySeconds: number;
  private readonly failurePauseThreshold: number;
  private readonly riskProfile:
    | 'conservative'
    | 'balanced'
    | 'spread-24h'
    | 'aggressive';
  private processing = false;
  private paused = false;
  private pausedReason?: string;
  private consecutiveFailures = 0;
  private nextAllowedAt?: number;

  constructor(
    @InjectModel(WhatsappCampaign.name)
    private readonly campaignModel: Model<WhatsappCampaignDocument>,
    @InjectModel(BroadcastLog.name)
    private readonly logModel: Model<BroadcastLogDocument>,
    private readonly whatsappService: WhatsappService,
    private readonly templatesService: WhatsappTemplatesService,
    private readonly configService: ConfigService,
  ) {
    this.riskProfile = this.readRiskProfile();
    const defaults = this.getProfileDefaults(this.riskProfile);
    this.maxPerMinute = this.readPositiveInt(
      'WHATSAPP_MAX_PER_MINUTE',
      defaults.maxPerMinute,
    );
    this.maxPerHour = this.readPositiveInt(
      'WHATSAPP_MAX_PER_HOUR',
      defaults.maxPerHour,
    );
    this.maxPerDay = this.readPositiveInt('WHATSAPP_MAX_PER_DAY', defaults.maxPerDay);
    this.groupCooldownMs =
      this.readPositiveInt(
        'WHATSAPP_GROUP_COOLDOWN_SECONDS',
        defaults.groupCooldownSeconds,
      ) * 1000;
    this.minDelaySeconds = this.readPositiveInt(
      'WHATSAPP_MIN_DELAY_SECONDS',
      defaults.minDelaySeconds,
    );
    this.maxDelaySeconds = Math.max(
      this.minDelaySeconds,
      this.readPositiveInt('WHATSAPP_MAX_DELAY_SECONDS', defaults.maxDelaySeconds),
    );
    this.failurePauseThreshold = this.readPositiveInt(
      'WHATSAPP_FAILURE_PAUSE_THRESHOLD',
      defaults.failurePauseThreshold,
    );
  }

  getStatus() {
    this.pruneSendHistory();
    const now = Date.now();
    return {
      pending: this.queue.length,
      processing: this.processing,
      paused: this.paused,
      pausedReason: this.pausedReason,
      recentFailures: this.consecutiveFailures,
      nextAllowedAt: this.nextAllowedAt
        ? new Date(this.nextAllowedAt).toISOString()
        : undefined,
      safety: {
        riskProfile: this.riskProfile,
        maxPerMinute: this.maxPerMinute,
        maxPerHour: this.maxPerHour,
        maxPerDay: this.maxPerDay,
        groupCooldownSeconds: Math.round(this.groupCooldownMs / 1000),
        minDelaySeconds: this.minDelaySeconds,
        maxDelaySeconds: this.maxDelaySeconds,
        failurePauseThreshold: this.failurePauseThreshold,
        sentLastMinute: this.countSince(now - 60_000),
        sentLastHour: this.countSince(now - 60 * 60_000),
        sentLastDay: this.countSince(now - 24 * 60 * 60_000),
      },
    };
  }

  pause() {
    this.paused = true;
    this.pausedReason = 'manual';
    return this.getStatus();
  }

  resume() {
    this.paused = false;
    this.pausedReason = undefined;
    this.consecutiveFailures = 0;
    void this.process();
    return this.getStatus();
  }

  async enqueueCampaign(campaignId: string) {
    const campaign = await this.campaignModel.findById(campaignId).exec();
    if (!campaign) return;

    campaign.status = 'queued';
    await campaign.save();

    const seenRecipients = new Set<string>();
    campaign.recipientIds.forEach((recipientId, index) => {
      const recipientType = campaign.recipientTypes[index] ?? 'contact';
      const key = `${recipientType}:${recipientId}`;
      if (seenRecipients.has(key)) return;
      seenRecipients.add(key);
      this.queue.push({
        campaignId,
        recipientId,
        recipientType,
        attempts: 0,
      });
    });

    void this.process();
  }

  private async process() {
    if (this.processing || this.paused) return;
    this.processing = true;

    while (!this.paused && this.queue.length > 0) {
      const item = this.queue.shift();
      if (!item) continue;
      const waitMs = this.getRequiredWaitMs(item);
      if (waitMs === Infinity) {
        this.autoPause('daily-limit');
        this.queue.unshift(item);
        break;
      }
      if (waitMs > 0) {
        this.nextAllowedAt = Date.now() + waitMs;
        this.queue.unshift(item);
        await sleep(waitMs);
        this.nextAllowedAt = undefined;
        continue;
      }

      const campaign = await this.campaignModel.findById(item.campaignId).exec();
      if (!campaign) continue;

      campaign.status = 'sending';
      await campaign.save();

      try {
        const template = campaign.templateId
          ? await this.templatesService.findById(campaign.templateId.toString())
          : undefined;
        const body = renderTemplate(template?.body ?? campaign.messageBody ?? '', {
          ...campaign.variables,
          campaign_name: campaign.name,
        });

        const mediaPath = campaign.mediaUrls[0] ?? template?.mediaUrl;
        if (mediaPath) {
          await this.whatsappService.sendMedia(
            item.recipientId,
            mediaPath,
            template?.caption
              ? renderTemplate(template.caption, campaign.variables)
              : body,
          );
        } else {
          await this.whatsappService.sendText(item.recipientId, body);
        }

        campaign.sentCount += 1;
        this.recordSuccessfulSend(item);
        this.consecutiveFailures = 0;
        await this.logModel.create({
          campaignId: new Types.ObjectId(item.campaignId),
          recipientId: item.recipientId,
          recipientType: item.recipientType,
          status: 'sent',
          sentAt: new Date(),
        });
      } catch (error) {
        item.attempts += 1;
        this.consecutiveFailures += 1;
        if (item.attempts <= campaign.maxRetries) {
          this.queue.push(item);
        } else {
          campaign.failedCount += 1;
          campaign.lastError =
            error instanceof Error ? error.message : 'Unknown send error';
          await this.logModel.create({
            campaignId: new Types.ObjectId(item.campaignId),
            recipientId: item.recipientId,
            recipientType: item.recipientType,
            status: 'failed',
            error: campaign.lastError,
          });
        }
        this.logger.error('WhatsApp queue send failed', error as Error);
        if (this.consecutiveFailures >= this.failurePauseThreshold) {
          this.autoPause('failure-threshold');
        }
      }

      if (campaign.sentCount + campaign.failedCount >= campaign.totalRecipients) {
        campaign.status = campaign.failedCount > 0 ? 'failed' : 'sent';
      }
      await campaign.save();
      if (!this.paused) {
        await sleep(randomDelayMs(this.minDelaySeconds, this.maxDelaySeconds));
      }
    }

    this.processing = false;
  }

  private readPositiveInt(key: string, fallback: number) {
    const value = Number(this.configService.get<string>(key));
    return Number.isFinite(value) && value > 0 ? Math.floor(value) : fallback;
  }

  private readRiskProfile():
    | 'conservative'
    | 'balanced'
    | 'spread-24h'
    | 'aggressive' {
    const value = this.configService.get<string>('WHATSAPP_RISK_PROFILE');
    if (value === 'balanced' || value === 'spread-24h' || value === 'aggressive') {
      return value;
    }
    return 'conservative';
  }

  private getProfileDefaults(
    profile: 'conservative' | 'balanced' | 'spread-24h' | 'aggressive',
  ) {
    if (profile === 'balanced') {
      return {
        maxPerMinute: 15,
        maxPerHour: 120,
        maxPerDay: 500,
        groupCooldownSeconds: 120,
        minDelaySeconds: 6,
        maxDelaySeconds: 12,
        failurePauseThreshold: 3,
      };
    }
    if (profile === 'spread-24h') {
      return {
        maxPerMinute: 3,
        maxPerHour: 100,
        maxPerDay: 2000,
        groupCooldownSeconds: 120,
        minDelaySeconds: 30,
        maxDelaySeconds: 55,
        failurePauseThreshold: 3,
      };
    }
    if (profile === 'aggressive') {
      return {
        maxPerMinute: 25,
        maxPerHour: 240,
        maxPerDay: 1000,
        groupCooldownSeconds: 60,
        minDelaySeconds: 4,
        maxDelaySeconds: 8,
        failurePauseThreshold: 5,
      };
    }
    return {
      maxPerMinute: 8,
      maxPerHour: 60,
      maxPerDay: 200,
      groupCooldownSeconds: 180,
      minDelaySeconds: 8,
      maxDelaySeconds: 15,
      failurePauseThreshold: 3,
    };
  }

  private getRequiredWaitMs(item: QueueItem) {
    this.pruneSendHistory();
    const now = Date.now();
    const minuteCount = this.countSince(now - 60_000);
    const hourCount = this.countSince(now - 60 * 60_000);
    const dayCount = this.countSince(now - 24 * 60 * 60_000);

    if (dayCount >= this.maxPerDay) {
      return Infinity;
    }

    const waits: number[] = [];
    if (minuteCount >= this.maxPerMinute) {
      waits.push(this.millisecondsUntilWindowClears(now - 60_000));
    }
    if (hourCount >= this.maxPerHour) {
      waits.push(this.millisecondsUntilWindowClears(now - 60 * 60_000));
    }
    if (item.recipientType === 'group') {
      const lastGroupSendAt = this.groupLastSentAt.get(item.recipientId);
      if (lastGroupSendAt) {
        const remaining = lastGroupSendAt + this.groupCooldownMs - now;
        if (remaining > 0) waits.push(remaining);
      }
    }

    return waits.length ? Math.max(...waits) : 0;
  }

  private millisecondsUntilWindowClears(windowStart: number) {
    const firstInsideWindow = this.successfulSendTimestamps.find(
      (timestamp) => timestamp >= windowStart,
    );
    if (!firstInsideWindow) return 0;
    return Math.max(0, firstInsideWindow - windowStart + 1);
  }

  private recordSuccessfulSend(item: QueueItem) {
    const now = Date.now();
    this.successfulSendTimestamps.push(now);
    if (item.recipientType === 'group') {
      this.groupLastSentAt.set(item.recipientId, now);
    }
    this.pruneSendHistory();
  }

  private pruneSendHistory() {
    const cutoff = Date.now() - 24 * 60 * 60_000;
    while (
      this.successfulSendTimestamps.length > 0 &&
      this.successfulSendTimestamps[0] < cutoff
    ) {
      this.successfulSendTimestamps.shift();
    }
  }

  private countSince(timestamp: number) {
    return this.successfulSendTimestamps.filter((sentAt) => sentAt >= timestamp)
      .length;
  }

  private autoPause(reason: 'daily-limit' | 'failure-threshold') {
    this.paused = true;
    this.pausedReason = reason;
    this.logger.warn(`WhatsApp queue paused automatically: ${reason}`);
  }
}
