import { Model } from 'mongoose';
import { WhatsappReportMessage, WhatsappReportMessageDocument } from '../schemas/report-message.schema';
import { SendReportDto } from '../dto/send-report.dto';
import { WhatsappCampaignsService } from './campaigns.service';
export declare class WhatsappReportsService {
    private readonly reportModel;
    private readonly campaignsService;
    constructor(reportModel: Model<WhatsappReportMessageDocument>, campaignsService: WhatsappCampaignsService);
    send(dto: SendReportDto): Promise<{
        report: import("mongoose").Document<unknown, {}, import("mongoose").Document<unknown, {}, WhatsappReportMessage, {}, import("mongoose").DefaultSchemaOptions> & WhatsappReportMessage & {
            _id: import("mongoose").Types.ObjectId;
        } & {
            __v: number;
        } & {
            id: string;
        }, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").Document<unknown, {}, WhatsappReportMessage, {}, import("mongoose").DefaultSchemaOptions> & WhatsappReportMessage & {
            _id: import("mongoose").Types.ObjectId;
        } & {
            __v: number;
        } & {
            id: string;
        } & Required<{
            _id: import("mongoose").Types.ObjectId;
        }>;
        campaign: import("mongoose").Document<unknown, {}, import("mongoose").Document<unknown, {}, import("../schemas/campaign.schema").WhatsappCampaign, {}, import("mongoose").DefaultSchemaOptions> & import("../schemas/campaign.schema").WhatsappCampaign & {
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
        }>;
    }>;
}
