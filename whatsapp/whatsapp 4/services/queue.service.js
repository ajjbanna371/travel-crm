"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var WhatsappQueueService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.WhatsappQueueService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const campaign_schema_1 = require("../schemas/campaign.schema");
const broadcast_log_schema_1 = require("../schemas/broadcast-log.schema");
const whatsapp_service_1 = require("./whatsapp.service");
const templates_service_1 = require("./templates.service");
const delay_util_1 = require("../utils/delay.util");
const template_renderer_1 = require("../utils/template-renderer");
let WhatsappQueueService = WhatsappQueueService_1 = class WhatsappQueueService {
    campaignModel;
    logModel;
    whatsappService;
    templatesService;
    configService;
    logger = new common_1.Logger(WhatsappQueueService_1.name);
    queue = [];
    successfulSendTimestamps = [];
    groupLastSentAt = new Map();
    maxPerMinute;
    maxPerHour;
    maxPerDay;
    groupCooldownMs;
    minDelaySeconds;
    maxDelaySeconds;
    failurePauseThreshold;
    riskProfile;
    processing = false;
    paused = false;
    pausedReason;
    consecutiveFailures = 0;
    nextAllowedAt;
    constructor(campaignModel, logModel, whatsappService, templatesService, configService) {
        this.campaignModel = campaignModel;
        this.logModel = logModel;
        this.whatsappService = whatsappService;
        this.templatesService = templatesService;
        this.configService = configService;
        this.riskProfile = this.readRiskProfile();
        const defaults = this.getProfileDefaults(this.riskProfile);
        this.maxPerMinute = this.readPositiveInt('WHATSAPP_MAX_PER_MINUTE', defaults.maxPerMinute);
        this.maxPerHour = this.readPositiveInt('WHATSAPP_MAX_PER_HOUR', defaults.maxPerHour);
        this.maxPerDay = this.readPositiveInt('WHATSAPP_MAX_PER_DAY', defaults.maxPerDay);
        this.groupCooldownMs =
            this.readPositiveInt('WHATSAPP_GROUP_COOLDOWN_SECONDS', defaults.groupCooldownSeconds) * 1000;
        this.minDelaySeconds = this.readPositiveInt('WHATSAPP_MIN_DELAY_SECONDS', defaults.minDelaySeconds);
        this.maxDelaySeconds = Math.max(this.minDelaySeconds, this.readPositiveInt('WHATSAPP_MAX_DELAY_SECONDS', defaults.maxDelaySeconds));
        this.failurePauseThreshold = this.readPositiveInt('WHATSAPP_FAILURE_PAUSE_THRESHOLD', defaults.failurePauseThreshold);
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
    async enqueueCampaign(campaignId) {
        const campaign = await this.campaignModel.findById(campaignId).exec();
        if (!campaign)
            return;
        campaign.status = 'queued';
        await campaign.save();
        const seenRecipients = new Set();
        campaign.recipientIds.forEach((recipientId, index) => {
            const recipientType = campaign.recipientTypes[index] ?? 'contact';
            const key = `${recipientType}:${recipientId}`;
            if (seenRecipients.has(key))
                return;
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
    async process() {
        if (this.processing || this.paused)
            return;
        this.processing = true;
        while (!this.paused && this.queue.length > 0) {
            const item = this.queue.shift();
            if (!item)
                continue;
            const waitMs = this.getRequiredWaitMs(item);
            if (waitMs === Infinity) {
                this.autoPause('daily-limit');
                this.queue.unshift(item);
                break;
            }
            if (waitMs > 0) {
                this.nextAllowedAt = Date.now() + waitMs;
                this.queue.unshift(item);
                await (0, delay_util_1.sleep)(waitMs);
                this.nextAllowedAt = undefined;
                continue;
            }
            const campaign = await this.campaignModel.findById(item.campaignId).exec();
            if (!campaign)
                continue;
            campaign.status = 'sending';
            await campaign.save();
            try {
                const template = campaign.templateId
                    ? await this.templatesService.findById(campaign.templateId.toString())
                    : undefined;
                const body = (0, template_renderer_1.renderTemplate)(template?.body ?? campaign.messageBody ?? '', {
                    ...campaign.variables,
                    campaign_name: campaign.name,
                });
                const mediaPath = campaign.mediaUrls[0] ?? template?.mediaUrl;
                if (mediaPath) {
                    await this.whatsappService.sendMedia(item.recipientId, mediaPath, template?.caption
                        ? (0, template_renderer_1.renderTemplate)(template.caption, campaign.variables)
                        : body);
                }
                else {
                    await this.whatsappService.sendText(item.recipientId, body);
                }
                campaign.sentCount += 1;
                this.recordSuccessfulSend(item);
                this.consecutiveFailures = 0;
                await this.logModel.create({
                    campaignId: new mongoose_2.Types.ObjectId(item.campaignId),
                    recipientId: item.recipientId,
                    recipientType: item.recipientType,
                    status: 'sent',
                    sentAt: new Date(),
                });
            }
            catch (error) {
                item.attempts += 1;
                this.consecutiveFailures += 1;
                if (item.attempts <= campaign.maxRetries) {
                    this.queue.push(item);
                }
                else {
                    campaign.failedCount += 1;
                    campaign.lastError =
                        error instanceof Error ? error.message : 'Unknown send error';
                    await this.logModel.create({
                        campaignId: new mongoose_2.Types.ObjectId(item.campaignId),
                        recipientId: item.recipientId,
                        recipientType: item.recipientType,
                        status: 'failed',
                        error: campaign.lastError,
                    });
                }
                this.logger.error('WhatsApp queue send failed', error);
                if (this.consecutiveFailures >= this.failurePauseThreshold) {
                    this.autoPause('failure-threshold');
                }
            }
            if (campaign.sentCount + campaign.failedCount >= campaign.totalRecipients) {
                campaign.status = campaign.failedCount > 0 ? 'failed' : 'sent';
            }
            await campaign.save();
            if (!this.paused) {
                await (0, delay_util_1.sleep)((0, delay_util_1.randomDelayMs)(this.minDelaySeconds, this.maxDelaySeconds));
            }
        }
        this.processing = false;
    }
    readPositiveInt(key, fallback) {
        const value = Number(this.configService.get(key));
        return Number.isFinite(value) && value > 0 ? Math.floor(value) : fallback;
    }
    readRiskProfile() {
        const value = this.configService.get('WHATSAPP_RISK_PROFILE');
        if (value === 'balanced' || value === 'spread-24h' || value === 'aggressive') {
            return value;
        }
        return 'conservative';
    }
    getProfileDefaults(profile) {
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
    getRequiredWaitMs(item) {
        this.pruneSendHistory();
        const now = Date.now();
        const minuteCount = this.countSince(now - 60_000);
        const hourCount = this.countSince(now - 60 * 60_000);
        const dayCount = this.countSince(now - 24 * 60 * 60_000);
        if (dayCount >= this.maxPerDay) {
            return Infinity;
        }
        const waits = [];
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
                if (remaining > 0)
                    waits.push(remaining);
            }
        }
        return waits.length ? Math.max(...waits) : 0;
    }
    millisecondsUntilWindowClears(windowStart) {
        const firstInsideWindow = this.successfulSendTimestamps.find((timestamp) => timestamp >= windowStart);
        if (!firstInsideWindow)
            return 0;
        return Math.max(0, firstInsideWindow - windowStart + 1);
    }
    recordSuccessfulSend(item) {
        const now = Date.now();
        this.successfulSendTimestamps.push(now);
        if (item.recipientType === 'group') {
            this.groupLastSentAt.set(item.recipientId, now);
        }
        this.pruneSendHistory();
    }
    pruneSendHistory() {
        const cutoff = Date.now() - 24 * 60 * 60_000;
        while (this.successfulSendTimestamps.length > 0 &&
            this.successfulSendTimestamps[0] < cutoff) {
            this.successfulSendTimestamps.shift();
        }
    }
    countSince(timestamp) {
        return this.successfulSendTimestamps.filter((sentAt) => sentAt >= timestamp)
            .length;
    }
    autoPause(reason) {
        this.paused = true;
        this.pausedReason = reason;
        this.logger.warn(`WhatsApp queue paused automatically: ${reason}`);
    }
};
exports.WhatsappQueueService = WhatsappQueueService;
exports.WhatsappQueueService = WhatsappQueueService = WhatsappQueueService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(campaign_schema_1.WhatsappCampaign.name)),
    __param(1, (0, mongoose_1.InjectModel)(broadcast_log_schema_1.BroadcastLog.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        whatsapp_service_1.WhatsappService,
        templates_service_1.WhatsappTemplatesService,
        config_1.ConfigService])
], WhatsappQueueService);
//# sourceMappingURL=queue.service.js.map