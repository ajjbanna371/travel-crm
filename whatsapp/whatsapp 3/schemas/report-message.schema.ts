import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type WhatsappReportMessageDocument =
  HydratedDocument<WhatsappReportMessage>;

@Schema({ timestamps: true })
export class WhatsappReportMessage {
  @Prop({ required: true, index: true })
  reportType: string;

  @Prop({ required: true, index: true })
  reportId: string;

  @Prop({ type: Types.ObjectId, ref: 'WhatsappTemplate' })
  templateId?: Types.ObjectId;

  @Prop({ type: Object, default: {} })
  variables: Record<string, string>;

  @Prop({ type: [String], default: [] })
  mediaUrls: string[];

  @Prop({ default: 'pending', enum: ['pending', 'sent', 'failed'] })
  status: string;

  @Prop()
  campaignId?: string;
}

export const WhatsappReportMessageSchema =
  SchemaFactory.createForClass(WhatsappReportMessage);
