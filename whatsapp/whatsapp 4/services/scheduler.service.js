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
exports.WhatsappSchedulerService = void 0;
const common_1 = require("@nestjs/common");
const schedule_1 = require("@nestjs/schedule");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const scheduled_job_schema_1 = require("../schemas/scheduled-job.schema");
const queue_service_1 = require("./queue.service");
let WhatsappSchedulerService = class WhatsappSchedulerService {
    jobModel;
    queueService;
    constructor(jobModel, queueService) {
        this.jobModel = jobModel;
        this.queueService = queueService;
    }
    async findAll() {
        return this.jobModel.find().sort({ nextRunAt: 1 }).lean().exec();
    }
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
            }
            else {
                job.nextRunAt = this.getNextRun(job.nextRunAt, job.recurrence);
            }
            await job.save();
        }
    }
    getNextRun(date, recurrence) {
        const next = new Date(date);
        if (recurrence === 'daily')
            next.setDate(next.getDate() + 1);
        if (recurrence === 'weekly')
            next.setDate(next.getDate() + 7);
        if (recurrence === 'monthly')
            next.setMonth(next.getMonth() + 1);
        return next;
    }
};
exports.WhatsappSchedulerService = WhatsappSchedulerService;
__decorate([
    (0, schedule_1.Cron)(schedule_1.CronExpression.EVERY_MINUTE),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], WhatsappSchedulerService.prototype, "dispatchDueJobs", null);
exports.WhatsappSchedulerService = WhatsappSchedulerService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(scheduled_job_schema_1.WhatsappScheduledJob.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        queue_service_1.WhatsappQueueService])
], WhatsappSchedulerService);
//# sourceMappingURL=scheduler.service.js.map