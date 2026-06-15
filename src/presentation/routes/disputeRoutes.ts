import { Router } from 'express';
import { DisputeController } from '../controllers/DisputeController';
import { authenticate, authorize } from '../middleware/authMiddleware';
import { validateRequest } from '../middleware/validateRequest';
import { resolveDisputeSchema } from '../validators/disputeValidators';
import { UserRole } from '../../shared/types';

export const createDisputeRoutes = (disputeController: DisputeController): Router => {
  const router = Router();

  router.use(authenticate);

  router.get('/', disputeController.listDisputes);
  router.get('/:disputeId', disputeController.getDispute);
  router.post('/:disputeId/evidence', disputeController.submitEvidence);
  router.post('/:disputeId/resolve',
    authorize(UserRole.ADMIN, UserRole.SUPPORT),
    validateRequest(resolveDisputeSchema),
    disputeController.resolveDispute
  );

  return router;
};
