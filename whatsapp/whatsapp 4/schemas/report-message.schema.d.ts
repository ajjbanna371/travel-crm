import { HydratedDocument, Types } from 'mongoose';
export type WhatsappReportMessageDocument = HydratedDocument<WhatsappReportMessage>;
export declare class WhatsappReportMessage {
    reportType: string;
    reportId: string;
    templateId?: Types.ObjectId;
    variables: Record<string, string>;
    mediaUrls: string[];
    status: string;
    campaignId?: string;
}
export declare const WhatsappReportMessageSchema: import("mongoose").Schema<WhatsappReportMessage, import("mongoose").Model<WhatsappReportMessage, any, any, any, any, any, WhatsappReportMessage>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, WhatsappReportMessage, import("mongoose").Document<unknown, {}, WhatsappReportMessage, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappReportMessage & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & {
    id: string;
}, {
    reportType?: import("mongoose").SchemaDefinitionProperty<string, WhatsappReportMessage, import("mongoose").Document<unknown, {}, WhatsappReportMessage, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappReportMessage & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    reportId?: import("mongoose").SchemaDefinitionProperty<string, WhatsappReportMessage, import("mongoose").Document<unknown, {}, WhatsappReportMessage, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappReportMessage & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    templateId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, WhatsappReportMessage, import("mongoose").Document<unknown, {}, WhatsappReportMessage, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappReportMessage & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    variables?: import("mongoose").SchemaDefinitionProperty<Record<string, string>, WhatsappReportMessage, import("mongoose").Document<unknown, {}, WhatsappReportMessage, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappReportMessage & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    mediaUrls?: import("mongoose").SchemaDefinitionProperty<string[], WhatsappReportMessage, import("mongoose").Document<unknown, {}, WhatsappReportMessage, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappReportMessage & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    status?: import("mongoose").SchemaDefinitionProperty<string, WhatsappReportMessage, import("mongoose").Document<unknown, {}, WhatsappReportMessage, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappReportMessage & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    campaignId?: import("mongoose").SchemaDefinitionProperty<string | undefined, WhatsappReportMessage, import("mongoose").Document<unknown, {}, WhatsappReportMessage, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappReportMessage & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
}, WhatsappReportMessage>;
