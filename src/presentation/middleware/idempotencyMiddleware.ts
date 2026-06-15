import { Request, Response, NextFunction } from 'express';
import { IIdempotencyService } from '../../domain/services/CacheServiceInterface';
import { IdempotencyError } from '../../shared/errors/AppError';
import { RequestWithUser } from '../../shared/types';

export const idempotencyMiddleware = (idempotencyService: IIdempotencyService) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
      next();
      return;
    }

    const idempotencyKey = req.headers['idempotency-key'] as string;
    if (!idempotencyKey) {
      next();
      return;
    }

    (req as RequestWithUser).idempotencyKey = idempotencyKey;

    try {
      const existing = await idempotencyService.getRecord(idempotencyKey);
      if (existing) {
        res.status(existing.statusCode).json(JSON.parse(existing.body));
        return;
      }

      const locked = await idempotencyService.lock(idempotencyKey);
      if (!locked) {
        throw new IdempotencyError('Request is being processed');
      }

      const originalJson = res.json.bind(res);
      res.json = function (body: unknown) {
        idempotencyService.setRecord(idempotencyKey, res.statusCode, JSON.stringify(body)).catch(console.error);
        idempotencyService.unlock(idempotencyKey).catch(console.error);
        return originalJson(body);
      };

      next();
    } catch (error) {
      next(error);
    }
  };
};
