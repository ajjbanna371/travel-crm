export declare class CreateCampaignDto {
    name: string;
    templateId?: string;
    recipientIds: string[];
    recipientTypes: Array<'group' | 'contact'>;
    variables?: Record<string, string>;
    messageBody?: string;
    mediaUrls?: string[];
    scheduledFor?: string;
    recurrence?: 'once' | 'daily' | 'weekly' | 'monthly';
}
