import { z } from 'zod';

const currencyEnum = z.enum(['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'JPY', 'INR', 'BRL', 'CHF', 'SGD']);
const paymentMethodEnum = z.enum(['CARD', 'IDEAL', 'SOFORT', 'BANCONTACT', 'GIROPAY', 'EPS', 'P24', 'BACS', 'BECS', 'SEPA']);

export const createPaymentSchema = z.object({
  amount: z.number().positive('Amount must be positive').max(999999999, 'Amount too large'),
  currency: currencyEnum.default('USD'),
  description: z.string().max(500).optional(),
  metadata: z.record(z.unknown()).optional(),
  customerId: z.string().max(255).optional(),
  customerEmail: z.string().email().optional(),
  customerName: z.string().max(255).optional(),
  paymentMethod: paymentMethodEnum.optional(),
  idempotencyKey: z.string().uuid().optional(),
});

export const refundPaymentSchema = z.object({
  amount: z.number().positive('Amount must be positive').max(999999999).optional(),
  reason: z.string().max(500).optional(),
});

export const capturePaymentSchema = z.object({
  paymentId: z.string().uuid('Invalid payment ID'),
});
