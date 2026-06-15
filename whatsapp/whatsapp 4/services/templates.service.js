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
exports.WhatsappTemplatesService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const template_schema_1 = require("../schemas/template.schema");
const template_renderer_1 = require("../utils/template-renderer");
let WhatsappTemplatesService = class WhatsappTemplatesService {
    templateModel;
    constructor(templateModel) {
        this.templateModel = templateModel;
    }
    async findAll(search) {
        const query = search
            ? { name: { $regex: search, $options: 'i' }, isActive: true }
            : { isActive: true };
        return this.templateModel.find(query).sort({ updatedAt: -1 }).lean().exec();
    }
    async create(dto) {
        return this.templateModel.create({
            ...dto,
            variables: dto.variables?.length
                ? dto.variables
                : (0, template_renderer_1.extractVariables)(`${dto.body}\n${dto.caption ?? ''}`),
        });
    }
    async duplicate(id) {
        const template = await this.templateModel.findById(id).lean().exec();
        if (!template)
            throw new common_1.NotFoundException('Template not found');
        const { _id, ...rest } = template;
        return this.templateModel.create({
            ...rest,
            name: `${template.name} Copy`,
            isDraft: true,
        });
    }
    preview(body, variables = {}) {
        return { rendered: (0, template_renderer_1.renderTemplate)(body, variables) };
    }
    async findById(id) {
        const template = await this.templateModel.findById(id).lean().exec();
        if (!template)
            throw new common_1.NotFoundException('Template not found');
        return template;
    }
};
exports.WhatsappTemplatesService = WhatsappTemplatesService;
exports.WhatsappTemplatesService = WhatsappTemplatesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(template_schema_1.WhatsappTemplate.name)),
    __metadata("design:paramtypes", [mongoose_2.Model])
], WhatsappTemplatesService);
//# sourceMappingURL=templates.service.js.map