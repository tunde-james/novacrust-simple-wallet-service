import { Wallet } from 'src/wallet/entities/wallet.entity';

export interface IStorage {
  createWallet(wallet: Wallet): Wallet;
}

export const STORAGE_TOKEN = 'STORAGE';
