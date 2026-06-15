import { Request, Response, NextFunction } from 'express';
import { CreateMerchantUseCase } from '../../application/use-cases/merchants/CreateMerchantUseCase';
import { GetMerchantMetricsUseCase } from '../../application/use-cases/merchants/GetMerchantMetricsUseCase';
import { GenerateApiKeyUseCase } from '../../application/use-cases/merchants/GenerateApiKeyUseCase';
import { IMerchantRepository } from '../../domain/repositories/IMerchantRepository';
import { IApiKeyRepository } from '../../domain/repositories/IApiKeyRepository';
import { ApiResponse, RequestWithUser } from '../../shared/types';

export class MerchantController {
  constructor(
    private createMerchantUseCase: CreateMerchantUseCase,
    private getMerchantMetricsUseCase: GetMerchantMetricsUseCase,
    private generateApiKeyUseCase: GenerateApiKeyUseCase,
    private merchantRepository: IMerchantRepository,
    private apiKeyRepository: IApiKeyRepository
  ) {}

  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await this.createMerchantUseCase.execute(req.body);
      const response: ApiResponse = { success: true, data: result };
      res.status(201).json(response);
    } catch (error) {
      next(error);
    }
  };

  getProfile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = (req as RequestWithUser).user!;
      const merchant = await this.merchantRepository.findById(user.merchantId || '');
      if (!merchant) {
        res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Merchant not found' } });
        return;
      }
      const response: ApiResponse = { success: true, data: merchant };
      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  updateProfile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = (req as RequestWithUser).user!;
      const merchant = await this.merchantRepository.update(user.merchantId || '', req.body);
      const response: ApiResponse = { success: true, data: merchant };
      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  getMetrics = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = (req as RequestWithUser).user!;
      const metrics = await this.getMerchantMetricsUseCase.execute(user.merchantId || '');
      const response: ApiResponse = { success: true, data: metrics };
      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  generateApiKey = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = (req as RequestWithUser).user!;
      const result = await this.generateApiKeyUseCase.execute({
        name: req.body.name,
        merchantId: user.merchantId || '',
        userId: user.userId,
        ipAddress: req.ip,
      });
      const response: ApiResponse = { success: true, data: result };
      res.status(201).json(response);
    } catch (error) {
      next(error);
    }
  };

  listApiKeys = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = (req as RequestWithUser).user!;
      const keys = await this.apiKeyRepository.findByMerchantId(user.merchantId || '');
      const sanitizedKeys = keys.map((k) => ({
        id: k.id,
        name: k.name,
        keyPrefix: k.keyPrefix,
        isActive: k.isActive,
        lastUsedAt: k.lastUsedAt,
        expiresAt: k.expiresAt,
        createdAt: k.createdAt,
      }));
      const response: ApiResponse = { success: true, data: sanitizedKeys };
      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  revokeApiKey = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = (req as RequestWithUser).user!;
      const key = await this.apiKeyRepository.findById(req.params.keyId);
      if (!key || key.merchantId !== user.merchantId) {
        res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'API key not found' } });
        return;
      }
      await this.apiKeyRepository.update(key.id, { isActive: false } as any);
      const response: ApiResponse = { success: true };
      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };
}
