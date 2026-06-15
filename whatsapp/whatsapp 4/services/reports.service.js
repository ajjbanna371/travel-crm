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
exports.WhatsappReportsService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const report_message_schema_1 = require("../schemas/report-message.schema");
const report_generator_1 = require("../utils/report-generator");
const campaigns_service_1 = require("./campaigns.service");
let WhatsappReportsService = class WhatsappReportsService {
    reportModel;
    campaignsService;
    constructor(reportModel, campaignsService) {
        this.reportModel = reportModel;
        this.campaignsService = campaignsService;
    }
    async send(dto) {
        const variables = {
            ...(0, report_generator_1.buildReportVariables)(dto.reportData ?? {}),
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
};
exports.WhatsappReportsService = WhatsappReportsService;
exports.WhatsappReportsService = WhatsappReportsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(report_message_schema_1.WhatsappReportMessage.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        campaigns_service_1.WhatsappCampaignsService])
], WhatsappReportsService);
//# sourceMappingURL=reports.service.js.map