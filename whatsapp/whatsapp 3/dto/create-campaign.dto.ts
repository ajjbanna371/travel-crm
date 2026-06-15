import {
  IsArray,
  IsDateString,
  IsIn,
  IsObject,
  IsOptional,
  IsString,
} from 'class-validator';

export class CreateCampaignDto {
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  templateId?: string;

  @IsArray()
  recipientIds: string[];

  @IsArray()
  recipientTypes: Array<'group' | 'contact'>;

  @IsOptional()
  @IsObject()
  variables?: Record<string, string>;

  @IsOptional()
  @IsString()
  messageBody?: string;

  @IsOptional()
  @IsArray()
  mediaUrls?: string[];

  @IsOptional()
  @IsDateString()
  scheduledFor?: string;

  @IsOptional()
  @IsIn(['once', 'daily', 'weekly', 'monthly'])
  recurrence?: 'once' | 'daily' | 'weekly' | 'monthly';
}
