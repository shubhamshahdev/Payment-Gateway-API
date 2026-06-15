import { WebhookEventEntity, CreateWebhookEventInput } from '../entities/WebhookEventEntity';

export interface IWebhookEventRepository {
  findById(id: string): Promise<WebhookEventEntity | null>;
  findByMerchantId(merchantId: string, page: number, limit: number): Promise<{ data: WebhookEventEntity[]; total: number }>;
  create(input: CreateWebhookEventInput): Promise<WebhookEventEntity>;
  update(id: string, input: Partial<WebhookEventEntity>): Promise<WebhookEventEntity>;
  findPendingEvents(limit?: number): Promise<WebhookEventEntity[]>;
}
