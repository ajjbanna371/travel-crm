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
exports.WhatsappGroupsService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const group_schema_1 = require("../schemas/group.schema");
const whatsapp_service_1 = require("./whatsapp.service");
const excel_parser_1 = require("../utils/excel-parser");
let WhatsappGroupsService = class WhatsappGroupsService {
    groupModel;
    whatsappService;
    constructor(groupModel, whatsappService) {
        this.groupModel = groupModel;
        this.whatsappService = whatsappService;
    }
    async findAll(search) {
        const query = search
            ? { name: { $regex: search, $options: 'i' }, isActive: true }
            : { isActive: true };
        return this.groupModel.find(query).sort({ name: 1 }).lean().exec();
    }
    async sync() {
        const groups = await this.whatsappService.fetchGroups();
        const syncedAt = new Date();
        await Promise.all(groups.map((group) => this.groupModel.updateOne({ groupId: group.groupId }, {
            $set: {
                ...group,
                lastSyncAt: syncedAt,
                isActive: true,
            },
        }, { upsert: true })));
        return this.findAll();
    }
    async importFromExcel(buffer) {
        const names = (0, excel_parser_1.parseGroupNames)(buffer);
        const groups = await this.groupModel
            .find({ name: { $in: names }, isActive: true })
            .lean()
            .exec();
        return {
            requested: names,
            matched: groups,
            unmatched: names.filter((name) => !groups.some((group) => group.name === name)),
        };
    }
};
exports.WhatsappGroupsService = WhatsappGroupsService;
exports.WhatsappGroupsService = WhatsappGroupsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(group_schema_1.WhatsappGroup.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        whatsapp_service_1.WhatsappService])
], WhatsappGroupsService);
//# sourceMappingURL=groups.service.js.map