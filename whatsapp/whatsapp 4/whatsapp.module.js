"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WhatsappModule = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const group_schema_1 = require("./schemas/group.schema");
const contact_schema_1 = require("./schemas/contact.schema");
const template_schema_1 = require("./schemas/template.schema");
const campaign_schema_1 = require("./schemas/campaign.schema");
const report_message_schema_1 = require("./schemas/report-message.schema");
const broadcast_log_schema_1 = require("./schemas/broadcast-log.schema");
const session_schema_1 = require("./schemas/session.schema");
const scheduled_job_schema_1 = require("./schemas/scheduled-job.schema");
const whatsapp_service_1 = require("./services/whatsapp.service");
const session_service_1 = require("./services/session.service");
const groups_service_1 = require("./services/groups.service");
const contacts_service_1 = require("./services/contacts.service");
const templates_service_1 = require("./services/templates.service");
const queue_service_1 = require("./services/queue.service");
const campaigns_service_1 = require("./services/campaigns.service");
const reports_service_1 = require("./services/reports.service");
const scheduler_service_1 = require("./services/scheduler.service");
const media_service_1 = require("./services/media.service");
const whatsapp_controller_1 = require("./controllers/whatsapp.controller");
const groups_controller_1 = require("./controllers/groups.controller");
const contacts_controller_1 = require("./controllers/contacts.controller");
const templates_controller_1 = require("./controllers/templates.controller");
const campaigns_controller_1 = require("./controllers/campaigns.controller");
const reports_controller_1 = require("./controllers/reports.controller");
const scheduler_controller_1 = require("./controllers/scheduler.controller");
const media_controller_1 = require("./controllers/media.controller");
let WhatsappModule = class WhatsappModule {
};
exports.WhatsappModule = WhatsappModule;
exports.WhatsappModule = WhatsappModule = __decorate([
    (0, common_1.Module)({
        imports: [
            mongoose_1.MongooseModule.forFeature([
                { name: group_schema_1.WhatsappGroup.name, schema: group_schema_1.WhatsappGroupSchema },
                { name: contact_schema_1.WhatsappContact.name, schema: contact_schema_1.WhatsappContactSchema },
                { name: template_schema_1.WhatsappTemplate.name, schema: template_schema_1.WhatsappTemplateSchema },
                { name: campaign_schema_1.WhatsappCampaign.name, schema: campaign_schema_1.WhatsappCampaignSchema },
                { name: report_message_schema_1.WhatsappReportMessage.name, schema: report_message_schema_1.WhatsappReportMessageSchema },
                { name: broadcast_log_schema_1.BroadcastLog.name, schema: broadcast_log_schema_1.BroadcastLogSchema },
                { name: session_schema_1.WhatsappSession.name, schema: session_schema_1.WhatsappSessionSchema },
                { name: scheduled_job_schema_1.WhatsappScheduledJob.name, schema: scheduled_job_schema_1.WhatsappScheduledJobSchema },
            ]),
        ],
        providers: [
            whatsapp_service_1.WhatsappService,
            session_service_1.WhatsappSessionService,
            groups_service_1.WhatsappGroupsService,
            contacts_service_1.WhatsappContactsService,
            templates_service_1.WhatsappTemplatesService,
            queue_service_1.WhatsappQueueService,
            campaigns_service_1.WhatsappCampaignsService,
            reports_service_1.WhatsappReportsService,
            scheduler_service_1.WhatsappSchedulerService,
            media_service_1.WhatsappMediaService,
        ],
        controllers: [
            whatsapp_controller_1.WhatsappController,
            groups_controller_1.WhatsappGroupsController,
            contacts_controller_1.WhatsappContactsController,
            templates_controller_1.WhatsappTemplatesController,
            campaigns_controller_1.WhatsappCampaignsController,
            reports_controller_1.WhatsappReportsController,
            scheduler_controller_1.WhatsappSchedulerController,
            media_controller_1.WhatsappMediaController,
        ],
    })
], WhatsappModule);
//# sourceMappingURL=whatsapp.module.js.map