import { Router } from 'express';
import { AuthController } from '../controllers/AuthController';
import { PaymentController } from '../controllers/PaymentController';
import { MerchantController } from '../controllers/MerchantController';
import { WebhookController } from '../controllers/WebhookController';
import { DisputeController } from '../controllers/DisputeController';
import { HealthController } from '../controllers/HealthController';
import { IIdempotencyService } from '../../domain/services/CacheServiceInterface';
import { createAuthRoutes } from './authRoutes';
import { createPaymentRoutes } from './paymentRoutes';
import { createMerchantRoutes } from './merchantRoutes';
import { createWebhookRoutes } from './webhookRoutes';
import { createDisputeRoutes } from './disputeRoutes';
import { createHealthRoutes } from './healthRoutes';

export const createRoutes = (
  authController: AuthController,
  paymentController: PaymentController,
  merchantController: MerchantController,
  webhookController: WebhookController,
  disputeController: DisputeController,
  healthController: HealthController,
  idempotencyService: IIdempotencyService
): Router => {
  const router = Router();

  router.use('/auth', createAuthRoutes(authController));
  router.use('/payments', createPaymentRoutes(paymentController, idempotencyService));
  router.use('/merchants', createMerchantRoutes(merchantController));
  router.use('/webhooks', createWebhookRoutes(webhookController));
  router.use('/disputes', createDisputeRoutes(disputeController));
  router.use('/', createHealthRoutes(healthController));

  return router;
};
