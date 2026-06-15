import { Router } from 'express';
import { PaymentController } from '../controllers/PaymentController';
import { authenticate } from '../middleware/authMiddleware';
import { validateRequest } from '../middleware/validateRequest';
import { idempotencyMiddleware } from '../middleware/idempotencyMiddleware';
import { createPaymentSchema, refundPaymentSchema } from '../validators/paymentValidators';
import { IIdempotencyService } from '../../domain/services/CacheServiceInterface';

export const createPaymentRoutes = (
  paymentController: PaymentController,
  idempotencyService: IIdempotencyService
): Router => {
  const router = Router();

  router.use(authenticate);

  router.post('/intents',
    idempotencyMiddleware(idempotencyService),
    validateRequest(createPaymentSchema),
    paymentController.createPaymentIntent
  );

  router.post('/:paymentId/capture', paymentController.capturePayment);
  router.post('/:paymentId/cancel', paymentController.cancelPayment);
  router.post('/:paymentId/refund', validateRequest(refundPaymentSchema), paymentController.refundPayment);
  router.get('/:paymentId', paymentController.getPayment);
  router.get('/', paymentController.listPayments);

  return router;
};
