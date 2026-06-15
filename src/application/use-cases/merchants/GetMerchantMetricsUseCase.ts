import { IPaymentRepository } from '../../../domain/repositories/IPaymentRepository';
import { IMerchantRepository } from '../../../domain/repositories/IMerchantRepository';
import { NotFoundError } from '../../../shared/errors/AppError';

export class GetMerchantMetricsUseCase {
  constructor(
    private merchantRepository: IMerchantRepository,
    private paymentRepository: IPaymentRepository
  ) {}

  async execute(merchantId: string): Promise<{
    totalPayments: number;
    totalAmount: number;
    successfulPayments: number;
    failedPayments: number;
    totalRefunds: number;
    refundAmount: number;
    successRate: number;
    averageTransactionValue: number;
  }> {
    const merchant = await this.merchantRepository.findById(merchantId);
    if (!merchant) {
      throw new NotFoundError('Merchant not found');
    }

    return this.paymentRepository.getMerchantMetrics(merchantId);
  }
}
