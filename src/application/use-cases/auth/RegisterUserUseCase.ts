import { IUserRepository } from '../../../domain/repositories/IUserRepository';
import { IMerchantRepository } from '../../../domain/repositories/IMerchantRepository';
import { AuthenticationError, ConflictError } from '../../../shared/errors/AppError';
import { generateId } from '../../../shared/utils';

export interface RegisterUserRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  companyName?: string;
  country?: string;
  businessEmail?: string;
}

export interface RegisterUserResponse {
  userId: string;
  email: string;
  firstName: string;
  lastName: string;
  merchantId?: string;
}

export class RegisterUserUseCase {
  constructor(
    private userRepository: IUserRepository,
    private merchantRepository: IMerchantRepository
  ) {}

  async execute(request: RegisterUserRequest): Promise<RegisterUserResponse> {
    const existingUser = await this.userRepository.findByEmail(request.email);
    if (existingUser) {
      throw new ConflictError('User with this email already exists');
    }

    let merchantId: string | undefined;

    if (request.companyName) {
      const merchant = await this.merchantRepository.create({
        companyName: request.companyName,
        businessEmail: request.businessEmail || request.email,
        country: request.country || 'US',
      });
      merchantId = merchant.id;
    }

    const user = await this.userRepository.create({
      email: request.email,
      password: request.password,
      firstName: request.firstName,
      lastName: request.lastName,
      merchantId,
    });

    return {
      userId: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      merchantId,
    };
  }
}
