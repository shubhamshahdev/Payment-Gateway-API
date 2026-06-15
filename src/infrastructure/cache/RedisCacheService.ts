import { ICacheService } from '../../domain/services/CacheServiceInterface';
import { getRedisClient } from '../redis/RedisClient';
import config from '../../config';

export class RedisCacheService implements ICacheService {
  private readonly prefix = 'cache:';

  async get<T>(key: string): Promise<T | null> {
    const redis = getRedisClient();
    const data = await redis.get(this.prefix + key);
    if (!data) return null;
    return JSON.parse(data) as T;
  }

  async set(key: string, value: unknown, ttlSeconds?: number): Promise<void> {
    const redis = getRedisClient();
    const data = JSON.stringify(value);
    const ttl = ttlSeconds || config.cache.ttlSeconds;
    await redis.setex(this.prefix + key, ttl, data);
  }

  async del(key: string): Promise<void> {
    const redis = getRedisClient();
    await redis.del(this.prefix + key);
  }

  async exists(key: string): Promise<boolean> {
    const redis = getRedisClient();
    const result = await redis.exists(this.prefix + key);
    return result === 1;
  }

  async expire(key: string, ttlSeconds: number): Promise<void> {
    const redis = getRedisClient();
    await redis.expire(this.prefix + key, ttlSeconds);
  }

  async incr(key: string): Promise<number> {
    const redis = getRedisClient();
    return redis.incr(this.prefix + key);
  }

  async getTtl(key: string): Promise<number> {
    const redis = getRedisClient();
    return redis.ttl(this.prefix + key);
  }

  async setnx(key: string, value: unknown, ttlSeconds?: number): Promise<boolean> {
    const redis = getRedisClient();
    const data = JSON.stringify(value);
    const result = await redis.setnx(this.prefix + key, data);
    if (result === 1 && ttlSeconds) {
      await redis.expire(this.prefix + key, ttlSeconds);
    }
    return result === 1;
  }
}
