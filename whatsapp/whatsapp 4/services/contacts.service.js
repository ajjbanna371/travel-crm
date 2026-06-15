"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WhatsappContactsService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const contact_schema_1 = require("../schemas/contact.schema");
const whatsapp_service_1 = require("./whatsapp.service");
let WhatsappContactsService = class WhatsappContactsService {
    contactModel;
    whatsappService;
    constructor(contactModel, whatsappService) {
        this.contactModel = contactModel;
        this.whatsappService = whatsappService;
    }
    async findAll(search) {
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
        await Promise.all(contacts.map((contact) => this.contactModel.updateOne({ contactId: contact.contactId }, { $set: { ...contact, lastSyncAt: syncedAt, isActive: true } }, { upsert: true })));
        return this.findAll();
    }
};
exports.WhatsappContactsService = WhatsappContactsService;
exports.WhatsappContactsService = WhatsappContactsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(contact_schema_1.WhatsappContact.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        whatsapp_service_1.WhatsappService])
], WhatsappContactsService);
//# sourceMappingURL=contacts.service.js.map