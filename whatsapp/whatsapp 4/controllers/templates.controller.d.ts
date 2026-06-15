import { CreateTemplateDto } from '../dto/create-template.dto';
import { PreviewTemplateDto } from '../dto/preview-template.dto';
import { WhatsappTemplatesService } from '../services/templates.service';
export declare class WhatsappTemplatesController {
    private readonly templatesService;
    constructor(templatesService: WhatsappTemplatesService);
    findAll(search?: string): Promise<(import("mongoose").Document<unknown, {}, import("../schemas/template.schema").WhatsappTemplate, {}, import("mongoose").DefaultSchemaOptions> & import("../schemas/template.schema").WhatsappTemplate & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: import("mongoose").Types.ObjectId;
    }>)[]>;
    create(dto: CreateTemplateDto): Promise<import("mongoose").Document<unknown, {}, import("mongoose").Document<unknown, {}, import("../schemas/template.schema").WhatsappTemplate, {}, import("mongoose").DefaultSchemaOptions> & import("../schemas/template.schema").WhatsappTemplate & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").Document<unknown, {}, import("../schemas/template.schema").WhatsappTemplate, {}, import("mongoose").DefaultSchemaOptions> & import("../schemas/template.schema").WhatsappTemplate & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: import("mongoose").Types.ObjectId;
    }>>;
    preview(dto: PreviewTemplateDto): {
        rendered: string;
    };
    duplicate(id: string): Promise<import("mongoose").Document<unknown, {}, import("mongoose").Document<unknown, {}, import("../schemas/template.schema").WhatsappTemplate, {}, import("mongoose").DefaultSchemaOptions> & import("../schemas/template.schema").WhatsappTemplate & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").Document<unknown, {}, import("../schemas/template.schema").WhatsappTemplate, {}, import("mongoose").DefaultSchemaOptions> & import("../schemas/template.schema").WhatsappTemplate & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: import("mongoose").Types.ObjectId;
    }>>;
}
