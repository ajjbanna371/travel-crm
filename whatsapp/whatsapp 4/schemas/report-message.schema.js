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
exports.WhatsappReportMessageSchema = exports.WhatsappReportMessage = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
let WhatsappReportMessage = class WhatsappReportMessage {
    reportType;
    reportId;
    templateId;
    variables;
    mediaUrls;
    status;
    campaignId;
};
exports.WhatsappReportMessage = WhatsappReportMessage;
__decorate([
    (0, mongoose_1.Prop)({ required: true, index: true }),
    __metadata("design:type", String)
], WhatsappReportMessage.prototype, "reportType", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, index: true }),
    __metadata("design:type", String)
], WhatsappReportMessage.prototype, "reportId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'WhatsappTemplate' }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], WhatsappReportMessage.prototype, "templateId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Object, default: {} }),
    __metadata("design:type", Object)
], WhatsappReportMessage.prototype, "variables", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [String], default: [] }),
    __metadata("design:type", Array)
], WhatsappReportMessage.prototype, "mediaUrls", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 'pending', enum: ['pending', 'sent', 'failed'] }),
    __metadata("design:type", String)
], WhatsappReportMessage.prototype, "status", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], WhatsappReportMessage.prototype, "campaignId", void 0);
exports.WhatsappReportMessage = WhatsappReportMessage = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true })
], WhatsappReportMessage);
exports.WhatsappReportMessageSchema = mongoose_1.SchemaFactory.createForClass(WhatsappReportMessage);
//# sourceMappingURL=report-message.schema.js.map