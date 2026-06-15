import { Model } from 'mongoose';
import { WhatsappContact, WhatsappContactDocument } from '../schemas/contact.schema';
import { WhatsappService } from './whatsapp.service';
export declare class WhatsappContactsService {
    private readonly contactModel;
    private readonly whatsappService;
    constructor(contactModel: Model<WhatsappContactDocument>, whatsappService: WhatsappService);
    findAll(search?: string): Promise<(import("mongoose").Document<unknown, {}, WhatsappContact, {}, import("mongoose").DefaultSchemaOptions> & WhatsappContact & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: import("mongoose").Types.ObjectId;
    }>)[]>;
    sync(): Promise<(import("mongoose").Document<unknown, {}, WhatsappContact, {}, import("mongoose").DefaultSchemaOptions> & WhatsappContact & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: import("mongoose").Types.ObjectId;
    }>)[]>;
}
