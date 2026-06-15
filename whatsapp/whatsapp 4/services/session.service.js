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
exports.WhatsappSessionService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const session_schema_1 = require("../schemas/session.schema");
let WhatsappSessionService = class WhatsappSessionService {
    sessionModel;
    constructor(sessionModel) {
        this.sessionModel = sessionModel;
    }
    async getSession() {
        return this.sessionModel.findOne({ sessionKey: 'default' }).lean().exec();
    }
    async updateSession(update) {
        const $set = {};
        const $unset = {};
        Object.entries(update).forEach(([key, value]) => {
            if (value === undefined) {
                $unset[key] = 1;
            }
            else {
                $set[key] = value;
            }
        });
        return this.sessionModel
            .findOneAndUpdate({ sessionKey: 'default' }, { $set, $unset }, { upsert: true, new: true })
            .lean()
            .exec();
    }
};
exports.WhatsappSessionService = WhatsappSessionService;
exports.WhatsappSessionService = WhatsappSessionService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(session_schema_1.WhatsappSession.name)),
    __metadata("design:paramtypes", [mongoose_2.Model])
], WhatsappSessionService);
//# sourceMappingURL=session.service.js.map