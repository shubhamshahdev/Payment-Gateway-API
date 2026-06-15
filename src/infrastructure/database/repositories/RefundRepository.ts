import { IRefundRepository } from '../../../domain/repositories/IRefundRepository';
import { RefundEntity, CreateRefundInput } from '../../../domain/entities/RefundEntity';
import { BaseRepository } from './BaseRepository';

export class RefundRepository extends BaseRepository implements IRefundRepository {
  async findById(id: string): Promise<RefundEntity | null> {
    const refund = await this.prisma.refund.findUnique({ where: { id } });
    return refund as unknown as RefundEntity | null;
  }

  async findByPaymentId(paymentId: string): Promise<RefundEntity[]> {
    const refunds = await this.prisma.refund.findMany({
      where: { paymentId },
      orderBy: { createdAt: 'desc' },
    });
    return refunds as unknown as RefundEntity[];
  }

  async create(input: CreateRefundInput): Promise<RefundEntity> {
    const refund = await this.prisma.refund.create({
      data: {
        amount: input.amount,
        currency: input.currency,
        reason: input.reason || null,
        paymentId: input.paymentId,
        metadata: (input.metadata as any) || undefined,
      },
    });
    return refund as unknown as RefundEntity;
  }

  async update(id: string, input: Partial<RefundEntity>): Promise<RefundEntity> {
    const refund = await this.prisma.refund.update({
      where: { id },
      data: input as any,
    });
    return refund as unknown as RefundEntity;
  }
}
