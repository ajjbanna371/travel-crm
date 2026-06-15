import { HydratedDocument } from 'mongoose';
export type WhatsappGroupDocument = HydratedDocument<WhatsappGroup>;
export declare class WhatsappGroup {
    groupId: string;
    name: string;
    participantCount: number;
    lastSyncAt: Date;
    isActive: boolean;
}
export declare const WhatsappGroupSchema: import("mongoose").Schema<WhatsappGroup, import("mongoose").Model<WhatsappGroup, any, any, any, any, any, WhatsappGroup>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, WhatsappGroup, import("mongoose").Document<unknown, {}, WhatsappGroup, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappGroup & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}, "id"> & {
    id: string;
}, {
    groupId?: import("mongoose").SchemaDefinitionProperty<string, WhatsappGroup, import("mongoose").Document<unknown, {}, WhatsappGroup, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappGroup & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    name?: import("mongoose").SchemaDefinitionProperty<string, WhatsappGroup, import("mongoose").Document<unknown, {}, WhatsappGroup, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappGroup & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    participantCount?: import("mongoose").SchemaDefinitionProperty<number, WhatsappGroup, import("mongoose").Document<unknown, {}, WhatsappGroup, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappGroup & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    lastSyncAt?: import("mongoose").SchemaDefinitionProperty<Date, WhatsappGroup, import("mongoose").Document<unknown, {}, WhatsappGroup, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappGroup & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    isActive?: import("mongoose").SchemaDefinitionProperty<boolean, WhatsappGroup, import("mongoose").Document<unknown, {}, WhatsappGroup, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappGroup & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
}, WhatsappGroup>;
