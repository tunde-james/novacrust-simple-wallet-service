import { IsNotEmpty, IsNumber, IsPositive } from 'class-validator';

export class FundWalletDto {
  @IsNotEmpty({ message: 'Amount is required' })
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'Amount must have at least 2 decimal places' },
  )
  @IsPositive({ message: 'Amount must be greater than zero' })
  amount: number;
}
