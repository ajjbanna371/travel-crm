import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  WhatsappContact,
  WhatsappContactDocument,
} from '../schemas/contact.schema';
import { WhatsappService } from './whatsapp.service';

@Injectable()
export class WhatsappContactsService {
  constructor(
    @InjectModel(WhatsappContact.name)
    private readonly contactModel: Model<WhatsappContactDocument>,
    private readonly whatsappService: WhatsappService,
  ) {}

  async findAll(search?: string) {
    const query = search
      ? {
          $or: [
            { name: { $regex: search, $options: 'i' } },
            { phoneNumber: { $regex: search, $options: 'i' } },
          ],
          isActive: true,
        }
      : { isActive: true };
    return this.contactModel.find(query).sort({ name: 1 }).lean().exec();
  }

  async sync() {
    const contacts = await this.whatsappService.fetchContacts();
    const syncedAt = new Date();
    await Promise.all(
      contacts.map((contact) =>
        this.contactModel.updateOne(
          { contactId: contact.contactId },
          { $set: { ...contact, lastSyncAt: syncedAt, isActive: true } },
          { upsert: true },
        ),
      ),
    );
    return this.findAll();
  }
}
