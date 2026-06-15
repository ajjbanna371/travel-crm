import { HydratedDocument } from 'mongoose';
export type WhatsappTemplateDocument = HydratedDocument<WhatsappTemplate>;
export type WhatsappTemplateButton = {
    type: 'quick-reply' | 'cta' | 'url' | 'call';
    label: string;
    value?: string;
};
export declare class WhatsappTemplate {
    name: string;
    category: string;
    type: string;
    body: string;
    caption?: string;
    mediaUrl?: string;
    variables: string[];
    buttons: WhatsappTemplateButton[];
    isDraft: boolean;
    isActive: boolean;
}
export declare const WhatsappTemplateSchema: import("mongoose").Schema<WhatsappTemplate, import("mongoose").Model<WhatsappTemplate, any, any, any, any, any, WhatsappTemplate>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, WhatsappTemplate, import("mongoose").Document<unknown, {}, WhatsappTemplate, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappTemplate & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}, "id"> & {
    id: string;
}, {
    name?: import("mongoose").SchemaDefinitionProperty<string, WhatsappTemplate, import("mongoose").Document<unknown, {}, WhatsappTemplate, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappTemplate & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    category?: import("mongoose").SchemaDefinitionProperty<string, WhatsappTemplate, import("mongoose").Document<unknown, {}, WhatsappTemplate, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappTemplate & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    type?: import("mongoose").SchemaDefinitionProperty<string, WhatsappTemplate, import("mongoose").Document<unknown, {}, WhatsappTemplate, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappTemplate & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    body?: import("mongoose").SchemaDefinitionProperty<string, WhatsappTemplate, import("mongoose").Document<unknown, {}, WhatsappTemplate, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappTemplate & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    caption?: import("mongoose").SchemaDefinitionProperty<string | undefined, WhatsappTemplate, import("mongoose").Document<unknown, {}, WhatsappTemplate, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappTemplate & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    mediaUrl?: import("mongoose").SchemaDefinitionProperty<string | undefined, WhatsappTemplate, import("mongoose").Document<unknown, {}, WhatsappTemplate, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappTemplate & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    variables?: import("mongoose").SchemaDefinitionProperty<string[], WhatsappTemplate, import("mongoose").Document<unknown, {}, WhatsappTemplate, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappTemplate & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    buttons?: import("mongoose").SchemaDefinitionProperty<WhatsappTemplateButton[], WhatsappTemplate, import("mongoose").Document<unknown, {}, WhatsappTemplate, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappTemplate & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    isDraft?: import("mongoose").SchemaDefinitionProperty<boolean, WhatsappTemplate, import("mongoose").Document<unknown, {}, WhatsappTemplate, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappTemplate & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    isActive?: import("mongoose").SchemaDefinitionProperty<boolean, WhatsappTemplate, import("mongoose").Document<unknown, {}, WhatsappTemplate, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<WhatsappTemplate & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
}, WhatsappTemplate>;
