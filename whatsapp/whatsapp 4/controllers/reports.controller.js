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
exports.WhatsappReportsController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("../../auth/guards/jwt-auth.guard");
const send_report_dto_1 = require("../dto/send-report.dto");
const reports_service_1 = require("../services/reports.service");
let WhatsappReportsController = class WhatsappReportsController {
    reportsService;
    constructor(reportsService) {
        this.reportsService = reportsService;
    }
    send(dto) {
        return this.reportsService.send(dto);
    }
};
exports.WhatsappReportsController = WhatsappReportsController;
__decorate([
    (0, common_1.Post)('send'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [send_report_dto_1.SendReportDto]),
    __metadata("design:returntype", void 0)
], WhatsappReportsController.prototype, "send", null);
exports.WhatsappReportsController = WhatsappReportsController = __decorate([
    (0, common_1.Controller)('whatsapp/reports'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [reports_service_1.WhatsappReportsService])
], WhatsappReportsController);
//# sourceMappingURL=reports.controller.js.map