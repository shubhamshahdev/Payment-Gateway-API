import { Router } from 'express';
import { HealthController } from '../controllers/HealthController';

export const createHealthRoutes = (healthController: HealthController): Router => {
  const router = Router();

  router.get('/health', healthController.check);
  router.get('/ready', healthController.readiness);
  router.get('/metrics', healthController.metrics);

  return router;
};
