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
Object.defineProperty(exports, "__esModule", { value: true });
exports.WhatsappCampaignsService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const campaign_schema_1 = require("../schemas/campaign.schema");
const scheduled_job_schema_1 = require("../schemas/scheduled-job.schema");
const queue_service_1 = require("./queue.service");
let WhatsappCampaignsService = class WhatsappCampaignsService {
    campaignModel;
    jobModel;
    queueService;
    constructor(campaignModel, jobModel, queueService) {
        this.campaignModel = campaignModel;
        this.jobModel = jobModel;
        this.queueService = queueService;
    }
    async create(dto) {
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
        }
        else {
            await this.queueService.enqueueCampaign(campaign._id.toString());
        }
        return campaign;
    }
    async findAll() {
        return this.campaignModel.find().sort({ createdAt: -1 }).lean().exec();
    }
    async retry(id) {
        const campaign = await this.campaignModel.findById(id).exec();
        if (!campaign)
            throw new common_1.NotFoundException('Campaign not found');
        campaign.failedCount = 0;
        campaign.sentCount = 0;
        campaign.status = 'queued';
        campaign.retryCount += 1;
        await campaign.save();
        await this.queueService.enqueueCampaign(id);
        return campaign;
    }
};
exports.WhatsappCampaignsService = WhatsappCampaignsService;
exports.WhatsappCampaignsService = WhatsappCampaignsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(campaign_schema_1.WhatsappCampaign.name)),
    __param(1, (0, mongoose_1.InjectModel)(scheduled_job_schema_1.WhatsappScheduledJob.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        queue_service_1.WhatsappQueueService])
], WhatsappCampaignsService);
//# sourceMappingURL=campaigns.service.js.map