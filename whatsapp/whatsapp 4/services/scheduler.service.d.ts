import { Model } from 'mongoose';
import { WhatsappScheduledJob, WhatsappScheduledJobDocument } from '../schemas/scheduled-job.schema';
import { WhatsappQueueService } from './queue.service';
export declare class WhatsappSchedulerService {
    private readonly jobModel;
    private readonly queueService;
    constructor(jobModel: Model<WhatsappScheduledJobDocument>, queueService: WhatsappQueueService);
    findAll(): Promise<(import("mongoose").Document<unknown, {}, WhatsappScheduledJob, {}, import("mongoose").DefaultSchemaOptions> & WhatsappScheduledJob & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: import("mongoose").Types.ObjectId;
    }>)[]>;
    dispatchDueJobs(): Promise<void>;
    private getNextRun;
}
