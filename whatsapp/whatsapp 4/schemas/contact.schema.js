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
Object.defineProperty(exports, "__esModule", { value: true });
exports.WhatsappContactSchema = exports.WhatsappContact = void 0;
const mongoose_1 = require("@nestjs/mongoose");
let WhatsappContact = class WhatsappContact {
    contactId;
    name;
    phoneNumber;
    isBusiness;
    lastSyncAt;
    isActive;
};
exports.WhatsappContact = WhatsappContact;
__decorate([
    (0, mongoose_1.Prop)({ required: true, unique: true, index: true }),
    __metadata("design:type", String)
], WhatsappContact.prototype, "contactId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, index: true }),
    __metadata("design:type", String)
], WhatsappContact.prototype, "name", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], WhatsappContact.prototype, "phoneNumber", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: false }),
    __metadata("design:type", Boolean)
], WhatsappContact.prototype, "isBusiness", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: Date.now }),
    __metadata("design:type", Date)
], WhatsappContact.prototype, "lastSyncAt", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: true }),
    __metadata("design:type", Boolean)
], WhatsappContact.prototype, "isActive", void 0);
exports.WhatsappContact = WhatsappContact = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true })
], WhatsappContact);
exports.WhatsappContactSchema = mongoose_1.SchemaFactory.createForClass(WhatsappContact);
//# sourceMappingURL=contact.schema.js.map