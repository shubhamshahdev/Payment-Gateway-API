import { IWebhookEventRepository } from '../../../domain/repositories/IWebhookEventRepository';
import { WebhookEventEntity, CreateWebhookEventInput } from '../../../domain/entities/WebhookEventEntity';
import { BaseRepository } from './BaseRepository';

export class WebhookEventRepository extends BaseRepository implements IWebhookEventRepository {
  async findById(id: string): Promise<WebhookEventEntity | null> {
    const event = await this.prisma.webhookEvent.findUnique({ where: { id } });
    return event as unknown as WebhookEventEntity | null;
  }

  async findByMerchantId(merchantId: string, page: number, limit: number): Promise<{ data: WebhookEventEntity[]; total: number }> {
    const where = { merchantId };
    const [data, total] = await Promise.all([
      this.prisma.webhookEvent.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.webhookEvent.count({ where }),
    ]);
    return { data: data as unknown as WebhookEventEntity[], total };
  }

  async create(input: CreateWebhookEventInput): Promise<WebhookEventEntity> {
    const event = await this.prisma.webhookEvent.create({
      data: {
        merchantId: input.merchantId,
        stripeEventId: input.stripeEventId || null,
        type: input.type,
        payload: input.payload as any,
        headers: (input.headers as any) || undefined,
        signature: input.signature || null,
      },
    });
    return event as unknown as WebhookEventEntity;
  }

  async update(id: string, input: Partial<WebhookEventEntity>): Promise<WebhookEventEntity> {
    const event = await this.prisma.webhookEvent.update({
      where: { id },
      data: input as any,
    });
    return event as unknown as WebhookEventEntity;
  }

  async findPendingEvents(limit: number = 10): Promise<WebhookEventEntity[]> {
    const events = await this.prisma.webhookEvent.findMany({
      where: {
        status: 'PENDING',
        retryCount: { lt: this.prisma.webhookEvent.fields.maxRetries as any },
      },
      take: limit,
      orderBy: { createdAt: 'asc' },
    });
    return events as unknown as WebhookEventEntity[];
  }
}
