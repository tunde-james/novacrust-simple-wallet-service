import { Wallet } from 'src/wallet/entities/wallet.entity';

export interface IStorage {
  createWallet(wallet: Wallet): Wallet;
  findWalletById(id: string): Wallet | null;
  updateWalletBalance(id: string, newBalance: number): Wallet;
}
