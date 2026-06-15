import { Injectable } from '@nestjs/common';
import { Express } from 'express';

@Injectable()
export class WhatsappMediaService {
  formatUpload(file: Express.Multer.File) {
    return {
      originalName: file.originalname,
      filename: file.filename,
      mimeType: file.mimetype,
      size: file.size,
      path: file.path,
      url: `/uploads/whatsapp/${file.filename}`,
    };
  }
}
