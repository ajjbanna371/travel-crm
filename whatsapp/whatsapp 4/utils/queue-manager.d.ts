export type QueueItem = {
    campaignId: string;
    recipientId: string;
    recipientType: 'group' | 'contact';
    attempts: number;
};
