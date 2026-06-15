import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  WhatsappCampaign,
  WhatsappCampaignDocument,
} from '../schemas/campaign.schema';
import {
  WhatsappScheduledJob,
  WhatsappScheduledJobDocument,
} from '../schemas/scheduled-job.schema';
import { CreateCampaignDto } from '../dto/create-campaign.dto';
import { WhatsappQueueService } from './queue.service';

@Injectable()
export class WhatsappCampaignsService {
  constructor(
    @InjectModel(WhatsappCampaign.name)
    private readonly campaignModel: Model<WhatsappCampaignDocument>,
    @InjectModel(WhatsappScheduledJob.name)
    private readonly jobModel: Model<WhatsappScheduledJobDocument>,
    private readonly queueService: WhatsappQueueService,
  ) {}

  async create(dto: CreateCampaignDto) {
    const campaign = await this.campaignModel.create({
      ...dto,
      totalRecipients: dto.recipientIds.length,
      status: dto.scheduledFor ? 'scheduled' : 'queued',
      scheduledFor: dto.scheduledFor ? new Date(dto.scheduledFor) : undefined,
    });

    if (dto.scheduledFor) {
      await this.jobModel.create({
        campaignId: campaign._id,
        recurrence: dto.recurrence ?? 'once',
        nextRunAt: new Date(dto.scheduledFor),
      });
    } else {
      await this.queueService.enqueueCampaign(campaign._id.toString());
    }

    return campaign;
  }

  async findAll() {
    return this.campaignModel.find().sort({ createdAt: -1 }).lean().exec();
  }

  async retry(id: string) {
    const campaign = await this.campaignModel.findById(id).exec();
    if (!campaign) throw new NotFoundException('Campaign not found');
    campaign.failedCount = 0;
    campaign.sentCount = 0;
    campaign.status = 'queued';
    campaign.retryCount += 1;
    await campaign.save();
    await this.queueService.enqueueCampaign(id);
    return campaign;
  }
}
