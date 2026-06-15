import {
  Controller,
  Get,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { WhatsappGroupsService } from '../services/groups.service';

@Controller('whatsapp/groups')
@UseGuards(JwtAuthGuard)
export class WhatsappGroupsController {
  constructor(private readonly groupsService: WhatsappGroupsService) {}

  @Get()
  findAll(@Query('search') search?: string) {
    return this.groupsService.findAll(search);
  }

  @Post('sync')
  sync() {
    return this.groupsService.sync();
  }

  @Post('import')
  @UseInterceptors(FileInterceptor('file'))
  import(@UploadedFile() file: Express.Multer.File) {
    return this.groupsService.importFromExcel(file.buffer);
  }
}
