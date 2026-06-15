import { HydratedDocument } from 'mongoose';
export type WhatsappSessionDocument = HydratedDocument<WhatsappSession>;
export declare class WhatsappSession {
    sessionKey: string;
    status: string;
    accountId?: string;
    accountName?: string;
    qrCode?: string;
    lastError?: string;
    pairingCode?: string;
    qrUpdatedAt?: Date;
    lastReadyAt?: Date;
    lastDisconnectedAt?: Date;
}
export declare const WhatsappSessionSchema: import("mongoose").Schema<WhatsappSession, import("mongoose").Model<WhatsappSession, any, any, any, any, any, WhatsappSession>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, WhatsappSession, import("mongoose").Document<unknown, {}, WhatsappSession, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappSession & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}, "id"> & {
    id: string;
}, {
    sessionKey?: import("mongoose").SchemaDefinitionProperty<string, WhatsappSession, import("mongoose").Document<unknown, {}, WhatsappSession, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappSession & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    status?: import("mongoose").SchemaDefinitionProperty<string, WhatsappSession, import("mongoose").Document<unknown, {}, WhatsappSession, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappSession & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    accountId?: import("mongoose").SchemaDefinitionProperty<string | undefined, WhatsappSession, import("mongoose").Document<unknown, {}, WhatsappSession, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappSession & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    accountName?: import("mongoose").SchemaDefinitionProperty<string | undefined, WhatsappSession, import("mongoose").Document<unknown, {}, WhatsappSession, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappSession & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    qrCode?: import("mongoose").SchemaDefinitionProperty<string | undefined, WhatsappSession, import("mongoose").Document<unknown, {}, WhatsappSession, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappSession & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    lastError?: import("mongoose").SchemaDefinitionProperty<string | undefined, WhatsappSession, import("mongoose").Document<unknown, {}, WhatsappSession, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappSession & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    pairingCode?: import("mongoose").SchemaDefinitionProperty<string | undefined, WhatsappSession, import("mongoose").Document<unknown, {}, WhatsappSession, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappSession & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    qrUpdatedAt?: import("mongoose").SchemaDefinitionProperty<Date | undefined, WhatsappSession, import("mongoose").Document<unknown, {}, WhatsappSession, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappSession & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    lastReadyAt?: import("mongoose").SchemaDefinitionProperty<Date | undefined, WhatsappSession, import("mongoose").Document<unknown, {}, WhatsappSession, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappSession & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    lastDisconnectedAt?: import("mongoose").SchemaDefinitionProperty<Date | undefined, WhatsappSession, import("mongoose").Document<unknown, {}, WhatsappSession, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappSession & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
}, WhatsappSession>;
