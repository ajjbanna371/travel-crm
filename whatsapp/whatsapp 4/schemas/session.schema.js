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
exports.WhatsappSessionSchema = exports.WhatsappSession = void 0;
const mongoose_1 = require("@nestjs/mongoose");
let WhatsappSession = class WhatsappSession {
    sessionKey;
    status;
    accountId;
    accountName;
    qrCode;
    lastError;
    pairingCode;
    qrUpdatedAt;
    lastReadyAt;
    lastDisconnectedAt;
};
exports.WhatsappSession = WhatsappSession;
__decorate([
    (0, mongoose_1.Prop)({ required: true, unique: true, default: 'default' }),
    __metadata("design:type", String)
], WhatsappSession.prototype, "sessionKey", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        default: 'disconnected',
        enum: ['initializing', 'qr', 'authenticated', 'ready', 'disconnected', 'auth_failure'],
    }),
    __metadata("design:type", String)
], WhatsappSession.prototype, "status", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], WhatsappSession.prototype, "accountId", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], WhatsappSession.prototype, "accountName", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], WhatsappSession.prototype, "qrCode", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], WhatsappSession.prototype, "lastError", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], WhatsappSession.prototype, "pairingCode", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Date)
], WhatsappSession.prototype, "qrUpdatedAt", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Date)
], WhatsappSession.prototype, "lastReadyAt", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Date)
], WhatsappSession.prototype, "lastDisconnectedAt", void 0);
exports.WhatsappSession = WhatsappSession = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true })
], WhatsappSession);
exports.WhatsappSessionSchema = mongoose_1.SchemaFactory.createForClass(WhatsappSession);
//# sourceMappingURL=session.schema.js.map