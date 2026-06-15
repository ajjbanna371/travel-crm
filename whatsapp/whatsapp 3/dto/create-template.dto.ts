import { IsArray, IsBoolean, IsIn, IsOptional, IsString } from 'class-validator';

export class CreateTemplateDto {
  @IsString()
  name: string;

  @IsString()
  category: string;

  @IsIn(['text', 'image', 'video', 'pdf', 'document', 'audio', 'report'])
  type: string;

  @IsString()
  body: string;

  @IsOptional()
  @IsString()
  caption?: string;

  @IsOptional()
  @IsString()
  mediaUrl?: string;

  @IsOptional()
  @IsArray()
  variables?: string[];

  @IsOptional()
  @IsArray()
  buttons?: Array<Record<string, string>>;

  @IsOptional()
  @IsBoolean()
  isDraft?: boolean;
}
