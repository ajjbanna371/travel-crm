"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WhatsappMediaService = void 0;
const common_1 = require("@nestjs/common");
let WhatsappMediaService = class WhatsappMediaService {
    formatUpload(file) {
        return {
            originalName: file.originalname,
            filename: file.filename,
            mimeType: file.mimetype,
            size: file.size,
            path: file.path,
            url: `/uploads/whatsapp/${file.filename}`,
        };
    }
};
exports.WhatsappMediaService = WhatsappMediaService;
exports.WhatsappMediaService = WhatsappMediaService = __decorate([
    (0, common_1.Injectable)()
], WhatsappMediaService);
//# sourceMappingURL=media.service.js.map