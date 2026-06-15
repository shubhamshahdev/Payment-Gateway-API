import { RefundStatus, Currency } from '../../shared/types';

export interface RefundEntity {
  id: string;
  amount: number;
  currency: Currency;
  status: RefundStatus;
  reason: string | null;
  stripeRefundId: string | null;
  paymentId: string;
  metadata: Record<string, unknown> | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateRefundInput {
  amount: number;
  currency: Currency;
  reason?: string;
  paymentId: string;
  metadata?: Record<string, unknown>;
}

export interface RefundResponse {
  id: string;
  amount: number;
  currency: string;
  status: string;
  paymentId: string;
  created: Date;
}
