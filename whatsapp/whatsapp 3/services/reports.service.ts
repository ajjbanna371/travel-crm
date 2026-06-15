import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  WhatsappReportMessage,
  WhatsappReportMessageDocument,
} from '../schemas/report-message.schema';
import { SendReportDto } from '../dto/send-report.dto';
import { buildReportVariables } from '../utils/report-generator';
import { WhatsappCampaignsService } from './campaigns.service';

@Injectable()
export class WhatsappReportsService {
  constructor(
    @InjectModel(WhatsappReportMessage.name)
    private readonly reportModel: Model<WhatsappReportMessageDocument>,
    private readonly campaignsService: WhatsappCampaignsService,
  ) {}

  async send(dto: SendReportDto) {
    const variables = {
      ...buildReportVariables(dto.reportData ?? {}),
    };
    const report = await this.reportModel.create({
      reportType: dto.reportType,
      reportId: dto.reportId,
      templateId: dto.templateId,
      variables,
      mediaUrls: dto.mediaUrls ?? [],
    });

    const campaign = await this.campaignsService.create({
      name: `${dto.reportType} report ${dto.reportId}`,
      templateId: dto.templateId,
      recipientIds: dto.recipientIds,
      recipientTypes: dto.recipientTypes,
      variables,
      mediaUrls: dto.mediaUrls,
    });

    report.campaignId = campaign._id.toString();
    await report.save();
    return { report, campaign };
  }
}
