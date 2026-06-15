import { HydratedDocument } from 'mongoose';
export type WhatsappContactDocument = HydratedDocument<WhatsappContact>;
export declare class WhatsappContact {
    contactId: string;
    name: string;
    phoneNumber?: string;
    isBusiness: boolean;
    lastSyncAt: Date;
    isActive: boolean;
}
export declare const WhatsappContactSchema: import("mongoose").Schema<WhatsappContact, import("mongoose").Model<WhatsappContact, any, any, any, any, any, WhatsappContact>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, WhatsappContact, import("mongoose").Document<unknown, {}, WhatsappContact, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappContact & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}, "id"> & {
    id: string;
}, {
    contactId?: import("mongoose").SchemaDefinitionProperty<string, WhatsappContact, import("mongoose").Document<unknown, {}, WhatsappContact, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappContact & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    name?: import("mongoose").SchemaDefinitionProperty<string, WhatsappContact, import("mongoose").Document<unknown, {}, WhatsappContact, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappContact & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    phoneNumber?: import("mongoose").SchemaDefinitionProperty<string | undefined, WhatsappContact, import("mongoose").Document<unknown, {}, WhatsappContact, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappContact & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    isBusiness?: import("mongoose").SchemaDefinitionProperty<boolean, WhatsappContact, import("mongoose").Document<unknown, {}, WhatsappContact, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappContact & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    lastSyncAt?: import("mongoose").SchemaDefinitionProperty<Date, WhatsappContact, import("mongoose").Document<unknown, {}, WhatsappContact, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappContact & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    isActive?: import("mongoose").SchemaDefinitionProperty<boolean, WhatsappContact, import("mongoose").Document<unknown, {}, WhatsappContact, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappContact & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
}, WhatsappContact>;
