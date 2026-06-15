import { Model } from 'mongoose';
import { WhatsappSession, WhatsappSessionDocument } from '../schemas/session.schema';
export declare class WhatsappSessionService {
    private readonly sessionModel;
    constructor(sessionModel: Model<WhatsappSessionDocument>);
    getSession(): Promise<(import("mongoose").Document<unknown, {}, WhatsappSession, {}, import("mongoose").DefaultSchemaOptions> & WhatsappSession & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: import("mongoose").Types.ObjectId;
    }>) | null>;
    updateSession(update: Partial<WhatsappSession>): Promise<import("mongoose").Document<unknown, {}, WhatsappSession, {}, import("mongoose").DefaultSchemaOptions> & WhatsappSession & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: import("mongoose").Types.ObjectId;
    }>>;
}
