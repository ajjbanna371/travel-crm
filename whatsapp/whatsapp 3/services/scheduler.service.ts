import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  WhatsappScheduledJob,
  WhatsappScheduledJobDocument,
} from '../schemas/scheduled-job.schema';
import { WhatsappQueueService } from './queue.service';

@Injectable()
export class WhatsappSchedulerService {
  constructor(
    @InjectModel(WhatsappScheduledJob.name)
    private readonly jobModel: Model<WhatsappScheduledJobDocument>,
    private readonly queueService: WhatsappQueueService,
  ) {}

  async findAll() {
    return this.jobModel.find().sort({ nextRunAt: 1 }).lean().exec();
  }

  @Cron(CronExpression.EVERY_MINUTE)
  async dispatchDueJobs() {
    const now = new Date();
    const jobs = await this.jobModel
      .find({ isActive: true, nextRunAt: { $lte: now } })
      .exec();

    for (const job of jobs) {
      await this.queueService.enqueueCampaign(job.campaignId.toString());
      job.lastRunAt = now;
      if (job.recurrence === 'once') {
        job.isActive = false;
      } else {
        job.nextRunAt = this.getNextRun(job.nextRunAt, job.recurrence);
      }
      await job.save();
    }
  }

  private getNextRun(date: Date, recurrence: string) {
    const next = new Date(date);
    if (recurrence === 'daily') next.setDate(next.getDate() + 1);
    if (recurrence === 'weekly') next.setDate(next.getDate() + 7);
    if (recurrence === 'monthly') next.setMonth(next.getMonth() + 1);
    return next;
  }
}
