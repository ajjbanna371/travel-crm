import { HydratedDocument, Types } from 'mongoose';
export type WhatsappScheduledJobDocument = HydratedDocument<WhatsappScheduledJob>;
export declare class WhatsappScheduledJob {
    campaignId: Types.ObjectId;
    recurrence: string;
    nextRunAt: Date;
    isActive: boolean;
    lastRunAt?: Date;
}
export declare const WhatsappScheduledJobSchema: import("mongoose").Schema<WhatsappScheduledJob, import("mongoose").Model<WhatsappScheduledJob, any, any, any, any, any, WhatsappScheduledJob>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, WhatsappScheduledJob, import("mongoose").Document<unknown, {}, WhatsappScheduledJob, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappScheduledJob & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & {
    id: string;
}, {
    campaignId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, WhatsappScheduledJob, import("mongoose").Document<unknown, {}, WhatsappScheduledJob, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappScheduledJob & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    recurrence?: import("mongoose").SchemaDefinitionProperty<string, WhatsappScheduledJob, import("mongoose").Document<unknown, {}, WhatsappScheduledJob, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappScheduledJob & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    nextRunAt?: import("mongoose").SchemaDefinitionProperty<Date, WhatsappScheduledJob, import("mongoose").Document<unknown, {}, WhatsappScheduledJob, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappScheduledJob & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    isActive?: import("mongoose").SchemaDefinitionProperty<boolean, WhatsappScheduledJob, import("mongoose").Document<unknown, {}, WhatsappScheduledJob, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappScheduledJob & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    lastRunAt?: import("mongoose").SchemaDefinitionProperty<Date | undefined, WhatsappScheduledJob, import("mongoose").Document<unknown, {}, WhatsappScheduledJob, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappScheduledJob & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
}, WhatsappScheduledJob>;
