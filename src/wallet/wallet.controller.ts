import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Logger,
  Post,
} from '@nestjs/common';
import { WalletService } from './wallet.service';
import { createWalletDto } from './dto/create-wallet.dto';

@Controller('wallet')
export class WalletController {
  private readonly logger = new Logger(WalletController.name);

  constructor(private readonly walletService: WalletService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: createWalletDto) {
    this.logger.log('Creating new wallet');

    return await this.walletService.create(dto);
  }
}
