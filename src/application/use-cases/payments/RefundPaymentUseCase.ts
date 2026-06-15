import { IPaymentRepository } from '../../../domain/repositories/IPaymentRepository';
import { IRefundRepository } from '../../../domain/repositories/IRefundRepository';
import { IStripeService } from '../../../domain/services/StripeServiceInterface';
import { IAuditLogRepository } from '../../../domain/repositories/IAuditLogRepository';
import { NotFoundError, PaymentError } from '../../../shared/errors/AppError';

export interface RefundPaymentRequest {
  paymentId: string;
  amount?: number;
  reason?: string;
  merchantId: string;
  userId?: string;
  ipAddress?: string;
}

export class RefundPaymentUseCase {
  constructor(
    private paymentRepository: IPaymentRepository,
    private refundRepository: IRefundRepository,
    private stripeService: IStripeService,
    private auditLogRepository: IAuditLogRepository
  ) {}

  async execute(request: RefundPaymentRequest): Promise<{ id: string; status: string; amount: number }> {
    const payment = await this.paymentRepository.findById(request.paymentId);
    if (!payment) {
      throw new NotFoundError('Payment not found');
    }

    if (payment.merchantId !== request.merchantId) {
      throw new PaymentError('Payment does not belong to this merchant');
    }

    if (payment.status !== 'SUCCEEDED' && payment.status !== 'PARTIALLY_REFUNDED') {
      throw new PaymentError('Payment cannot be refunded in its current state');
    }

    const refundAmount = request.amount || payment.amount;
    const remainingAmount = payment.amount - payment.refundedAmount;
    if (refundAmount > remainingAmount) {
      throw new PaymentError('Refund amount exceeds remaining balance');
    }

    if (!payment.stripePaymentIntentId) {
      throw new PaymentError('Payment has no associated Stripe payment intent');
    }

    const stripeRefund = await this.stripeService.createRefund(payment.stripePaymentIntentId, refundAmount);

    const refund = await this.refundRepository.create({
      amount: refundAmount,
      currency: payment.currency as any,
      reason: request.reason,
      paymentId: payment.id,
      metadata: { stripeRefundId: stripeRefund.id },
    });

    const newRefundedAmount = payment.refundedAmount + refundAmount;
    const newStatus = newRefundedAmount >= payment.amount ? 'REFUNDED' : 'PARTIALLY_REFUNDED';

    await this.paymentRepository.update(payment.id, {
      refundedAmount: newRefundedAmount,
      status: newStatus as any,
    } as any);

    await this.refundRepository.update(refund.id, {
      stripeRefundId: stripeRefund.id,
      status: stripeRefund.status.toUpperCase() as any,
    } as any);

    await this.auditLogRepository.create({
      action: 'REFUND_CREATED',
      entityType: 'Refund',
      entityId: refund.id,
      userId: request.userId,
      merchantId: request.merchantId,
      ipAddress: request.ipAddress,
      details: { paymentId: payment.id, amount: refundAmount, stripeRefundId: stripeRefund.id },
    });

    return { id: refund.id, status: stripeRefund.status, amount: refundAmount };
  }
}
