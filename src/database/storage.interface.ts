import { Wallet } from 'src/wallet/entities/wallet.entity';

export interface IStorage {
  createWallet(wallet: Wallet): Promise<Wallet>;
  findWalletById(id: string): Promise<Wallet | null>;
  updateWalletBalance(id: string, newBalance: number): Promise<Wallet>;
}

export const STORAGE_TOKEN = 'STORAGE';
