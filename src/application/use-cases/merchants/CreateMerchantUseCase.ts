import { IMerchantRepository } from '../../../domain/repositories/IMerchantRepository';
import { IUserRepository } from '../../../domain/repositories/IUserRepository';
import { ConflictError } from '../../../shared/errors/AppError';
import { Currency } from '../../../shared/types';

export interface CreateMerchantRequest {
  companyName: string;
  businessEmail: string;
  businessPhone?: string;
  websiteUrl?: string;
  description?: string;
  country: string;
  currency?: Currency;
  adminEmail?: string;
  adminPassword?: string;
  adminFirstName?: string;
  adminLastName?: string;
}

export class CreateMerchantUseCase {
  constructor(
    private merchantRepository: IMerchantRepository,
    private userRepository: IUserRepository
  ) {}

  async execute(request: CreateMerchantRequest): Promise<{ id: string; companyName: string; status: string }> {
    const existing = await this.merchantRepository.findByBusinessEmail(request.businessEmail);
    if (existing) {
      throw new ConflictError('Merchant with this business email already exists');
    }

    const merchant = await this.merchantRepository.create({
      companyName: request.companyName,
      businessEmail: request.businessEmail,
      businessPhone: request.businessPhone,
      websiteUrl: request.websiteUrl,
      description: request.description,
      country: request.country,
      currency: request.currency || Currency.USD,
    });

    if (request.adminEmail && request.adminPassword) {
      await this.userRepository.create({
        email: request.adminEmail,
        password: request.adminPassword,
        firstName: request.adminFirstName || 'Admin',
        lastName: request.adminLastName || 'User',
        role: 'MERCHANT' as any,
        merchantId: merchant.id,
      });
    }

    return {
      id: merchant.id,
      companyName: merchant.companyName,
      status: merchant.status,
    };
  }
}
