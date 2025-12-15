import { HttpException, HttpStatus } from '@nestjs/common';

export abstract class WalletServiceException extends HttpException {
  constructor(
    public readonly errorCode: string,
    message: string,
    status: HttpStatus,
    public readonly details?: Record<string, any>,
  ) {
    super(
      {
        errorCode,
        message,
        details,
      },
      status,
    );
  }
}

export class WalletNotFoundException extends WalletServiceException {
  constructor(walletId: string) {
    super(
      'WALLET_NOT_FOUND',
      `Wallet with ID '${walletId}' not found`,
      HttpStatus.NOT_FOUND,
      { walletId },
    );
  }
}

export class InsufficientBalanceException extends WalletServiceException {
  constructor(walletId: string, available: number, requested: number) {
    super(
      'INSUFFICIENT_BALANCE',
      `Insufficient balance. Available: ${available}, Requested: ${requested}`,
      HttpStatus.BAD_REQUEST,
      { walletId, available, requested },
    );
  }
}

export class InvalidAmountException extends WalletServiceException {
  constructor(amount: number, reason: string) {
    super(
      'INVALID_AMOUNT',
      `Invalid amount: ${reason}`,
      HttpStatus.BAD_REQUEST,
      { amount, reason },
    );
  }
}

export class SameWalletTransferException extends WalletServiceException {
  constructor(walletId: string) {
    super(
      'SAME_WALLET_TRANSFER',
      'Cannot transfer to the same wallet (owner wallet)',
      HttpStatus.BAD_REQUEST,
      { walletId },
    );
  }
}

export class DuplicateTransactionException extends WalletServiceException {
  constructor(idempotencyKey: string) {
    super(
      'DUPLICATE_TRANSACTION',
      'This operation has already been processed',
      HttpStatus.CONFLICT,
      { idempotencyKey },
    );
  }
}
