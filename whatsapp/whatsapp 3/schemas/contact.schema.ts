import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type WhatsappContactDocument = HydratedDocument<WhatsappContact>;

@Schema({ timestamps: true })
export class WhatsappContact {
  @Prop({ required: true, unique: true, index: true })
  contactId: string;

  @Prop({ required: true, index: true })
  name: string;

  @Prop()
  phoneNumber?: string;

  @Prop({ default: false })
  isBusiness: boolean;

  @Prop({ default: Date.now })
  lastSyncAt: Date;

  @Prop({ default: true })
  isActive: boolean;
}

export const WhatsappContactSchema =
  SchemaFactory.createForClass(WhatsappContact);
