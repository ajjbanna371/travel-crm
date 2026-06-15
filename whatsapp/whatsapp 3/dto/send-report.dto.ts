import { IsArray, IsIn, IsObject, IsOptional, IsString } from 'class-validator';

export class SendReportDto {
  @IsIn(['bug', 'qa', 'release', 'client'])
  reportType: string;

  @IsString()
  reportId: string;

  @IsOptional()
  @IsString()
  templateId?: string;

  @IsArray()
  recipientIds: string[];

  @IsArray()
  recipientTypes: Array<'group' | 'contact'>;

  @IsOptional()
  @IsObject()
  reportData?: Record<string, unknown>;

  @IsOptional()
  @IsArray()
  mediaUrls?: string[];
}
