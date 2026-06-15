import { ApiKeyEntity, CreateApiKeyInput } from '../entities/ApiKeyEntity';

export interface IApiKeyRepository {
  findById(id: string): Promise<ApiKeyEntity | null>;
  findByMerchantId(merchantId: string): Promise<ApiKeyEntity[]>;
  findByKeyPrefix(prefix: string): Promise<ApiKeyEntity | null>;
  create(input: CreateApiKeyInput & { keyPrefix: string; keyHash: string }): Promise<ApiKeyEntity>;
  update(id: string, input: Partial<ApiKeyEntity>): Promise<ApiKeyEntity>;
  delete(id: string): Promise<void>;
}
