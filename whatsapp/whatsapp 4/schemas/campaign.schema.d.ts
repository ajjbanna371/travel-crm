import { HydratedDocument, Types } from 'mongoose';
export type WhatsappCampaignDocument = HydratedDocument<WhatsappCampaign>;
export declare class WhatsappCampaign {
    name: string;
    templateId?: Types.ObjectId;
    recipientIds: string[];
    recipientTypes: Array<'group' | 'contact'>;
    variables: Record<string, string>;
    messageBody?: string;
    mediaUrls: string[];
    status: string;
    totalRecipients: number;
    sentCount: number;
    failedCount: number;
    scheduledFor?: Date;
    lastError?: string;
    retryCount: number;
    maxRetries: number;
}
export declare const WhatsappCampaignSchema: import("mongoose").Schema<WhatsappCampaign, import("mongoose").Model<WhatsappCampaign, any, any, any, any, any, WhatsappCampaign>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, WhatsappCampaign, import("mongoose").Document<unknown, {}, WhatsappCampaign, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappCampaign & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & {
    id: string;
}, {
    name?: import("mongoose").SchemaDefinitionProperty<string, WhatsappCampaign, import("mongoose").Document<unknown, {}, WhatsappCampaign, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappCampaign & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    templateId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, WhatsappCampaign, import("mongoose").Document<unknown, {}, WhatsappCampaign, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappCampaign & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    recipientIds?: import("mongoose").SchemaDefinitionProperty<string[], WhatsappCampaign, import("mongoose").Document<unknown, {}, WhatsappCampaign, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappCampaign & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    recipientTypes?: import("mongoose").SchemaDefinitionProperty<("group" | "contact")[], WhatsappCampaign, import("mongoose").Document<unknown, {}, WhatsappCampaign, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappCampaign & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    variables?: import("mongoose").SchemaDefinitionProperty<Record<string, string>, WhatsappCampaign, import("mongoose").Document<unknown, {}, WhatsappCampaign, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappCampaign & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    messageBody?: import("mongoose").SchemaDefinitionProperty<string | undefined, WhatsappCampaign, import("mongoose").Document<unknown, {}, WhatsappCampaign, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappCampaign & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    mediaUrls?: import("mongoose").SchemaDefinitionProperty<string[], WhatsappCampaign, import("mongoose").Document<unknown, {}, WhatsappCampaign, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappCampaign & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    status?: import("mongoose").SchemaDefinitionProperty<string, WhatsappCampaign, import("mongoose").Document<unknown, {}, WhatsappCampaign, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappCampaign & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    totalRecipients?: import("mongoose").SchemaDefinitionProperty<number, WhatsappCampaign, import("mongoose").Document<unknown, {}, WhatsappCampaign, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappCampaign & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    sentCount?: import("mongoose").SchemaDefinitionProperty<number, WhatsappCampaign, import("mongoose").Document<unknown, {}, WhatsappCampaign, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappCampaign & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    failedCount?: import("mongoose").SchemaDefinitionProperty<number, WhatsappCampaign, import("mongoose").Document<unknown, {}, WhatsappCampaign, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappCampaign & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    scheduledFor?: import("mongoose").SchemaDefinitionProperty<Date | undefined, WhatsappCampaign, import("mongoose").Document<unknown, {}, WhatsappCampaign, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappCampaign & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    lastError?: import("mongoose").SchemaDefinitionProperty<string | undefined, WhatsappCampaign, import("mongoose").Document<unknown, {}, WhatsappCampaign, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappCampaign & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    retryCount?: import("mongoose").SchemaDefinitionProperty<number, WhatsappCampaign, import("mongoose").Document<unknown, {}, WhatsappCampaign, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappCampaign & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    maxRetries?: import("mongoose").SchemaDefinitionProperty<number, WhatsappCampaign, import("mongoose").Document<unknown, {}, WhatsappCampaign, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappCampaign & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
}, WhatsappCampaign>;
