import { SendReportDto } from '../dto/send-report.dto';
import { WhatsappReportsService } from '../services/reports.service';
export declare class WhatsappReportsController {
    private readonly reportsService;
    constructor(reportsService: WhatsappReportsService);
    send(dto: SendReportDto): Promise<{
        report: import("mongoose").Document<unknown, {}, import("mongoose").Document<unknown, {}, import("../schemas/report-message.schema").WhatsappReportMessage, {}, import("mongoose").DefaultSchemaOptions> & import("../schemas/report-message.schema").WhatsappReportMessage & {
            _id: import("mongoose").Types.ObjectId;
        } & {
            __v: number;
        } & {
            id: string;
        }, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").Document<unknown, {}, import("../schemas/report-message.schema").WhatsappReportMessage, {}, import("mongoose").DefaultSchemaOptions> & import("../schemas/report-message.schema").WhatsappReportMessage & {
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
