import { Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { CreateTemplateDto } from '../dto/create-template.dto';
import { PreviewTemplateDto } from '../dto/preview-template.dto';
import { WhatsappTemplatesService } from '../services/templates.service';

@Controller('whatsapp/templates')
@UseGuards(JwtAuthGuard)
export class WhatsappTemplatesController {
  constructor(private readonly templatesService: WhatsappTemplatesService) {}

  @Get()
  findAll(@Query('search') search?: string) {
    return this.templatesService.findAll(search);
  }

  @Post()
  create(@Body() dto: CreateTemplateDto) {
    return this.templatesService.create(dto);
  }

  @Post('preview')
  preview(@Body() dto: PreviewTemplateDto) {
    return this.templatesService.preview(dto.body, dto.variables);
  }

  @Post(':id/duplicate')
  duplicate(@Param('id') id: string) {
    return this.templatesService.duplicate(id);
  }
}
