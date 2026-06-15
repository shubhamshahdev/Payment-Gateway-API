import { IPaymentRepository } from '../../../domain/repositories/IPaymentRepository';
import { IStripeService } from '../../../domain/services/StripeServiceInterface';
import { IAuditLogRepository } from '../../../domain/repositories/IAuditLogRepository';
import { NotFoundError, PaymentError } from '../../../shared/errors/AppError';

export interface CapturePaymentRequest {
  paymentId: string;
  merchantId: string;
  userId?: string;
  ipAddress?: string;
}

export class CapturePaymentUseCase {
  constructor(
    private paymentRepository: IPaymentRepository,
    private stripeService: IStripeService,
    private auditLogRepository: IAuditLogRepository
  ) {}

  async execute(request: CapturePaymentRequest): Promise<{ id: string; status: string }> {
    const payment = await this.paymentRepository.findById(request.paymentId);
    if (!payment) {
      throw new NotFoundError('Payment not found');
    }

    if (payment.merchantId !== request.merchantId) {
      throw new PaymentError('Payment does not belong to this merchant');
    }

    if (!payment.stripePaymentIntentId) {
      throw new PaymentError('Payment has no associated Stripe payment intent');
    }

    if (payment.status !== 'PENDING') {
      throw new PaymentError('Payment is not in a capturable state');
    }

    const captured = await this.stripeService.capturePaymentIntent(payment.stripePaymentIntentId);

    await this.paymentRepository.update(payment.id, {
      status: 'SUCCEEDED' as any,
    } as any);

    await this.auditLogRepository.create({
      action: 'PAYMENT_CAPTURED',
      entityType: 'Payment',
      entityId: payment.id,
      userId: request.userId,
      merchantId: request.merchantId,
      ipAddress: request.ipAddress,
      details: { stripeIntentId: payment.stripePaymentIntentId },
    });

    return {
      id: payment.id,
      status: 'SUCCEEDED',
    };
  }
}
