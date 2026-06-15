import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { CreateCampaignDto } from '../dto/create-campaign.dto';
import { WhatsappCampaignsService } from '../services/campaigns.service';

@Controller('whatsapp/campaigns')
@UseGuards(JwtAuthGuard)
export class WhatsappCampaignsController {
  constructor(private readonly campaignsService: WhatsappCampaignsService) {}

  @Get()
  findAll() {
    return this.campaignsService.findAll();
  }

  @Post()
  create(@Body() dto: CreateCampaignDto) {
    return this.campaignsService.create(dto);
  }

  @Post(':id/retry')
  retry(@Param('id') id: string) {
    return this.campaignsService.retry(id);
  }
}
