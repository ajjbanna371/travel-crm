import {
  BadRequestException,
  Controller,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import * as path from 'path';
import * as fs from 'fs';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { WhatsappMediaService } from '../services/media.service';
import { ALLOWED_WHATSAPP_MEDIA_TYPES } from '../utils/media-helper';

const uploadDir = path.join(process.cwd(), 'uploads', 'whatsapp');

@Controller('whatsapp/media')
@UseGuards(JwtAuthGuard)
export class WhatsappMediaController {
  constructor(private readonly mediaService: WhatsappMediaService) {}

  @Post('upload')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: (_req, _file, cb) => {
          fs.mkdirSync(uploadDir, { recursive: true });
          cb(null, uploadDir);
        },
        filename: (_req, file, cb) => {
          const safe = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
          cb(null, `${Date.now()}-${safe}`);
        },
      }),
      fileFilter: (_req, file, cb) => {
        if (!ALLOWED_WHATSAPP_MEDIA_TYPES.has(file.mimetype)) {
          cb(new BadRequestException('Unsupported WhatsApp media type'), false);
          return;
        }
        cb(null, true);
      },
      limits: { fileSize: 25 * 1024 * 1024 },
    }),
  )
  upload(@UploadedFile() file: Express.Multer.File) {
    return this.mediaService.formatUpload(file);
  }
}
