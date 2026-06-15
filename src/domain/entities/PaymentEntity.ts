import { PaymentStatus, Currency, PaymentMethod } from '../../shared/types';

export interface PaymentEntity {
  id: string;
  amount: number;
  currency: Currency;
  status: PaymentStatus;
  description: string | null;
  metadata: Record<string, unknown> | null;
  merchantId: string;
  stripePaymentIntentId: string | null;
  stripeCheckoutSessionId: string | null;
  customerId: string | null;
  customerEmail: string | null;
  customerName: string | null;
  paymentMethod: PaymentMethod | null;
  paymentMethodId: string | null;
  idempotencyKey: string | null;
  refundedAmount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreatePaymentInput {
  amount: number;
  currency: Currency;
  description?: string;
  metadata?: Record<string, unknown>;
  merchantId: string;
  customerId?: string;
  customerEmail?: string;
  customerName?: string;
  paymentMethod?: PaymentMethod;
  idempotencyKey?: string;
}

export interface PaymentIntentResponse {
  id: string;
  clientSecret: string;
  amount: number;
  currency: Currency;
  status: PaymentStatus;
}
