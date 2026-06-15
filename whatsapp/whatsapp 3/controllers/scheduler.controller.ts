import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { WhatsappSchedulerService } from '../services/scheduler.service';

@Controller('whatsapp/scheduler')
@UseGuards(JwtAuthGuard)
export class WhatsappSchedulerController {
  constructor(private readonly schedulerService: WhatsappSchedulerService) {}

  @Get()
  findAll() {
    return this.schedulerService.findAll();
  }
}
