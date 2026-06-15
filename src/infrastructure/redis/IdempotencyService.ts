import { IIdempotencyService } from '../../domain/services/CacheServiceInterface';
import { getRedisClient } from './RedisClient';

export class RedisIdempotencyService implements IIdempotencyService {
  private readonly prefix = 'idempotency:';

  async getRecord(key: string): Promise<{ statusCode: number; body: string } | null> {
    const redis = getRedisClient();
    const data = await redis.get(this.prefix + key);
    if (!data) return null;
    return JSON.parse(data);
  }

  async setRecord(key: string, statusCode: number, body: string, ttlSeconds?: number): Promise<void> {
    const redis = getRedisClient();
    const data = JSON.stringify({ statusCode, body });
    if (ttlSeconds) {
      await redis.setex(this.prefix + key, ttlSeconds, data);
    } else {
      await redis.set(this.prefix + key, data);
    }
  }

  async isDuplicate(key: string): Promise<boolean> {
    const redis = getRedisClient();
    const exists = await redis.exists(this.prefix + key);
    return exists === 1;
  }

  async lock(key: string, ttlSeconds: number = 10): Promise<boolean> {
    const redis = getRedisClient();
    const result = await redis.setnx(this.prefix + 'lock:' + key, '1');
    if (result === 1) {
      await redis.expire(this.prefix + 'lock:' + key, ttlSeconds);
      return true;
    }
    return false;
  }

  async unlock(key: string): Promise<void> {
    const redis = getRedisClient();
    await redis.del(this.prefix + 'lock:' + key);
  }
}
