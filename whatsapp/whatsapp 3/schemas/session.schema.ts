import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type WhatsappSessionDocument = HydratedDocument<WhatsappSession>;

@Schema({ timestamps: true })
export class WhatsappSession {
  @Prop({ required: true, unique: true, default: 'default' })
  sessionKey: string;

  @Prop({
    default: 'disconnected',
    enum: ['initializing', 'qr', 'authenticated', 'ready', 'disconnected', 'auth_failure'],
  })
  status: string;

  @Prop()
  accountId?: string;

  @Prop()
  accountName?: string;

  @Prop()
  qrCode?: string;

  @Prop()
  lastError?: string;

  @Prop()
  pairingCode?: string;

  @Prop()
  qrUpdatedAt?: Date;

  @Prop()
  lastReadyAt?: Date;

  @Prop()
  lastDisconnectedAt?: Date;
}

export const WhatsappSessionSchema =
  SchemaFactory.createForClass(WhatsappSession);
