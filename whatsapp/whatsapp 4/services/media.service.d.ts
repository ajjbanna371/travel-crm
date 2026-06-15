export declare class WhatsappMediaService {
    formatUpload(file: Express.Multer.File): {
        originalName: string;
        filename: string;
        mimeType: string;
        size: number;
        path: string;
        url: string;
    };
}
