import { WebhookEventStatus } from '../../shared/types';

export interface WebhookEventEntity {
  id: string;
  merchantId: string;
  stripeEventId: string | null;
  type: string;
  status: WebhookEventStatus;
  payload: Record<string, unknown>;
  headers: Record<string, unknown> | null;
  signature: string | null;
  retryCount: number;
  maxRetries: number;
  lastError: string | null;
  processedAt: Date | null;
  deliveredAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateWebhookEventInput {
  merchantId: string;
  stripeEventId?: string;
  type: string;
  payload: Record<string, unknown>;
  headers?: Record<string, unknown>;
  signature?: string;
}
