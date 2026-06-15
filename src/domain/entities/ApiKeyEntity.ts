export interface ApiKeyEntity {
  id: string;
  keyPrefix: string;
  keyHash: string;
  name: string;
  merchantId: string;
  userId: string | null;
  isActive: boolean;
  lastUsedAt: Date | null;
  expiresAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateApiKeyInput {
  name: string;
  merchantId: string;
  userId?: string;
  expiresAt?: Date;
}

export interface ApiKeyResponse {
  id: string;
  name: string;
  keyPrefix: string;
  key: string;
  createdAt: Date;
}
