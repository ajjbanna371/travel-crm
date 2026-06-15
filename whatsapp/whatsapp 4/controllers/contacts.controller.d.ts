import { WhatsappContactsService } from '../services/contacts.service';
export declare class WhatsappContactsController {
    private readonly contactsService;
    constructor(contactsService: WhatsappContactsService);
    findAll(search?: string): Promise<(import("mongoose").Document<unknown, {}, import("../schemas/contact.schema").WhatsappContact, {}, import("mongoose").DefaultSchemaOptions> & import("../schemas/contact.schema").WhatsappContact & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: import("mongoose").Types.ObjectId;
    }>)[]>;
    sync(): Promise<(import("mongoose").Document<unknown, {}, import("../schemas/contact.schema").WhatsappContact, {}, import("mongoose").DefaultSchemaOptions> & import("../schemas/contact.schema").WhatsappContact & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: import("mongoose").Types.ObjectId;
    }>)[]>;
}
