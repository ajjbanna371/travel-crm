import { Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { WhatsappContactsService } from '../services/contacts.service';

@Controller('whatsapp/contacts')
@UseGuards(JwtAuthGuard)
export class WhatsappContactsController {
  constructor(private readonly contactsService: WhatsappContactsService) {}

  @Get()
  findAll(@Query('search') search?: string) {
    return this.contactsService.findAll(search);
  }

  @Post('sync')
  sync() {
    return this.contactsService.sync();
  }
}
