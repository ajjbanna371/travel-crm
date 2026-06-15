import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type WhatsappTemplateDocument = HydratedDocument<WhatsappTemplate>;

export type WhatsappTemplateButton = {
  type: 'quick-reply' | 'cta' | 'url' | 'call';
  label: string;
  value?: string;
};

@Schema({ timestamps: true })
export class WhatsappTemplate {
  @Prop({ required: true, index: true })
  name: string;

  @Prop({ required: true, index: true })
  category: string;

  @Prop({
    required: true,
    enum: ['text', 'image', 'video', 'pdf', 'document', 'audio', 'report'],
  })
  type: string;

  @Prop({ default: '' })
  body: string;

  @Prop()
  caption?: string;

  @Prop()
  mediaUrl?: string;

  @Prop({ type: [String], default: [] })
  variables: string[];

  @Prop({ type: [Object], default: [] })
  buttons: WhatsappTemplateButton[];

  @Prop({ default: true })
  isDraft: boolean;

  @Prop({ default: true })
  isActive: boolean;
}

export const WhatsappTemplateSchema =
  SchemaFactory.createForClass(WhatsappTemplate);
