import { IsObject, IsOptional, IsString } from 'class-validator';

export class PreviewTemplateDto {
  @IsString()
  body: string;

  @IsOptional()
  @IsObject()
  variables?: Record<string, string>;
}
