import { IPaymentRepository } from '../../../domain/repositories/IPaymentRepository';
import { PaymentEntity, CreatePaymentInput } from '../../../domain/entities/PaymentEntity';
import { BaseRepository } from './BaseRepository';

export class PaymentRepository extends BaseRepository implements IPaymentRepository {
  async findById(id: string): Promise<PaymentEntity | null> {
    const payment = await this.prisma.payment.findUnique({ where: { id } });
    return payment as unknown as PaymentEntity | null;
  }

  async findByMerchantId(merchantId: string, page: number, limit: number): Promise<{ data: PaymentEntity[]; total: number }> {
    const where = { merchantId };
    const [data, total] = await Promise.all([
      this.prisma.payment.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.payment.count({ where }),
    ]);
    return { data: data as unknown as PaymentEntity[], total };
  }

  async findByStripePaymentIntentId(stripePaymentIntentId: string): Promise<PaymentEntity | null> {
    const payment = await this.prisma.payment.findUnique({
      where: { stripePaymentIntentId },
    });
    return payment as unknown as PaymentEntity | null;
  }

  async findByIdempotencyKey(key: string): Promise<PaymentEntity | null> {
    const payment = await this.prisma.payment.findUnique({
      where: { idempotencyKey: key },
    });
    return payment as unknown as PaymentEntity | null;
  }

  async create(input: CreatePaymentInput & { status?: string }): Promise<PaymentEntity> {
    const payment = await this.prisma.payment.create({
      data: {
        amount: input.amount,
        currency: input.currency,
        status: (input.status || 'PENDING') as any,
        description: input.description || null,
        metadata: (input.metadata as any) || undefined,
        merchantId: input.merchantId,
        customerId: input.customerId || null,
        customerEmail: input.customerEmail || null,
        customerName: input.customerName || null,
        paymentMethod: input.paymentMethod || null,
        idempotencyKey: input.idempotencyKey || null,
      },
    });
    return payment as unknown as PaymentEntity;
  }

  async update(id: string, input: Partial<PaymentEntity>): Promise<PaymentEntity> {
    const payment = await this.prisma.payment.update({
      where: { id },
      data: input as any,
    });
    return payment as unknown as PaymentEntity;
  }

  async getMerchantMetrics(merchantId: string): Promise<{
    totalPayments: number;
    totalAmount: number;
    successfulPayments: number;
    failedPayments: number;
    totalRefunds: number;
    refundAmount: number;
    successRate: number;
    averageTransactionValue: number;
  }> {
    const payments = await this.prisma.payment.findMany({
      where: { merchantId },
    });

    const totalPayments = payments.length;
    const totalAmount = payments.reduce((sum, p) => sum + p.amount, 0);
    const successfulPayments = payments.filter((p) => p.status === 'SUCCEEDED').length;
    const failedPayments = payments.filter((p) => p.status === 'FAILED').length;
    const totalRefunds = payments.filter((p) => p.refundedAmount > 0).length;
    const refundAmount = payments.reduce((sum, p) => sum + p.refundedAmount, 0);
    const successRate = totalPayments > 0 ? (successfulPayments / totalPayments) * 100 : 0;
    const averageTransactionValue = totalPayments > 0 ? totalAmount / totalPayments : 0;

    return {
      totalPayments,
      totalAmount,
      successfulPayments,
      failedPayments,
      totalRefunds,
      refundAmount,
      successRate,
      averageTransactionValue,
    };
  }
}
