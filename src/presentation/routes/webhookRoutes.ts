import { Router } from 'express';
import { WebhookController } from '../controllers/WebhookController';
import { authenticate } from '../middleware/authMiddleware';

export const createWebhookRoutes = (webhookController: WebhookController): Router => {
  const router = Router();

  router.post('/stripe', webhookController.handleStripeWebhook);
  router.get('/events', authenticate, webhookController.listWebhookEvents);

  return router;
};
