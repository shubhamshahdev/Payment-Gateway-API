import { Router } from 'express';
import { AuthController } from '../controllers/AuthController';
import { validateRequest } from '../middleware/validateRequest';
import { authenticate } from '../middleware/authMiddleware';
import { registerSchema, loginSchema, refreshTokenSchema } from '../validators/authValidators';
import { strictRateLimit } from '../middleware/rateLimitMiddleware';

export const createAuthRoutes = (authController: AuthController): Router => {
  const router = Router();

  router.post('/register', strictRateLimit, validateRequest(registerSchema), authController.register);
  router.post('/login', strictRateLimit, validateRequest(loginSchema), authController.login);
  router.post('/refresh', validateRequest(refreshTokenSchema), authController.refreshToken);
  router.post('/logout', authenticate, authController.logout);

  return router;
};
