import { IStripeService } from '../../../domain/services/StripeServiceInterface';
import { IWebhookEventRepository } from '../../../domain/repositories/IWebhookEventRepository';
import { IPaymentRepository } from '../../../domain/repositories/IPaymentRepository';
import { IMerchantRepository } from '../../../domain/repositories/IMerchantRepository';
import { IDisputeRepository } from '../../../domain/repositories/IDisputeRepository';
import { IAuditLogRepository } from '../../../domain/repositories/IAuditLogRepository';
import config from '../../../config';

export class ProcessStripeWebhookUseCase {
  constructor(
    private stripeService: IStripeService,
    private webhookEventRepository: IWebhookEventRepository,
    private paymentRepository: IPaymentRepository,
    private merchantRepository: IMerchantRepository,
    private disputeRepository: IDisputeRepository,
    private auditLogRepository: IAuditLogRepository
  ) {}

  async execute(payload: string, signature: string): Promise<{ received: boolean }> {
    const event = this.stripeService.constructWebhookEvent(payload, signature, config.stripe.webhookSecret);

    const merchantId = event.account || 'system';
    
    const webhookEvent = await this.webhookEventRepository.create({
      merchantId,
      stripeEventId: event.id,
      type: event.type,
      payload: event.data as Record<string, unknown>,
      signature,
    });

    try {
      switch (event.type) {
        case 'payment_intent.succeeded':
          await this.handlePaymentIntentSucceeded(event.data);
          break;
        case 'payment_intent.payment_failed':
          await this.handlePaymentIntentFailed(event.data);
          break;
        case 'charge.refunded':
          await this.handleChargeRefunded(event.data);
          break;
        case 'charge.dispute.created':
          await this.handleDisputeCreated(event.data, merchantId);
          break;
        case 'charge.dispute.updated':
          await this.handleDisputeUpdated(event.data);
          break;
        case 'charge.dispute.closed':
          await this.handleDisputeClosed(event.data);
          break;
      }

      await this.webhookEventRepository.update(webhookEvent.id, {
        status: 'DELIVERED' as any,
        processedAt: new Date(),
      } as any);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      await this.webhookEventRepository.update(webhookEvent.id, {
        status: 'FAILED' as any,
        lastError: errorMessage,
        retryCount: { increment: 1 } as any,
      } as any);
    }

    return { received: true };
  }

  private async handlePaymentIntentSucceeded(data: Record<string, unknown>): Promise<void> {
    const stripePaymentIntentId = data.id as string;
    const payment = await this.paymentRepository.findByStripePaymentIntentId(stripePaymentIntentId);
    if (payment && payment.status === 'PENDING') {
      await this.paymentRepository.update(payment.id, {
        status: 'SUCCEEDED' as any,
      } as any);
    }
  }

  private async handlePaymentIntentFailed(data: Record<string, unknown>): Promise<void> {
    const stripePaymentIntentId = data.id as string;
    const payment = await this.paymentRepository.findByStripePaymentIntentId(stripePaymentIntentId);
    if (payment) {
      await this.paymentRepository.update(payment.id, {
        status: 'FAILED' as any,
      } as any);
    }
  }

  private async handleChargeRefunded(data: Record<string, unknown>): Promise<void> {
    const paymentIntentId = (data as any).payment_intent as string;
    if (!paymentIntentId) return;
    const payment = await this.paymentRepository.findByStripePaymentIntentId(paymentIntentId);
    if (payment) {
      const refundedAmount = (data as any).amount_refunded || payment.amount;
      const newStatus = refundedAmount >= payment.amount ? 'REFUNDED' : 'PARTIALLY_REFUNDED';
      await this.paymentRepository.update(payment.id, {
        refundedAmount: refundedAmount,
        status: newStatus as any,
      } as any);
    }
  }

  private async handleDisputeCreated(data: Record<string, unknown>, merchantId: string): Promise<void> {
    const chargeData = (data as any).charge ? (data as any) : data;
    const paymentIntentId = chargeData.payment_intent as string;
    if (!paymentIntentId) return;
    
    const payment = await this.paymentRepository.findByStripePaymentIntentId(paymentIntentId);
    if (payment) {
      await this.paymentRepository.update(payment.id, {
        status: 'DISPUTED' as any,
      } as any);

      await this.disputeRepository.create({
        amount: chargeData.amount || payment.amount,
        currency: payment.currency,
        reason: chargeData.reason || chargeData.reason,
        stripeDisputeId: chargeData.id || chargeData.dispute,
        paymentId: payment.id,
        merchantId,
      });

      await this.auditLogRepository.create({
        action: 'DISPUTE_CREATED',
        entityType: 'Dispute',
        entityId: chargeData.id as string,
        merchantId,
        details: { paymentId: payment.id, amount: chargeData.amount },
      });
    }
  }

  private async handleDisputeUpdated(data: Record<string, unknown>): Promise<void> {
    const disputeId = data.id as string;
    const status = (data as any).status as string;
    if (disputeId && status) {
      const disputes = await this.disputeRepository.findByPaymentId('');
      const dispute = await this.disputeRepository.findById(disputeId);
      if (dispute) {
        await this.disputeRepository.update(dispute.id, {
          status: status.toUpperCase() as any,
        } as any);
      }
    }
  }

  private async handleDisputeClosed(data: Record<string, unknown>): Promise<void> {
    const disputeId = data.id as string;
    if (disputeId) {
      const dispute = await this.disputeRepository.findById(disputeId);
      if (dispute) {
        await this.disputeRepository.update(dispute.id, {
          status: 'CLOSED' as any,
          resolvedAt: new Date(),
        } as any);
      }
    }
  }
}
