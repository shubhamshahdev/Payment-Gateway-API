import { IMerchantRepository } from '../../../domain/repositories/IMerchantRepository';
import { MerchantEntity, CreateMerchantInput, UpdateMerchantInput } from '../../../domain/entities/MerchantEntity';
import { BaseRepository } from './BaseRepository';

export class MerchantRepository extends BaseRepository implements IMerchantRepository {
  async findById(id: string): Promise<MerchantEntity | null> {
    const merchant = await this.prisma.merchant.findUnique({ where: { id } });
    return merchant as unknown as MerchantEntity | null;
  }

  async findByBusinessEmail(email: string): Promise<MerchantEntity | null> {
    const merchant = await this.prisma.merchant.findUnique({
      where: { businessEmail: email },
    });
    return merchant as unknown as MerchantEntity | null;
  }

  async findAll(page: number, limit: number): Promise<{ data: MerchantEntity[]; total: number }> {
    const [data, total] = await Promise.all([
      this.prisma.merchant.findMany({
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.merchant.count(),
    ]);
    return { data: data as unknown as MerchantEntity[], total };
  }

  async create(input: CreateMerchantInput): Promise<MerchantEntity> {
    const merchant = await this.prisma.merchant.create({
      data: {
        companyName: input.companyName,
        businessEmail: input.businessEmail,
        businessPhone: input.businessPhone || null,
        websiteUrl: input.websiteUrl || null,
        description: input.description || null,
        country: input.country,
        currency: input.currency || 'USD' as any,
        stripeAccountId: input.stripeAccountId || null,
        webhookUrl: input.webhookUrl || null,
      },
    });
    return merchant as unknown as MerchantEntity;
  }

  async update(id: string, input: UpdateMerchantInput): Promise<MerchantEntity> {
    const merchant = await this.prisma.merchant.update({
      where: { id },
      data: input as any,
    });
    return merchant as unknown as MerchantEntity;
  }

  async delete(id: string): Promise<void> {
    await this.prisma.merchant.delete({ where: { id } });
  }
}
