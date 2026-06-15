import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type WhatsappGroupDocument = HydratedDocument<WhatsappGroup>;

@Schema({ timestamps: true })
export class WhatsappGroup {
  @Prop({ required: true, unique: true, index: true })
  groupId: string;

  @Prop({ required: true, index: true })
  name: string;

  @Prop({ default: 0 })
  participantCount: number;

  @Prop({ default: Date.now })
  lastSyncAt: Date;

  @Prop({ default: true })
  isActive: boolean;
}

export const WhatsappGroupSchema = SchemaFactory.createForClass(WhatsappGroup);
