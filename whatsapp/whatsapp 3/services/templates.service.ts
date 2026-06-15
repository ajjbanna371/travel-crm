import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  WhatsappTemplate,
  WhatsappTemplateDocument,
} from '../schemas/template.schema';
import { CreateTemplateDto } from '../dto/create-template.dto';
import {
  extractVariables,
  renderTemplate,
} from '../utils/template-renderer';

@Injectable()
export class WhatsappTemplatesService {
  constructor(
    @InjectModel(WhatsappTemplate.name)
    private readonly templateModel: Model<WhatsappTemplateDocument>,
  ) {}

  async findAll(search?: string) {
    const query = search
      ? { name: { $regex: search, $options: 'i' }, isActive: true }
      : { isActive: true };
    return this.templateModel.find(query).sort({ updatedAt: -1 }).lean().exec();
  }

  async create(dto: CreateTemplateDto) {
    return this.templateModel.create({
      ...dto,
      variables: dto.variables?.length
        ? dto.variables
        : extractVariables(`${dto.body}\n${dto.caption ?? ''}`),
    });
  }

  async duplicate(id: string) {
    const template = await this.templateModel.findById(id).lean().exec();
    if (!template) throw new NotFoundException('Template not found');
    const { _id, ...rest } = template;
    return this.templateModel.create({
      ...rest,
      name: `${template.name} Copy`,
      isDraft: true,
    });
  }

  preview(body: string, variables: Record<string, string> = {}) {
    return { rendered: renderTemplate(body, variables) };
  }

  async findById(id: string) {
    const template = await this.templateModel.findById(id).lean().exec();
    if (!template) throw new NotFoundException('Template not found');
    return template;
  }
}
