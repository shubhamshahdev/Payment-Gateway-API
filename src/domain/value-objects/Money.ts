import { Currency } from '../../shared/types';

export class Money {
  constructor(
    public readonly amount: number,
    public readonly currency: Currency
  ) {
    if (amount < 0) throw new Error('Amount cannot be negative');
  }

  public add(other: Money): Money {
    if (other.currency !== this.currency) {
      throw new Error('Cannot add different currencies');
    }
    return new Money(this.amount + other.amount, this.currency);
  }

  public subtract(other: Money): Money {
    if (other.currency !== this.currency) {
      throw new Error('Cannot subtract different currencies');
    }
    return new Money(this.amount - other.amount, this.currency);
  }

  public multiply(factor: number): Money {
    return new Money(this.amount * factor, this.currency);
  }

  public toCents(): number {
    return Math.round(this.amount * 100);
  }

  public static fromCents(cents: number, currency: Currency): Money {
    return new Money(cents / 100, currency);
  }

  public equals(other: Money): boolean {
    return this.amount === other.amount && this.currency === other.currency;
  }

  public toString(): string {
    return `${this.amount.toFixed(2)} ${this.currency}`;
  }
}

export { Currency } from '../../shared/types';
