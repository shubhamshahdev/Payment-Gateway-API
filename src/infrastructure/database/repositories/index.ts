import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export { prisma };
export { UserRepository } from './UserRepository';
export { PaymentRepository } from './PaymentRepository';
export { MerchantRepository } from './MerchantRepository';
export { RefundRepository } from './RefundRepository';
export { DisputeRepository } from './DisputeRepository';
export { WebhookEventRepository } from './WebhookEventRepository';
export { ApiKeyRepository } from './ApiKeyRepository';
export { SessionRepository } from './SessionRepository';
export { AuditLogRepository } from './AuditLogRepository';
