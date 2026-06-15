import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type BroadcastLogDocument = HydratedDocument<BroadcastLog>;

@Schema({ timestamps: true })
export class BroadcastLog {
  @Prop({ type: Types.ObjectId, ref: 'WhatsappCampaign', index: true })
  campaignId: Types.ObjectId;

  @Prop({ required: true })
  recipientId: string;

  @Prop({ required: true, enum: ['group', 'contact'] })
  recipientType: string;

  @Prop({ required: true, enum: ['pending', 'sent', 'failed'] })
  status: string;

  @Prop()
  error?: string;

  @Prop()
  sentAt?: Date;
}

export const BroadcastLogSchema = SchemaFactory.createForClass(BroadcastLog);
