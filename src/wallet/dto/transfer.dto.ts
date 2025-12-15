import { IsNotEmpty, IsNumber, IsPositive, IsUUID } from 'class-validator';

import { IsNotSameWallet } from '../custom-validator/not-same-wallet.validator';

export class TransferDto {
  @IsNotEmpty({ message: 'Sender wallet ID in required' })
  @IsUUID('4', { message: 'Sender wallet ID must be a valid UUID' })
  fromWalletId: string;

  @IsNotEmpty({ message: 'Receiver wallet ID is required' })
  @IsUUID('4', { message: 'Receiver wallet ID must be a valid UUID' })
  @IsNotSameWallet('fromWalletId', {
    message: 'Cannot transfer to the same wallet',
  })
  toWalletId: string;

  @IsNotEmpty({ message: 'Amount is required' })
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'Amount must have at least 2 decimal places' },
  )
  @IsPositive({ message: 'Amount must be greater than zero' })
  amount: number;
}
