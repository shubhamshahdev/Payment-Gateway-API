export interface CreatePaymentIntentInput {
  amount: number;
  currency: string;
  customerId?: string;
  paymentMethodId?: string;
  metadata?: Record<string, string>;
  description?: string;
  idempotencyKey?: string;
}

export interface PaymentIntentResult {
  id: string;
  clientSecret: string;
  amount: number;
  currency: string;
  status: string;
  customerId?: string;
}

export interface CreateCheckoutSessionInput {
  amount: number;
  currency: string;
  successUrl: string;
  cancelUrl: string;
  customerId?: string;
  metadata?: Record<string, string>;
  description?: string;
}

export interface CheckoutSessionResult {
  id: string;
  url: string;
  paymentIntentId?: string;
}

export interface CreateCustomerInput {
  email: string;
  name: string;
  description?: string;
  metadata?: Record<string, string>;
}

export interface CustomerResult {
  id: string;
  email: string;
  name: string;
}

export interface StripeWebhookEvent {
  type: string;
  data: Record<string, unknown>;
  id: string;
  account?: string;
}

export interface IStripeService {
  createPaymentIntent(input: CreatePaymentIntentInput): Promise<PaymentIntentResult>;
  capturePaymentIntent(paymentIntentId: string): Promise<PaymentIntentResult>;
  cancelPaymentIntent(paymentIntentId: string): Promise<PaymentIntentResult>;
  createRefund(paymentIntentId: string, amount?: number): Promise<{ id: string; status: string }>;
  createCheckoutSession(input: CreateCheckoutSessionInput): Promise<CheckoutSessionResult>;
  createCustomer(input: CreateCustomerInput): Promise<CustomerResult>;
  constructWebhookEvent(payload: string, signature: string, secret: string): StripeWebhookEvent;
  retrievePaymentIntent(paymentIntentId: string): Promise<PaymentIntentResult>;
}
