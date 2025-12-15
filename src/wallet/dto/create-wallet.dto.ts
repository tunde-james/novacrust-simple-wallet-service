import { Transform } from 'class-transformer';
import { IsIn, IsString } from 'class-validator';

export class createWalletDto {
  @IsString()
  @IsIn(['USD', 'EUR', 'GBP', 'NGN'], {
    message: 'Currency must be one of: USD, EUR, GBP, NGN',
  })
  @Transform(({ value }: { value: string }) => value?.toUpperCase())
  currency: string = 'USD';
}
