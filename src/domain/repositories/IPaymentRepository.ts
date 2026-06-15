import { PaymentEntity, CreatePaymentInput } from '../entities/PaymentEntity';

export interface IPaymentRepository {
  findById(id: string): Promise<PaymentEntity | null>;
  findByMerchantId(merchantId: string, page: number, limit: number): Promise<{ data: PaymentEntity[]; total: number }>;
  findByStripePaymentIntentId(stripePaymentIntentId: string): Promise<PaymentEntity | null>;
  findByIdempotencyKey(key: string): Promise<PaymentEntity | null>;
  create(input: CreatePaymentInput & { status?: string }): Promise<PaymentEntity>;
  update(id: string, input: Partial<PaymentEntity>): Promise<PaymentEntity>;
  getMerchantMetrics(merchantId: string): Promise<{
    totalPayments: number;
    totalAmount: number;
    successfulPayments: number;
    failedPayments: number;
    totalRefunds: number;
    refundAmount: number;
    successRate: number;
    averageTransactionValue: number;
  }>;
}
