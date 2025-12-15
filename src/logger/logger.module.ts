import { Module } from '@nestjs/common';
import { WinstonModule } from 'nest-winston';
import * as winston from 'winston';

const consoleFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.colorize({ all: true }),
  winston.format.simple(),
);

const fileFormat = winston.format.combine(
  winston.format.timestamp(),
  winston.format.json(),
);

@Module({
  imports: [
    WinstonModule.forRoot({
      transports: [
        new winston.transports.Console({ format: consoleFormat }),

        new winston.transports.File({
          filename: 'logs/app.log',
          format: fileFormat,
          maxsize: 10 * 1024 * 1024,
          maxFiles: 7,
        }),

        new winston.transports.File({
          filename: 'logs/error.log',
          level: 'error',
          format: fileFormat,
          maxsize: 10 * 1024 * 1024,
          maxFiles: 14,
        }),
      ],
    }),
  ],
  exports: [WinstonModule],
})
export class LoggerModule {}
