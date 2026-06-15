import { HydratedDocument, Types } from 'mongoose';
export type BroadcastLogDocument = HydratedDocument<BroadcastLog>;
export declare class BroadcastLog {
    campaignId: Types.ObjectId;
    recipientId: string;
    recipientType: string;
    status: string;
    error?: string;
    sentAt?: Date;
}
export declare const BroadcastLogSchema: import("mongoose").Schema<BroadcastLog, import("mongoose").Model<BroadcastLog, any, any, any, any, any, BroadcastLog>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, BroadcastLog, import("mongoose").Document<unknown, {}, BroadcastLog, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<BroadcastLog & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & {
    id: string;
}, {
    campaignId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, BroadcastLog, import("mongoose").Document<unknown, {}, BroadcastLog, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<BroadcastLog & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    recipientId?: import("mongoose").SchemaDefinitionProperty<string, BroadcastLog, import("mongoose").Document<unknown, {}, BroadcastLog, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<BroadcastLog & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    recipientType?: import("mongoose").SchemaDefinitionProperty<string, BroadcastLog, import("mongoose").Document<unknown, {}, BroadcastLog, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<BroadcastLog & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    status?: import("mongoose").SchemaDefinitionProperty<string, BroadcastLog, import("mongoose").Document<unknown, {}, BroadcastLog, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<BroadcastLog & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    error?: import("mongoose").SchemaDefinitionProperty<string | undefined, BroadcastLog, import("mongoose").Document<unknown, {}, BroadcastLog, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<BroadcastLog & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    sentAt?: import("mongoose").SchemaDefinitionProperty<Date | undefined, BroadcastLog, import("mongoose").Document<unknown, {}, BroadcastLog, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<BroadcastLog & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
}, BroadcastLog>;
