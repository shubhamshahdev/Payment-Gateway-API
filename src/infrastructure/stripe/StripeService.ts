import Stripe from 'stripe';
import config from '../../config';
import { IStripeService, CreatePaymentIntentInput, PaymentIntentResult, CreateCheckoutSessionInput, CheckoutSessionResult, CreateCustomerInput, CustomerResult, StripeWebhookEvent } from '../../domain/services/StripeServiceInterface';

export class StripeService implements IStripeService {
  private stripe: Stripe;

  constructor() {
    this.stripe = new Stripe(config.stripe.secretKey, {
      apiVersion: '2024-06-20',
      typescript: true,
    });
  }

  async createPaymentIntent(input: CreatePaymentIntentInput): Promise<PaymentIntentResult> {
    const paymentIntent = await this.stripe.paymentIntents.create({
      amount: Math.round(input.amount * 100),
      currency: input.currency.toLowerCase(),
      customer: input.customerId,
      payment_method: input.paymentMethodId,
      metadata: input.metadata || {},
      description: input.description,
    }, {
      idempotencyKey: input.idempotencyKey,
    });

    return {
      id: paymentIntent.id,
      clientSecret: paymentIntent.client_secret || '',
      amount: paymentIntent.amount,
      currency: paymentIntent.currency,
      status: paymentIntent.status,
      customerId: paymentIntent.customer as string | undefined,
    };
  }

  async capturePaymentIntent(paymentIntentId: string): Promise<PaymentIntentResult> {
    const paymentIntent = await this.stripe.paymentIntents.capture(paymentIntentId);

    return {
      id: paymentIntent.id,
      clientSecret: paymentIntent.client_secret || '',
      amount: paymentIntent.amount,
      currency: paymentIntent.currency,
      status: paymentIntent.status,
      customerId: paymentIntent.customer as string | undefined,
    };
  }

  async cancelPaymentIntent(paymentIntentId: string): Promise<PaymentIntentResult> {
    const paymentIntent = await this.stripe.paymentIntents.cancel(paymentIntentId);

    return {
      id: paymentIntent.id,
      clientSecret: paymentIntent.client_secret || '',
      amount: paymentIntent.amount,
      currency: paymentIntent.currency,
      status: paymentIntent.status,
    };
  }

  async createRefund(paymentIntentId: string, amount?: number): Promise<{ id: string; status: string }> {
    const refund = await this.stripe.refunds.create({
      payment_intent: paymentIntentId,
      amount: amount ? Math.round(amount * 100) : undefined,
    });

    return {
      id: refund.id,
      status: refund.status || 'failed',
    };
  }

  async createCheckoutSession(input: CreateCheckoutSessionInput): Promise<CheckoutSessionResult> {
    const session = await this.stripe.checkout.sessions.create({
      mode: 'payment',
      line_items: [
        {
          price_data: {
            currency: input.currency.toLowerCase(),
            product_data: {
              name: input.description || 'Payment',
            },
            unit_amount: Math.round(input.amount * 100),
          },
          quantity: 1,
        },
      ],
      success_url: input.successUrl,
      cancel_url: input.cancelUrl,
      customer: input.customerId,
      metadata: input.metadata || {},
    });

    return {
      id: session.id,
      url: session.url || '',
      paymentIntentId: session.payment_intent as string | undefined,
    };
  }

  async createCustomer(input: CreateCustomerInput): Promise<CustomerResult> {
    const customer = await this.stripe.customers.create({
      email: input.email,
      name: input.name,
      description: input.description,
      metadata: input.metadata || {},
    });

    return {
      id: customer.id,
      email: customer.email || input.email,
      name: customer.name || input.name,
    };
  }

  constructWebhookEvent(payload: string, signature: string, secret: string): StripeWebhookEvent {
    const event = this.stripe.webhooks.constructEvent(payload, signature, secret);
    return {
      type: event.type,
      data: event.data.object as Record<string, unknown>,
      id: event.id,
      account: event.account,
    };
  }

  async retrievePaymentIntent(paymentIntentId: string): Promise<PaymentIntentResult> {
    const paymentIntent = await this.stripe.paymentIntents.retrieve(paymentIntentId);

    return {
      id: paymentIntent.id,
      clientSecret: paymentIntent.client_secret || '',
      amount: paymentIntent.amount,
      currency: paymentIntent.currency,
      status: paymentIntent.status,
      customerId: paymentIntent.customer as string | undefined,
    };
  }
}
