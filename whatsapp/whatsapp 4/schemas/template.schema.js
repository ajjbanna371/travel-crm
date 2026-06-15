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
exports.WhatsappTemplateSchema = exports.WhatsappTemplate = void 0;
const mongoose_1 = require("@nestjs/mongoose");
let WhatsappTemplate = class WhatsappTemplate {
    name;
    category;
    type;
    body;
    caption;
    mediaUrl;
    variables;
    buttons;
    isDraft;
    isActive;
};
exports.WhatsappTemplate = WhatsappTemplate;
__decorate([
    (0, mongoose_1.Prop)({ required: true, index: true }),
    __metadata("design:type", String)
], WhatsappTemplate.prototype, "name", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, index: true }),
    __metadata("design:type", String)
], WhatsappTemplate.prototype, "category", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        required: true,
        enum: ['text', 'image', 'video', 'pdf', 'document', 'audio', 'report'],
    }),
    __metadata("design:type", String)
], WhatsappTemplate.prototype, "type", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: '' }),
    __metadata("design:type", String)
], WhatsappTemplate.prototype, "body", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], WhatsappTemplate.prototype, "caption", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], WhatsappTemplate.prototype, "mediaUrl", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [String], default: [] }),
    __metadata("design:type", Array)
], WhatsappTemplate.prototype, "variables", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [Object], default: [] }),
    __metadata("design:type", Array)
], WhatsappTemplate.prototype, "buttons", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: true }),
    __metadata("design:type", Boolean)
], WhatsappTemplate.prototype, "isDraft", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: true }),
    __metadata("design:type", Boolean)
], WhatsappTemplate.prototype, "isActive", void 0);
exports.WhatsappTemplate = WhatsappTemplate = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true })
], WhatsappTemplate);
exports.WhatsappTemplateSchema = mongoose_1.SchemaFactory.createForClass(WhatsappTemplate);
//# sourceMappingURL=template.schema.js.map