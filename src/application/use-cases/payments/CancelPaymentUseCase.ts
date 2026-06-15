import { IPaymentRepository } from '../../../domain/repositories/IPaymentRepository';
import { IStripeService } from '../../../domain/services/StripeServiceInterface';
import { IAuditLogRepository } from '../../../domain/repositories/IAuditLogRepository';
import { NotFoundError, PaymentError } from '../../../shared/errors/AppError';

export interface CancelPaymentRequest {
  paymentId: string;
  merchantId: string;
  userId?: string;
  ipAddress?: string;
}

export class CancelPaymentUseCase {
  constructor(
    private paymentRepository: IPaymentRepository,
    private stripeService: IStripeService,
    private auditLogRepository: IAuditLogRepository
  ) {}

  async execute(request: CancelPaymentRequest): Promise<{ id: string; status: string }> {
    const payment = await this.paymentRepository.findById(request.paymentId);
    if (!payment) {
      throw new NotFoundError('Payment not found');
    }

    if (payment.merchantId !== request.merchantId) {
      throw new PaymentError('Payment does not belong to this merchant');
    }

    if (!['PENDING', 'PROCESSING'].includes(payment.status)) {
      throw new PaymentError('Payment cannot be cancelled in its current state');
    }

    if (payment.stripePaymentIntentId) {
      await this.stripeService.cancelPaymentIntent(payment.stripePaymentIntentId);
    }

    await this.paymentRepository.update(payment.id, {
      status: 'CANCELLED' as any,
    } as any);

    await this.auditLogRepository.create({
      action: 'PAYMENT_CANCELLED',
      entityType: 'Payment',
      entityId: payment.id,
      userId: request.userId,
      merchantId: request.merchantId,
      ipAddress: request.ipAddress,
    });

    return { id: payment.id, status: 'CANCELLED' };
  }
}
