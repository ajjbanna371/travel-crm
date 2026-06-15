import { IsString, Matches } from 'class-validator';

export class RequestPairingCodeDto {
  @IsString()
  @Matches(/^\d{8,15}$/, {
    message: 'phoneNumber must be in international digits-only format',
  })
  phoneNumber: string;
}
