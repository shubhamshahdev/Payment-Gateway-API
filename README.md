# Payment Gateway API

[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-20-339933)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4-000000)](https://expressjs.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1)](https://www.postgresql.org/)
[![Docker](https://img.shields.io/badge/Docker-compose-2496ED)](https://www.docker.com/)

A production-grade payment processing API built with domain-driven design principles. Handles payment capture, refunds, disputes, merchant management, and webhook processing with idempotency guarantees.

## Features

- **Payment Processing:** Create, capture, cancel, and refund payments
- **Merchant Management:** Onboard merchants, generate API keys, view metrics
- **Authentication:** JWT-based auth with access/refresh token rotation
- **Webhook Handling:** Process Stripe webhooks with retry and dead-letter queue
- **Idempotency:** Guarantee exactly-once processing for all mutations
- **Rate Limiting:** Per-client rate limiting with Redis
- **Dispute Management:** Submit evidence and resolve disputes
- **Audit Logging:** Full audit trail for all financial operations

## Architecture

The project follows **Domain-Driven Design** with clean separation:

```
src/
├── application/       # Use cases and DTOs
├── domain/            # Entities, value objects, repository interfaces
├── infrastructure/    # Database, Redis, Stripe, AWS implementations
├── presentation/      # Controllers, routes, middleware, validators
└── shared/            # Shared utilities, errors, types
```

## Quick Start

```bash
cp .env.example .env
docker compose up -d
```

## API Documentation

Full Swagger docs available at `/api/v1/docs` when running.

## Testing

```bash
npm test
npm run test:coverage
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Runtime** | Node.js 20, TypeScript 5 |
| **Framework** | Express.js |
| **Database** | PostgreSQL 16 (Prisma ORM) |
| **Cache** | Redis 7 |
| **Payments** | Stripe |
| **Storage** | AWS S3 |
| **Auth** | JWT (access + refresh tokens) |
| **Testing** | Jest + Supertest |
| **Container** | Docker + Docker Compose |
