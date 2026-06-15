import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { SendReportDto } from '../dto/send-report.dto';
import { WhatsappReportsService } from '../services/reports.service';

@Controller('whatsapp/reports')
@UseGuards(JwtAuthGuard)
export class WhatsappReportsController {
  constructor(private readonly reportsService: WhatsappReportsService) {}

  @Post('send')
  send(@Body() dto: SendReportDto) {
    return this.reportsService.send(dto);
  }
}
