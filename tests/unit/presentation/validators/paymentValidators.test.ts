import { createPaymentSchema, refundPaymentSchema } from '../../../../src/presentation/validators/paymentValidators';

describe('Payment Validators', () => {
  describe('createPaymentSchema', () => {
    it('should validate correct payment input', () => {
      const result = createPaymentSchema.parse({
        amount: 99.99,
        currency: 'USD',
        description: 'Test payment',
      });
      expect(result.amount).toBe(99.99);
      expect(result.currency).toBe('USD');
    });

    it('should default currency to USD', () => {
      const result = createPaymentSchema.parse({ amount: 50 });
      expect(result.currency).toBe('USD');
    });

    it('should reject negative amount', () => {
      expect(() => {
        createPaymentSchema.parse({ amount: -10 });
      }).toThrow();
    });

    it('should reject invalid currency', () => {
      expect(() => {
        createPaymentSchema.parse({ amount: 10, currency: 'INVALID' });
      }).toThrow();
    });
  });

  describe('refundPaymentSchema', () => {
    it('should validate correct refund input', () => {
      const result = refundPaymentSchema.parse({
        amount: 50,
        reason: 'Customer request',
      });
      expect(result.amount).toBe(50);
      expect(result.reason).toBe('Customer request');
    });

    it('should allow empty object', () => {
      const result = refundPaymentSchema.parse({});
      expect(result.amount).toBeUndefined();
    });
  });
});
