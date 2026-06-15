import { IApiKeyRepository } from '../../../domain/repositories/IApiKeyRepository';
import { IMerchantRepository } from '../../../domain/repositories/IMerchantRepository';
import { IAuditLogRepository } from '../../../domain/repositories/IAuditLogRepository';
import { NotFoundError } from '../../../shared/errors/AppError';
import { generateApiKey, hashSecret } from '../../../shared/utils';

export interface GenerateApiKeyRequest {
  name: string;
  merchantId: string;
  userId?: string;
  ipAddress?: string;
}

export class GenerateApiKeyUseCase {
  constructor(
    private apiKeyRepository: IApiKeyRepository,
    private merchantRepository: IMerchantRepository,
    private auditLogRepository: IAuditLogRepository
  ) {}

  async execute(request: GenerateApiKeyRequest): Promise<{ id: string; name: string; key: string; keyPrefix: string }> {
    const merchant = await this.merchantRepository.findById(request.merchantId);
    if (!merchant) {
      throw new NotFoundError('Merchant not found');
    }

    const apiKey = generateApiKey(request.merchantId);
    const keyPrefix = apiKey.substring(0, 18);
    const keyHash = await hashSecret(apiKey);

    const saved = await this.apiKeyRepository.create({
      name: request.name,
      merchantId: request.merchantId,
      userId: request.userId,
      keyPrefix,
      keyHash,
    });

    await this.auditLogRepository.create({
      action: 'API_KEY_CREATED',
      entityType: 'ApiKey',
      entityId: saved.id,
      userId: request.userId,
      merchantId: request.merchantId,
      ipAddress: request.ipAddress,
    });

    return {
      id: saved.id,
      name: saved.name,
      key: apiKey,
      keyPrefix,
    };
  }
}
