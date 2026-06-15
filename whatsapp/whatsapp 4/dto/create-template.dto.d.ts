export declare class CreateTemplateDto {
    name: string;
    category: string;
    type: string;
    body: string;
    caption?: string;
    mediaUrl?: string;
    variables?: string[];
    buttons?: Array<Record<string, string>>;
    isDraft?: boolean;
}
