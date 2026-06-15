import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  WhatsappSession,
  WhatsappSessionDocument,
} from '../schemas/session.schema';

@Injectable()
export class WhatsappSessionService {
  constructor(
    @InjectModel(WhatsappSession.name)
    private readonly sessionModel: Model<WhatsappSessionDocument>,
  ) {}

  async getSession() {
    return this.sessionModel.findOne({ sessionKey: 'default' }).lean().exec();
  }

  async updateSession(update: Partial<WhatsappSession>) {
    const $set: Record<string, unknown> = {};
    const $unset: Record<string, 1> = {};

    Object.entries(update).forEach(([key, value]) => {
      if (value === undefined) {
        $unset[key] = 1;
      } else {
        $set[key] = value;
      }
    });

    return this.sessionModel
      .findOneAndUpdate(
        { sessionKey: 'default' },
        { $set, $unset },
        { upsert: true, new: true },
      )
      .lean()
      .exec();
  }
}
