import { TransactionType } from '../entities/transaction.entity';

export class TransactionResponseDto {
  id: string;
  walletId: string;
  type: TransactionType;
  amount: number;
  relatedWalletId: string | null;
  description: string | null;
  createdAt: Date;
}
