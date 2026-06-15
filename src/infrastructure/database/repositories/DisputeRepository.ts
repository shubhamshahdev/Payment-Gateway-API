import { IDisputeRepository } from '../../../domain/repositories/IDisputeRepository';
import { DisputeEntity, CreateDisputeInput } from '../../../domain/entities/DisputeEntity';
import { BaseRepository } from './BaseRepository';

export class DisputeRepository extends BaseRepository implements IDisputeRepository {
  async findById(id: string): Promise<DisputeEntity | null> {
    const dispute = await this.prisma.dispute.findUnique({ where: { id } });
    return dispute as unknown as DisputeEntity | null;
  }

  async findByMerchantId(merchantId: string, page: number, limit: number): Promise<{ data: DisputeEntity[]; total: number }> {
    const where = { merchantId };
    const [data, total] = await Promise.all([
      this.prisma.dispute.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.dispute.count({ where }),
    ]);
    return { data: data as unknown as DisputeEntity[], total };
  }

  async findByPaymentId(paymentId: string): Promise<DisputeEntity[]> {
    const disputes = await this.prisma.dispute.findMany({
      where: { paymentId },
      orderBy: { createdAt: 'desc' },
    });
    return disputes as unknown as DisputeEntity[];
  }

  async create(input: CreateDisputeInput): Promise<DisputeEntity> {
    const dispute = await this.prisma.dispute.create({
      data: {
        amount: input.amount,
        currency: input.currency,
        reason: input.reason || null,
        stripeDisputeId: input.stripeDisputeId || null,
        paymentId: input.paymentId,
        merchantId: input.merchantId,
        metadata: (input.metadata as any) || undefined,
      },
    });
    return dispute as unknown as DisputeEntity;
  }

  async update(id: string, input: Partial<DisputeEntity>): Promise<DisputeEntity> {
    const dispute = await this.prisma.dispute.update({
      where: { id },
      data: input as any,
    });
    return dispute as unknown as DisputeEntity;
  }
}
