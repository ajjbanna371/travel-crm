import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type WhatsappCampaignDocument = HydratedDocument<WhatsappCampaign>;

@Schema({ timestamps: true })
export class WhatsappCampaign {
  @Prop({ required: true, index: true })
  name: string;

  @Prop({ type: Types.ObjectId, ref: 'WhatsappTemplate' })
  templateId?: Types.ObjectId;

  @Prop({ type: [String], default: [] })
  recipientIds: string[];

  @Prop({ type: [String], default: [] })
  recipientTypes: Array<'group' | 'contact'>;

  @Prop({ type: Object, default: {} })
  variables: Record<string, string>;

  @Prop()
  messageBody?: string;

  @Prop({ type: [String], default: [] })
  mediaUrls: string[];

  @Prop({
    default: 'draft',
    enum: ['draft', 'queued', 'scheduled', 'sending', 'sent', 'failed', 'paused'],
    index: true,
  })
  status: string;

  @Prop({ default: 0 })
  totalRecipients: number;

  @Prop({ default: 0 })
  sentCount: number;

  @Prop({ default: 0 })
  failedCount: number;

  @Prop()
  scheduledFor?: Date;

  @Prop()
  lastError?: string;

  @Prop({ default: 0 })
  retryCount: number;

  @Prop({ default: 3 })
  maxRetries: number;
}

export const WhatsappCampaignSchema =
  SchemaFactory.createForClass(WhatsappCampaign);
