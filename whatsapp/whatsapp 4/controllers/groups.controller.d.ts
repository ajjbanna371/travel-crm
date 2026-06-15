import { WhatsappGroupsService } from '../services/groups.service';
export declare class WhatsappGroupsController {
    private readonly groupsService;
    constructor(groupsService: WhatsappGroupsService);
    findAll(search?: string): Promise<(import("mongoose").Document<unknown, {}, import("../schemas/group.schema").WhatsappGroup, {}, import("mongoose").DefaultSchemaOptions> & import("../schemas/group.schema").WhatsappGroup & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: import("mongoose").Types.ObjectId;
    }>)[]>;
    sync(): Promise<(import("mongoose").Document<unknown, {}, import("../schemas/group.schema").WhatsappGroup, {}, import("mongoose").DefaultSchemaOptions> & import("../schemas/group.schema").WhatsappGroup & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: import("mongoose").Types.ObjectId;
    }>)[]>;
    import(file: Express.Multer.File): Promise<{
        requested: string[];
        matched: (import("mongoose").Document<unknown, {}, import("../schemas/group.schema").WhatsappGroup, {}, import("mongoose").DefaultSchemaOptions> & import("../schemas/group.schema").WhatsappGroup & {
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
