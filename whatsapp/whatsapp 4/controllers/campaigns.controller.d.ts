import { CreateCampaignDto } from '../dto/create-campaign.dto';
import { WhatsappCampaignsService } from '../services/campaigns.service';
export declare class WhatsappCampaignsController {
    private readonly campaignsService;
    constructor(campaignsService: WhatsappCampaignsService);
    findAll(): Promise<(import("mongoose").Document<unknown, {}, import("../schemas/campaign.schema").WhatsappCampaign, {}, import("mongoose").DefaultSchemaOptions> & import("../schemas/campaign.schema").WhatsappCampaign & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: import("mongoose").Types.ObjectId;
    }>)[]>;
    create(dto: CreateCampaignDto): Promise<import("mongoose").Document<unknown, {}, import("mongoose").Document<unknown, {}, import("../schemas/campaign.schema").WhatsappCampaign, {}, import("mongoose").DefaultSchemaOptions> & import("../schemas/campaign.schema").WhatsappCampaign & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").Document<unknown, {}, import("../schemas/campaign.schema").WhatsappCampaign, {}, import("mongoose").DefaultSchemaOptions> & import("../schemas/campaign.schema").WhatsappCampaign & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: import("mongoose").Types.ObjectId;
    }>>;
    retry(id: string): Promise<import("mongoose").Document<unknown, {}, import("mongoose").Document<unknown, {}, import("../schemas/campaign.schema").WhatsappCampaign, {}, import("mongoose").DefaultSchemaOptions> & import("../schemas/campaign.schema").WhatsappCampaign & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").Document<unknown, {}, import("../schemas/campaign.schema").WhatsappCampaign, {}, import("mongoose").DefaultSchemaOptions> & import("../schemas/campaign.schema").WhatsappCampaign & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: import("mongoose").Types.ObjectId;
    }>>;
}
