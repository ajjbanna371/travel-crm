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
exports.WhatsappScheduledJobSchema = exports.WhatsappScheduledJob = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
let WhatsappScheduledJob = class WhatsappScheduledJob {
    campaignId;
    recurrence;
    nextRunAt;
    isActive;
    lastRunAt;
};
exports.WhatsappScheduledJob = WhatsappScheduledJob;
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'WhatsappCampaign', required: true }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], WhatsappScheduledJob.prototype, "campaignId", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        required: true,
        enum: ['once', 'daily', 'weekly', 'monthly'],
    }),
    __metadata("design:type", String)
], WhatsappScheduledJob.prototype, "recurrence", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, index: true }),
    __metadata("design:type", Date)
], WhatsappScheduledJob.prototype, "nextRunAt", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: true }),
    __metadata("design:type", Boolean)
], WhatsappScheduledJob.prototype, "isActive", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Date)
], WhatsappScheduledJob.prototype, "lastRunAt", void 0);
exports.WhatsappScheduledJob = WhatsappScheduledJob = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true })
], WhatsappScheduledJob);
exports.WhatsappScheduledJobSchema = mongoose_1.SchemaFactory.createForClass(WhatsappScheduledJob);
//# sourceMappingURL=scheduled-job.schema.js.map