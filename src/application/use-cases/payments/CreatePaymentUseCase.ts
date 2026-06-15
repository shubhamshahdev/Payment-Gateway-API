import { IPaymentRepository } from '../../../domain/repositories/IPaymentRepository';
import { IStripeService } from '../../../domain/services/StripeServiceInterface';
import { IIdempotencyService } from '../../../domain/services/CacheServiceInterface';
import { IAuditLogRepository } from '../../../domain/repositories/IAuditLogRepository';
import { IdempotencyError } from '../../../shared/errors/AppError';
import { Currency, PaymentMethod } from '../../../shared/types';
import { convertToCents } from '../../../shared/utils';

export interface CreatePaymentRequest {
  amount: number;
  currency: Currency;
  description?: string;
  metadata?: Record<string, unknown>;
  merchantId: string;
  customerId?: string;
  customerEmail?: string;
  customerName?: string;
  paymentMethod?: PaymentMethod;
  idempotencyKey?: string;
  userId?: string;
  ipAddress?: string;
}

export interface CreatePaymentResponse {
  id: string;
  clientSecret: string;
  amount: number;
  currency: string;
  status: string;
}

export class CreatePaymentUseCase {
  constructor(
    private paymentRepository: IPaymentRepository,
    private stripeService: IStripeService,
    private idempotencyService: IIdempotencyService,
    private auditLogRepository: IAuditLogRepository
  ) {}

  async execute(request: CreatePaymentRequest): Promise<CreatePaymentResponse> {
    if (request.idempotencyKey) {
      const existing = await this.paymentRepository.findByIdempotencyKey(request.idempotencyKey);
      if (existing) {
        return {
          id: existing.id,
          clientSecret: '',
          amount: existing.amount,
          currency: existing.currency,
          status: existing.status,
        };
      }
    }

    const payment = await this.paymentRepository.create({
      amount: request.amount,
      currency: request.currency,
      description: request.description,
      metadata: request.metadata,
      merchantId: request.merchantId,
      customerId: request.customerId,
      customerEmail: request.customerEmail,
      customerName: request.customerName,
      paymentMethod: request.paymentMethod,
      idempotencyKey: request.idempotencyKey,
      status: 'PROCESSING',
    });

    try {
      const stripeIntent = await this.stripeService.createPaymentIntent({
        amount: request.amount,
        currency: request.currency,
        customerId: request.customerId,
        metadata: {
          paymentId: payment.id,
          merchantId: request.merchantId,
          ...(request.metadata as Record<string, string> || {}),
        },
        description: request.description,
        idempotencyKey: request.idempotencyKey,
      });

      await this.paymentRepository.update(payment.id, {
        stripePaymentIntentId: stripeIntent.id,
        status: 'PENDING' as any,
      } as any);

      await this.auditLogRepository.create({
        action: 'PAYMENT_CREATED',
        entityType: 'Payment',
        entityId: payment.id,
        userId: request.userId,
        merchantId: request.merchantId,
        ipAddress: request.ipAddress,
        details: { amount: request.amount, currency: request.currency, stripeIntentId: stripeIntent.id },
      });

      return {
        id: payment.id,
        clientSecret: stripeIntent.clientSecret,
        amount: stripeIntent.amount,
        currency: stripeIntent.currency,
        status: stripeIntent.status,
      };
    } catch (error) {
      await this.paymentRepository.update(payment.id, {
        status: 'FAILED' as any,
      } as any);
      throw error;
    }
  }
}
