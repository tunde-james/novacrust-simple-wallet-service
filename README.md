# Simple Wallet Service

A NestJS-based wallet service API for managing digital wallets, funding operations, and transfers between wallets.

## Features

- ✅ **Create Wallet** - Create wallets with configurable currency
- ✅ **Fund Wallet** - Add funds with idempotency support
- ✅ **Transfer Funds** - Transfer between wallets atomically
- ✅ **Transaction History** - View all transactions for a wallet
- ✅ **Idempotency** - Prevent duplicate operations via `Idempotency-Key` header
- ✅ **In Memory Storage** -  in-memory storage (JS Map)

## Tech Stack

- **Framework**: NestJS
- **Language**: TypeScript
- **Database**: In-memory
- **Logging**: Winston
- **Validation**: class-validator

## Quick Start

### Prerequisites

- Node.js 18+
- pnpm

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd novacrust-simple-wallet-service

# Install dependencies
pnpm install

# Create environment file
cp .env.example .env

# Start the server
pnpm run dev
```

### Access the API

- **API Base URL**: http://localhost:3000/api

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/wallet` | Create a new wallet |
| GET | `/api/wallet/:id` | Get wallet with transactions |
| POST | `/api/wallet/:id/fund` | Fund a wallet |
| POST | `/api/wallet/transfer` | Transfer between wallets |
| GET | `/api/transactions/wallet/:walletId` | Get wallet transactions |

## Environment Variables

```env

# Server port
PORT=3000
```

## Idempotency

For fund and transfer operations, include an `Idempotency-Key` header to prevent duplicate operations:

```bash
curl -X POST http://localhost:3000/api/wallet/abc123/fund \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: fund-user1-20241215-001" \
  -d '{"amount": 100}'
```

If the same key is used again, the cached response is returned without re-executing the operation.

## Project Structure

```
src/
├── common/           # Shared utilities
│   ├── exceptions/   # Custom exception classes
│   ├── filters/      # Global exception filter
│   └── interceptors/ # Response interceptor
├── database/         # Storage layer
│   ├── sqlite.storage.ts   # SQLite implementation
│   └── memory.storage.ts   # In-memory implementation
├── wallet/           # Wallet module
│   ├── dto/          # Request/response DTOs
│   ├── entities/     # Wallet entity
│   ├── wallet.controller.ts
│   └── wallet.service.ts
├── transaction/      # Transaction module
│   ├── dto/          # Transaction DTOs
│   ├── entities/     # Transaction entity
│   ├── transaction.controller.ts
│   └── transaction.service.ts
├── idempotency/      # Idempotency module
│   ├── idempotency.service.ts
│   └── idempotency.interceptor.ts
└── logger/           # Winston logger config
```

## Running Tests

```bash
# Unit tests
pnpm run test

# E2E tests
pnpm run test:e2e

# Test coverage
pnpm run test:cov
```

## Assumptions Made

1. **Single Currency per Wallet**: Each wallet has a fixed currency set at creation
2. **No Cross-Currency Transfers**: Transfers only between wallets of the same currency
3. **Idempotency TTL**: Keys expire after 24 hours
4. **Balance Precision**: Amounts support up to 2 decimal places
5. **Transaction Limits**: Max 1,000,000 per operation

## Scaling Considerations

For production deployment at scale, consider:

1. **Database**: Migrate from In-memory to a persistent database (e.g. PostgreSQL) with connection pooling, to handle database transactions more efficiently.
2. **User Auth Flow**: User auth flow can be added to link a user with a wallet. JWT token can be used to handle authentication
3. **Caching**: Add Redis for idempotency keys and session management
4. **Distributed Locks**: Use Redis locks for concurrent transfer protection
5. **Message Queue**: Add RabbitMQ/Kafka for async transaction processing
6. **Rate Limiting**: Implement per-user rate limits
7. **Monitoring**: Add Prometheus metrics and distributed tracing

## Author
- Author - [Tunde James](tundejames20@gmail.com)

## Stay in touch

- LinkedIn - [https://linkedin.com/in/tunde-james20](https://linkedin.com/in/tunde-james20)
- GitHub - [https://github.com/tunde-james](https://github.com/tunde-james)

Built as a coding exercise demonstrating NestJS best practices.

## License

Nest is [MIT licensed](https://github.com/nestjs/nest/blob/master/LICENSE).
