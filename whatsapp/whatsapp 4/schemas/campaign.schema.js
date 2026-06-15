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
Object.defineProperty(exports, "__esModule", { value: true });
exports.WhatsappCampaignSchema = exports.WhatsappCampaign = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
let WhatsappCampaign = class WhatsappCampaign {
    name;
    templateId;
    recipientIds;
    recipientTypes;
    variables;
    messageBody;
    mediaUrls;
    status;
    totalRecipients;
    sentCount;
    failedCount;
    scheduledFor;
    lastError;
    retryCount;
    maxRetries;
};
exports.WhatsappCampaign = WhatsappCampaign;
__decorate([
    (0, mongoose_1.Prop)({ required: true, index: true }),
    __metadata("design:type", String)
], WhatsappCampaign.prototype, "name", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'WhatsappTemplate' }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], WhatsappCampaign.prototype, "templateId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [String], default: [] }),
    __metadata("design:type", Array)
], WhatsappCampaign.prototype, "recipientIds", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [String], default: [] }),
    __metadata("design:type", Array)
], WhatsappCampaign.prototype, "recipientTypes", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Object, default: {} }),
    __metadata("design:type", Object)
], WhatsappCampaign.prototype, "variables", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], WhatsappCampaign.prototype, "messageBody", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [String], default: [] }),
    __metadata("design:type", Array)
], WhatsappCampaign.prototype, "mediaUrls", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        default: 'draft',
        enum: ['draft', 'queued', 'scheduled', 'sending', 'sent', 'failed', 'paused'],
        index: true,
    }),
    __metadata("design:type", String)
], WhatsappCampaign.prototype, "status", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 0 }),
    __metadata("design:type", Number)
], WhatsappCampaign.prototype, "totalRecipients", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 0 }),
    __metadata("design:type", Number)
], WhatsappCampaign.prototype, "sentCount", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 0 }),
    __metadata("design:type", Number)
], WhatsappCampaign.prototype, "failedCount", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Date)
], WhatsappCampaign.prototype, "scheduledFor", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], WhatsappCampaign.prototype, "lastError", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 0 }),
    __metadata("design:type", Number)
], WhatsappCampaign.prototype, "retryCount", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 3 }),
    __metadata("design:type", Number)
], WhatsappCampaign.prototype, "maxRetries", void 0);
exports.WhatsappCampaign = WhatsappCampaign = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true })
], WhatsappCampaign);
exports.WhatsappCampaignSchema = mongoose_1.SchemaFactory.createForClass(WhatsappCampaign);
//# sourceMappingURL=campaign.schema.js.map