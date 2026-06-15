import { WhatsappMediaService } from '../services/media.service';
export declare class WhatsappMediaController {
    private readonly mediaService;
    constructor(mediaService: WhatsappMediaService);
    upload(file: Express.Multer.File): {
        originalName: string;
        filename: string;
        mimeType: string;
        size: number;
        path: string;
        url: string;
    };
}
