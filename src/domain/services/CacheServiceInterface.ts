export interface ICacheService {
  get<T>(key: string): Promise<T | null>;
  set(key: string, value: unknown, ttlSeconds?: number): Promise<void>;
  del(key: string): Promise<void>;
  exists(key: string): Promise<boolean>;
  expire(key: string, ttlSeconds: number): Promise<void>;
  incr(key: string): Promise<number>;
  getTtl(key: string): Promise<number>;
  setnx(key: string, value: unknown, ttlSeconds?: number): Promise<boolean>;
}

export interface IRateLimiter {
  checkRateLimit(key: string, maxRequests: number, windowMs: number): Promise<{ allowed: boolean; remaining: number; retryAfter: number }>;
}

export interface IIdempotencyService {
  getRecord(key: string): Promise<{ statusCode: number; body: string } | null>;
  setRecord(key: string, statusCode: number, body: string, ttlSeconds?: number): Promise<void>;
  isDuplicate(key: string): Promise<boolean>;
  lock(key: string, ttlSeconds?: number): Promise<boolean>;
  unlock(key: string): Promise<void>;
}
