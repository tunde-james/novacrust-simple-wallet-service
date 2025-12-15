import { Module } from '@nestjs/common';

import { AppController } from './app.controller';
import { AppService } from './app.service';
import { LoggerModule } from './logger/logger.module';
import { WalletModule } from './wallet/wallet.module';

@Module({
  imports: [LoggerModule, WalletModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
