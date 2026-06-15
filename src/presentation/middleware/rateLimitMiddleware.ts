import { Request, Response, NextFunction } from 'express';
import rateLimit from 'express-rate-limit';
import config from '../../config';
import { RateLimitError } from '../../shared/errors/AppError';

export const rateLimitMiddleware = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.maxRequests,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req: Request, _res: Response, next: NextFunction) => {
    next(new RateLimitError(60));
  },
});

export const strictRateLimit = rateLimit({
  windowMs: 60000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req: Request, _res: Response, next: NextFunction) => {
    next(new RateLimitError(60));
  },
});
