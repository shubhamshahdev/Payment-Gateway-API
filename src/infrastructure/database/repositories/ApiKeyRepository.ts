import { IApiKeyRepository } from '../../../domain/repositories/IApiKeyRepository';
import { ApiKeyEntity, CreateApiKeyInput } from '../../../domain/entities/ApiKeyEntity';
import { BaseRepository } from './BaseRepository';
import { v4 as uuidv4 } from 'uuid';

export class ApiKeyRepository extends BaseRepository implements IApiKeyRepository {
  async findById(id: string): Promise<ApiKeyEntity | null> {
    const key = await this.prisma.apiKey.findUnique({ where: { id } });
    return key as unknown as ApiKeyEntity | null;
  }

  async findByMerchantId(merchantId: string): Promise<ApiKeyEntity[]> {
    const keys = await this.prisma.apiKey.findMany({
      where: { merchantId },
      orderBy: { createdAt: 'desc' },
    });
    return keys as unknown as ApiKeyEntity[];
  }

  async findByKeyPrefix(prefix: string): Promise<ApiKeyEntity | null> {
    const key = await this.prisma.apiKey.findFirst({
      where: { keyPrefix: prefix },
    });
    return key as unknown as ApiKeyEntity | null;
  }

  async create(input: CreateApiKeyInput & { keyPrefix: string; keyHash: string }): Promise<ApiKeyEntity> {
    const key = await this.prisma.apiKey.create({
      data: {
        keyPrefix: input.keyPrefix,
        keyHash: input.keyHash,
        name: input.name,
        merchantId: input.merchantId,
        userId: input.userId || null,
        expiresAt: input.expiresAt || null,
      },
    });
    return key as unknown as ApiKeyEntity;
  }

  async update(id: string, input: Partial<ApiKeyEntity>): Promise<ApiKeyEntity> {
    const key = await this.prisma.apiKey.update({
      where: { id },
      data: input as any,
    });
    return key as unknown as ApiKeyEntity;
  }

  async delete(id: string): Promise<void> {
    await this.prisma.apiKey.delete({ where: { id } });
  }
}
