import { Model } from 'mongoose';
import { WhatsappTemplate, WhatsappTemplateDocument } from '../schemas/template.schema';
import { CreateTemplateDto } from '../dto/create-template.dto';
export declare class WhatsappTemplatesService {
    private readonly templateModel;
    constructor(templateModel: Model<WhatsappTemplateDocument>);
    findAll(search?: string): Promise<(import("mongoose").Document<unknown, {}, WhatsappTemplate, {}, import("mongoose").DefaultSchemaOptions> & WhatsappTemplate & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: import("mongoose").Types.ObjectId;
    }>)[]>;
    create(dto: CreateTemplateDto): Promise<import("mongoose").Document<unknown, {}, import("mongoose").Document<unknown, {}, WhatsappTemplate, {}, import("mongoose").DefaultSchemaOptions> & WhatsappTemplate & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").Document<unknown, {}, WhatsappTemplate, {}, import("mongoose").DefaultSchemaOptions> & WhatsappTemplate & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: import("mongoose").Types.ObjectId;
    }>>;
    duplicate(id: string): Promise<import("mongoose").Document<unknown, {}, import("mongoose").Document<unknown, {}, WhatsappTemplate, {}, import("mongoose").DefaultSchemaOptions> & WhatsappTemplate & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").Document<unknown, {}, WhatsappTemplate, {}, import("mongoose").DefaultSchemaOptions> & WhatsappTemplate & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: import("mongoose").Types.ObjectId;
    }>>;
    preview(body: string, variables?: Record<string, string>): {
        rendered: string;
    };
    findById(id: string): Promise<import("mongoose").Document<unknown, {}, WhatsappTemplate, {}, import("mongoose").DefaultSchemaOptions> & WhatsappTemplate & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: import("mongoose").Types.ObjectId;
    }>>;
}
