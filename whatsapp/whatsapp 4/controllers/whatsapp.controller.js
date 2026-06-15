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
exports.WhatsappController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("../../auth/guards/jwt-auth.guard");
const whatsapp_service_1 = require("../services/whatsapp.service");
const queue_service_1 = require("../services/queue.service");
const common_2 = require("@nestjs/common");
const request_pairing_code_dto_1 = require("../dto/request-pairing-code.dto");
let WhatsappController = class WhatsappController {
    whatsappService;
    queueService;
    constructor(whatsappService, queueService) {
        this.whatsappService = whatsappService;
        this.queueService = queueService;
    }
    getStatus() {
        return this.whatsappService.getStatus();
    }
    getQr() {
        return this.whatsappService.getStatus();
    }
    logout() {
        return this.whatsappService.logout();
    }
    resetSession() {
        return this.whatsappService.resetSession();
    }
    requestPairingCode(dto) {
        return this.whatsappService.requestPairingCode(dto.phoneNumber);
    }
    queueStatus() {
        return this.queueService.getStatus();
    }
    pauseQueue() {
        return this.queueService.pause();
    }
    resumeQueue() {
        return this.queueService.resume();
    }
};
exports.WhatsappController = WhatsappController;
__decorate([
    (0, common_1.Get)('status'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], WhatsappController.prototype, "getStatus", null);
__decorate([
    (0, common_1.Get)('qr'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], WhatsappController.prototype, "getQr", null);
__decorate([
    (0, common_1.Post)('logout'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], WhatsappController.prototype, "logout", null);
__decorate([
    (0, common_1.Post)('reset-session'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], WhatsappController.prototype, "resetSession", null);
__decorate([
    (0, common_1.Post)('pairing-code'),
    __param(0, (0, common_2.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [request_pairing_code_dto_1.RequestPairingCodeDto]),
    __metadata("design:returntype", void 0)
], WhatsappController.prototype, "requestPairingCode", null);
__decorate([
    (0, common_1.Get)('queue'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], WhatsappController.prototype, "queueStatus", null);
__decorate([
    (0, common_1.Post)('queue/pause'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], WhatsappController.prototype, "pauseQueue", null);
__decorate([
    (0, common_1.Post)('queue/resume'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], WhatsappController.prototype, "resumeQueue", null);
exports.WhatsappController = WhatsappController = __decorate([
    (0, common_1.Controller)('whatsapp'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [whatsapp_service_1.WhatsappService,
        queue_service_1.WhatsappQueueService])
], WhatsappController);
//# sourceMappingURL=whatsapp.controller.js.map