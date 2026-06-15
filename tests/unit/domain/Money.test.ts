import { Money } from '../../../src/domain/value-objects/Money';
import { Currency } from '../../../src/shared/types';

describe('Money Value Object', () => {
  describe('constructor', () => {
    it('should create valid money', () => {
      const money = new Money(10.50, Currency.USD);
      expect(money.amount).toBe(10.50);
      expect(money.currency).toBe(Currency.USD);
    });

    it('should throw for negative amount', () => {
      expect(() => new Money(-5, Currency.USD)).toThrow('Amount cannot be negative');
    });
  });

  describe('add', () => {
    it('should add two money amounts', () => {
      const a = new Money(10, Currency.USD);
      const b = new Money(5, Currency.USD);
      const result = a.add(b);
      expect(result.amount).toBe(15);
      expect(result.currency).toBe(Currency.USD);
    });

    it('should throw when adding different currencies', () => {
      expect(() => {
        new Money(10, Currency.USD).add(new Money(5, Currency.EUR));
      }).toThrow('Cannot add different currencies');
    });
  });

  describe('subtract', () => {
    it('should subtract two money amounts', () => {
      const a = new Money(10, Currency.USD);
      const b = new Money(5, Currency.USD);
      const result = a.subtract(b);
      expect(result.amount).toBe(5);
    });
  });

  describe('toCents', () => {
    it('should convert to cents', () => {
      expect(new Money(10.50, Currency.USD).toCents()).toBe(1050);
    });
  });

  describe('fromCents', () => {
    it('should create from cents', () => {
      const money = Money.fromCents(1050, Currency.USD);
      expect(money.amount).toBe(10.50);
      expect(money.currency).toBe(Currency.USD);
    });
  });

  describe('equals', () => {
    it('should check equality', () => {
      expect(new Money(10, Currency.USD).equals(new Money(10, Currency.USD))).toBe(true);
      expect(new Money(10, Currency.USD).equals(new Money(5, Currency.USD))).toBe(false);
      expect(new Money(10, Currency.USD).equals(new Money(10, Currency.EUR))).toBe(false);
    });
  });

  describe('toString', () => {
    it('should format as string', () => {
      expect(new Money(10.50, Currency.USD).toString()).toBe('10.50 USD');
    });
  });
});
