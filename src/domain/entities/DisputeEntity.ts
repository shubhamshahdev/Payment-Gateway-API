import { DisputeStatus, Currency } from '../../shared/types';

export interface DisputeEntity {
  id: string;
  amount: number;
  currency: Currency;
  status: DisputeStatus;
  reason: string | null;
  stripeDisputeId: string | null;
  paymentId: string;
  merchantId: string;
  evidenceUrl: string | null;
  evidenceSubmittedAt: Date | null;
  resolvedAt: Date | null;
  resolvedBy: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateDisputeInput {
  amount: number;
  currency: Currency;
  reason?: string;
  stripeDisputeId?: string;
  paymentId: string;
  merchantId: string;
  metadata?: Record<string, unknown>;
}

export interface SubmitEvidenceInput {
  evidenceUrl: string;
}
