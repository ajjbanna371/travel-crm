import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type WhatsappScheduledJobDocument =
  HydratedDocument<WhatsappScheduledJob>;

@Schema({ timestamps: true })
export class WhatsappScheduledJob {
  @Prop({ type: Types.ObjectId, ref: 'WhatsappCampaign', required: true })
  campaignId: Types.ObjectId;

  @Prop({
    required: true,
    enum: ['once', 'daily', 'weekly', 'monthly'],
  })
  recurrence: string;

  @Prop({ required: true, index: true })
  nextRunAt: Date;

  @Prop({ default: true })
  isActive: boolean;

  @Prop()
  lastRunAt?: Date;
}

export const WhatsappScheduledJobSchema =
  SchemaFactory.createForClass(WhatsappScheduledJob);
