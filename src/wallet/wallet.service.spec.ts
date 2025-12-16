import { Test, TestingModule } from '@nestjs/testing';
import { WalletService } from './wallet.service';
import { IStorage, STORAGE_TOKEN } from 'src/database/storage.interface';
import { TransactionService } from 'src/transaction/transaction.service';
import { Wallet } from './entities/wallet.entity';

describe('WalletService', () => {
  let service: WalletService;
  let mockStorage: jest.Mocked<IStorage>;
  let mockTransactionService: jest.Mocked<TransactionService>;

  const sampleWallet: Wallet = {
    id: 'wallet-123',
    currency: 'USD',
    balance: 100,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    mockStorage = {
      createWallet: jest.fn(),
      findWalletById: jest.fn(),
      updateWalletBalance: jest.fn(),
      createTransaction: jest.fn(),
      findTransactionsByWalletId: jest.fn(),
      findIdempotencyRecord: jest.fn(),
      saveIdempotencyRecord: jest.fn(),
      executeTransfer: jest.fn(),
    };

    mockTransactionService = {
      getTransactionsByWalletId: jest.fn(),
      createTransaction: jest.fn(),
    } as any as jest.Mocked<TransactionService>;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WalletService,
        { provide: STORAGE_TOKEN, useValue: mockStorage },
        { provide: TransactionService, useValue: mockTransactionService },
      ],
    }).compile();

    service = module.get<WalletService>(WalletService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('createWallet', () => {
    it('should create a wallet with default USD currency', async () => {
      const createdWallet = { ...sampleWallet, balance: 0 };
      mockStorage.createWallet.mockResolvedValue(createdWallet);

      const result = await service.create({ currency: 'USD' });

      expect(result.currency).toBe('USD');
      expect(result.balance).toBe(0);
      expect(mockStorage.createWallet).toHaveBeenCalledTimes(1);
    });
  });
});
