export declare class SendReportDto {
    reportType: string;
    reportId: string;
    templateId?: string;
    recipientIds: string[];
    recipientTypes: Array<'group' | 'contact'>;
    reportData?: Record<string, unknown>;
    mediaUrls?: string[];
}
