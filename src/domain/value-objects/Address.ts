export interface AddressInput {
  line1: string;
  line2?: string;
  city: string;
  state?: string;
  postalCode: string;
  country: string;
}

export class Address {
  public readonly line1: string;
  public readonly line2: string | undefined;
  public readonly city: string;
  public readonly state: string | undefined;
  public readonly postalCode: string;
  public readonly country: string;

  constructor(input: AddressInput) {
    if (!input.line1) throw new Error('Line1 is required');
    if (!input.city) throw new Error('City is required');
    if (!input.postalCode) throw new Error('Postal code is required');
    if (!input.country) throw new Error('Country is required');

    this.line1 = input.line1;
    this.line2 = input.line2;
    this.city = input.city;
    this.state = input.state;
    this.postalCode = input.postalCode;
    this.country = input.country;
  }

  public toString(): string {
    const parts = [this.line1];
    if (this.line2) parts.push(this.line2);
    parts.push(this.city);
    if (this.state) parts.push(this.state);
    parts.push(this.postalCode);
    parts.push(this.country);
    return parts.join(', ');
  }
}
