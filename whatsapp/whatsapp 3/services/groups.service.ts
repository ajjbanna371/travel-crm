import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  WhatsappGroup,
  WhatsappGroupDocument,
} from '../schemas/group.schema';
import { WhatsappService } from './whatsapp.service';
import { parseGroupNames } from '../utils/excel-parser';

@Injectable()
export class WhatsappGroupsService {
  constructor(
    @InjectModel(WhatsappGroup.name)
    private readonly groupModel: Model<WhatsappGroupDocument>,
    private readonly whatsappService: WhatsappService,
  ) {}

  async findAll(search?: string) {
    const query = search
      ? { name: { $regex: search, $options: 'i' }, isActive: true }
      : { isActive: true };
    return this.groupModel.find(query).sort({ name: 1 }).lean().exec();
  }

  async sync() {
    const groups = await this.whatsappService.fetchGroups();
    const syncedAt = new Date();
    await Promise.all(
      groups.map((group) =>
        this.groupModel.updateOne(
          { groupId: group.groupId },
          {
            $set: {
              ...group,
              lastSyncAt: syncedAt,
              isActive: true,
            },
          },
          { upsert: true },
        ),
      ),
    );
    return this.findAll();
  }

  async importFromExcel(buffer: Buffer) {
    const names = parseGroupNames(buffer);
    const groups = await this.groupModel
      .find({ name: { $in: names }, isActive: true })
      .lean()
      .exec();
    return {
      requested: names,
      matched: groups,
      unmatched: names.filter(
        (name) => !groups.some((group) => group.name === name),
      ),
    };
  }
}
