import { Controller, Get, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { WhatsappService } from '../services/whatsapp.service';
import { WhatsappQueueService } from '../services/queue.service';
import { Body } from '@nestjs/common';
import { RequestPairingCodeDto } from '../dto/request-pairing-code.dto';

@Controller('whatsapp')
@UseGuards(JwtAuthGuard)
export class WhatsappController {
  constructor(
    private readonly whatsappService: WhatsappService,
    private readonly queueService: WhatsappQueueService,
  ) {}

  @Get('status')
  getStatus() {
    return this.whatsappService.getStatus();
  }

  @Get('qr')
  getQr() {
    return this.whatsappService.getStatus();
  }

  @Post('logout')
  logout() {
    return this.whatsappService.logout();
  }

  @Post('reset-session')
  resetSession() {
    return this.whatsappService.resetSession();
  }

  @Post('pairing-code')
  requestPairingCode(@Body() dto: RequestPairingCodeDto) {
    return this.whatsappService.requestPairingCode(dto.phoneNumber);
  }

  @Get('queue')
  queueStatus() {
    return this.queueService.getStatus();
  }

  @Post('queue/pause')
  pauseQueue() {
    return this.queueService.pause();
  }

  @Post('queue/resume')
  resumeQueue() {
    return this.queueService.resume();
  }
}
