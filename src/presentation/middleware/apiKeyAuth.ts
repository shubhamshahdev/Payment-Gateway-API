import { Request, Response, NextFunction } from 'express';
import { IApiKeyRepository } from '../../domain/repositories/IApiKeyRepository';
import { compareSecret } from '../../shared/utils';
import { AuthenticationError } from '../../shared/errors/AppError';
import { RequestWithUser } from '../../shared/types';

export const apiKeyAuth = (apiKeyRepository: IApiKeyRepository) => {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    try {
      const apiKey = req.headers['x-api-key'] as string;
      if (!apiKey) {
        throw new AuthenticationError('API key is required');
      }

      const keyPrefix = apiKey.substring(0, 18);
      const storedKey = await apiKeyRepository.findByKeyPrefix(keyPrefix);
      if (!storedKey || !storedKey.isActive) {
        throw new AuthenticationError('Invalid or inactive API key');
      }

      if (storedKey.expiresAt && storedKey.expiresAt < new Date()) {
        throw new AuthenticationError('API key has expired');
      }

      const valid = await compareSecret(apiKey, storedKey.keyHash);
      if (!valid) {
        throw new AuthenticationError('Invalid API key');
      }

      apiKeyRepository.update(storedKey.id, { lastUsedAt: new Date() } as any);

      (req as RequestWithUser).user = {
        userId: storedKey.userId || storedKey.id,
        email: '',
        role: 'MERCHANT' as any,
        merchantId: storedKey.merchantId,
      };

      next();
    } catch (error) {
      next(error);
    }
  };
};
