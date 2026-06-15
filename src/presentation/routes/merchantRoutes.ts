import { Router } from 'express';
import { MerchantController } from '../controllers/MerchantController';
import { authenticate, authorize } from '../middleware/authMiddleware';
import { validateRequest } from '../middleware/validateRequest';
import { createMerchantSchema, updateMerchantSchema, generateApiKeySchema } from '../validators/merchantValidators';
import { UserRole } from '../../shared/types';

export const createMerchantRoutes = (merchantController: MerchantController): Router => {
  const router = Router();

  router.post('/',
    validateRequest(createMerchantSchema),
    merchantController.create
  );

  router.get('/profile', authenticate, merchantController.getProfile);
  router.patch('/profile', authenticate, validateRequest(updateMerchantSchema), merchantController.updateProfile);
  router.get('/metrics', authenticate, merchantController.getMetrics);
  router.post('/api-keys', authenticate, validateRequest(generateApiKeySchema), merchantController.generateApiKey);
  router.get('/api-keys', authenticate, merchantController.listApiKeys);
  router.delete('/api-keys/:keyId', authenticate, merchantController.revokeApiKey);

  router.get('/all', authenticate, authorize(UserRole.ADMIN), async (req, res, next) => {
    try {
      const { MerchantRepository } = await import('../../infrastructure/database/repositories');
      const merchantRepository = new MerchantRepository();
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const result = await merchantRepository.findAll(page, limit);
      res.status(200).json({ success: true, data: result.data, meta: { page, limit, total: result.total, totalPages: Math.ceil(result.total / limit) } });
    } catch (error) {
      next(error);
    }
  });

  return router;
};
