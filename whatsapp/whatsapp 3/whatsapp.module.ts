import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { WhatsappGroup, WhatsappGroupSchema } from './schemas/group.schema';
import {
  WhatsappContact,
  WhatsappContactSchema,
} from './schemas/contact.schema';
import {
  WhatsappTemplate,
  WhatsappTemplateSchema,
} from './schemas/template.schema';
import {
  WhatsappCampaign,
  WhatsappCampaignSchema,
} from './schemas/campaign.schema';
import {
  WhatsappReportMessage,
  WhatsappReportMessageSchema,
} from './schemas/report-message.schema';
import {
  BroadcastLog,
  BroadcastLogSchema,
} from './schemas/broadcast-log.schema';
import {
  WhatsappSession,
  WhatsappSessionSchema,
} from './schemas/session.schema';
import {
  WhatsappScheduledJob,
  WhatsappScheduledJobSchema,
} from './schemas/scheduled-job.schema';
import { WhatsappService } from './services/whatsapp.service';
import { WhatsappSessionService } from './services/session.service';
import { WhatsappGroupsService } from './services/groups.service';
import { WhatsappContactsService } from './services/contacts.service';
import { WhatsappTemplatesService } from './services/templates.service';
import { WhatsappQueueService } from './services/queue.service';
import { WhatsappCampaignsService } from './services/campaigns.service';
import { WhatsappReportsService } from './services/reports.service';
import { WhatsappSchedulerService } from './services/scheduler.service';
import { WhatsappMediaService } from './services/media.service';
import { WhatsappController } from './controllers/whatsapp.controller';
import { WhatsappGroupsController } from './controllers/groups.controller';
import { WhatsappContactsController } from './controllers/contacts.controller';
import { WhatsappTemplatesController } from './controllers/templates.controller';
import { WhatsappCampaignsController } from './controllers/campaigns.controller';
import { WhatsappReportsController } from './controllers/reports.controller';
import { WhatsappSchedulerController } from './controllers/scheduler.controller';
import { WhatsappMediaController } from './controllers/media.controller';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: WhatsappGroup.name, schema: WhatsappGroupSchema },
      { name: WhatsappContact.name, schema: WhatsappContactSchema },
      { name: WhatsappTemplate.name, schema: WhatsappTemplateSchema },
      { name: WhatsappCampaign.name, schema: WhatsappCampaignSchema },
      { name: WhatsappReportMessage.name, schema: WhatsappReportMessageSchema },
      { name: BroadcastLog.name, schema: BroadcastLogSchema },
      { name: WhatsappSession.name, schema: WhatsappSessionSchema },
      { name: WhatsappScheduledJob.name, schema: WhatsappScheduledJobSchema },
    ]),
  ],
  providers: [
    WhatsappService,
    WhatsappSessionService,
    WhatsappGroupsService,
    WhatsappContactsService,
    WhatsappTemplatesService,
    WhatsappQueueService,
    WhatsappCampaignsService,
    WhatsappReportsService,
    WhatsappSchedulerService,
    WhatsappMediaService,
  ],
  controllers: [
    WhatsappController,
    WhatsappGroupsController,
    WhatsappContactsController,
    WhatsappTemplatesController,
    WhatsappCampaignsController,
    WhatsappReportsController,
    WhatsappSchedulerController,
    WhatsappMediaController,
  ],
})
export class WhatsappModule {}
