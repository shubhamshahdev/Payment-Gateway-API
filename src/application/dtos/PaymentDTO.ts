export interface PaymentIntentRequestDTO {
  amount: number;
  currency: string;
  description?: string;
  metadata?: Record<string, unknown>;
  customerId?: string;
  customerEmail?: string;
  customerName?: string;
  paymentMethod?: string;
  idempotencyKey?: string;
}

export interface PaymentIntentResponseDTO {
  id: string;
  clientSecret: string;
  amount: number;
  currency: string;
  status: string;
}

export interface RefundRequestDTO {
  amount?: number;
  reason?: string;
}

export interface CapturePaymentDTO {
  paymentId: string;
}
