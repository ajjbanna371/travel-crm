import { Model } from 'mongoose';
import { WhatsappCampaign, WhatsappCampaignDocument } from '../schemas/campaign.schema';
import { WhatsappScheduledJobDocument } from '../schemas/scheduled-job.schema';
import { CreateCampaignDto } from '../dto/create-campaign.dto';
import { WhatsappQueueService } from './queue.service';
export declare class WhatsappCampaignsService {
    private readonly campaignModel;
    private readonly jobModel;
    private readonly queueService;
    constructor(campaignModel: Model<WhatsappCampaignDocument>, jobModel: Model<WhatsappScheduledJobDocument>, queueService: WhatsappQueueService);
    create(dto: CreateCampaignDto): Promise<import("mongoose").Document<unknown, {}, import("mongoose").Document<unknown, {}, WhatsappCampaign, {}, import("mongoose").DefaultSchemaOptions> & WhatsappCampaign & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").Document<unknown, {}, WhatsappCampaign, {}, import("mongoose").DefaultSchemaOptions> & WhatsappCampaign & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: import("mongoose").Types.ObjectId;
    }>>;
    findAll(): Promise<(import("mongoose").Document<unknown, {}, WhatsappCampaign, {}, import("mongoose").DefaultSchemaOptions> & WhatsappCampaign & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: import("mongoose").Types.ObjectId;
    }>)[]>;
    retry(id: string): Promise<import("mongoose").Document<unknown, {}, import("mongoose").Document<unknown, {}, WhatsappCampaign, {}, import("mongoose").DefaultSchemaOptions> & WhatsappCampaign & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").Document<unknown, {}, WhatsappCampaign, {}, import("mongoose").DefaultSchemaOptions> & WhatsappCampaign & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: import("mongoose").Types.ObjectId;
    }>>;
}
