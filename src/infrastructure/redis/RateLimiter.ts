import { IRateLimiter } from '../../domain/services/CacheServiceInterface';
import { getRedisClient } from './RedisClient';

export class RedisRateLimiter implements IRateLimiter {
  async checkRateLimit(key: string, maxRequests: number, windowMs: number): Promise<{ allowed: boolean; remaining: number; retryAfter: number }> {
    const redis = getRedisClient();
    const now = Date.now();
    const windowKey = `ratelimit:${key}:${Math.floor(now / windowMs)}`;

    const current = await redis.incr(windowKey);
    if (current === 1) {
      await redis.pexpire(windowKey, windowMs);
    }

    const ttl = await redis.pttl(windowKey);
    const remaining = Math.max(0, maxRequests - current);
    const allowed = current <= maxRequests;

    return {
      allowed,
      remaining,
      retryAfter: Math.ceil(ttl / 1000),
    };
  }
}
