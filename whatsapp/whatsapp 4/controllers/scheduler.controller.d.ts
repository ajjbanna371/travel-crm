import { WhatsappSchedulerService } from '../services/scheduler.service';
export declare class WhatsappSchedulerController {
    private readonly schedulerService;
    constructor(schedulerService: WhatsappSchedulerService);
    findAll(): Promise<(import("mongoose").Document<unknown, {}, import("../schemas/scheduled-job.schema").WhatsappScheduledJob, {}, import("mongoose").DefaultSchemaOptions> & import("../schemas/scheduled-job.schema").WhatsappScheduledJob & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: import("mongoose").Types.ObjectId;
    }>)[]>;
}
