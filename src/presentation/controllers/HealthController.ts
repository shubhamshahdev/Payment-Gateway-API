import { Request, Response } from 'express';
import { getRedisClient } from '../../infrastructure/redis/RedisClient';
import prisma from '../../infrastructure/database/PrismaClient';
import { ApiResponse } from '../../shared/types';

export class HealthController {
  check = async (_req: Request, res: Response): Promise<void> => {
    const response: ApiResponse = {
      success: true,
      data: {
        status: 'healthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        memoryUsage: process.memoryUsage(),
      },
    };
    res.status(200).json(response);
  };

  readiness = async (_req: Request, res: Response): Promise<void> => {
    const checks = {
      database: false,
      redis: false,
      status: 'unhealthy' as string,
    };

    try {
      await prisma.$queryRaw`SELECT 1`;
      checks.database = true;
    } catch {
      checks.database = false;
    }

    try {
      const redis = getRedisClient();
      await redis.ping();
      checks.redis = true;
    } catch {
      checks.redis = false;
    }

    checks.status = checks.database && checks.redis ? 'healthy' : 'unhealthy';
    const statusCode = checks.status === 'healthy' ? 200 : 503;

    const response: ApiResponse = {
      success: checks.status === 'healthy',
      data: checks,
    };

    res.status(statusCode).json(response);
  };

  metrics = async (_req: Request, res: Response): Promise<void> => {
    const metrics = {
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      cpu: process.cpuUsage(),
      timestamp: new Date().toISOString(),
      nodeVersion: process.version,
      platform: process.platform,
    };

    res.status(200).json(metrics);
  };
}
