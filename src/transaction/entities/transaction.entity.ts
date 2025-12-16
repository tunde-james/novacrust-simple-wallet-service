export enum TransactionType {
  FUND = 'FUND',
  TRANSFER_OUT = 'TRANSFER_OUT',
  TRANSFER_IN = 'TRANSFER_IN',
}

export class Transaction {
  id: string;
  walletId: string;
  type: TransactionType;
  amount: number;
  relatedWalletId: string | null;
  idempotencyKey: string | null;
  description: string | null;
  createdAt: Date;

  constructor(partial: Partial<Transaction>) {
    Object.assign(this, partial);
  }
}
