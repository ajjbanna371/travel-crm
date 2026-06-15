import { Model } from 'mongoose';
import { WhatsappGroup, WhatsappGroupDocument } from '../schemas/group.schema';
import { WhatsappService } from './whatsapp.service';
export declare class WhatsappGroupsService {
    private readonly groupModel;
    private readonly whatsappService;
    constructor(groupModel: Model<WhatsappGroupDocument>, whatsappService: WhatsappService);
    findAll(search?: string): Promise<(import("mongoose").Document<unknown, {}, WhatsappGroup, {}, import("mongoose").DefaultSchemaOptions> & WhatsappGroup & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: import("mongoose").Types.ObjectId;
    }>)[]>;
    sync(): Promise<(import("mongoose").Document<unknown, {}, WhatsappGroup, {}, import("mongoose").DefaultSchemaOptions> & WhatsappGroup & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: import("mongoose").Types.ObjectId;
    }>)[]>;
    importFromExcel(buffer: Buffer): Promise<{
        requested: string[];
        matched: (import("mongoose").Document<unknown, {}, WhatsappGroup, {}, import("mongoose").DefaultSchemaOptions> & WhatsappGroup & {
            _id: import("mongoose").Types.ObjectId;
        } & {
            __v: number;
        } & {
            id: string;
        } & Required<{
            _id: import("mongoose").Types.ObjectId;
        }>)[];
        unmatched: string[];
    }>;
}
