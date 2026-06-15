import { IUserRepository } from '../../../domain/repositories/IUserRepository';
import { ISessionRepository } from '../../../domain/repositories/ISessionRepository';
import { IAuditLogRepository } from '../../../domain/repositories/IAuditLogRepository';
import { AuthenticationError } from '../../../shared/errors/AppError';
import { comparePassword } from '../../../shared/utils';
import config from '../../../config';
import jwt from 'jsonwebtoken';
import { JwtPayload } from '../../../shared/types';
import { v4 as uuidv4 } from 'uuid';

export interface LoginRequest {
  email: string;
  password: string;
  deviceInfo?: string;
  ipAddress?: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: string;
    merchantId: string | null;
  };
}

export class LoginUseCase {
  constructor(
    private userRepository: IUserRepository,
    private sessionRepository: ISessionRepository,
    private auditLogRepository: IAuditLogRepository
  ) {}

  async execute(request: LoginRequest): Promise<LoginResponse> {
    const user = await this.userRepository.findByEmail(request.email);
    if (!user || !user.isActive) {
      throw new AuthenticationError('Invalid email or password');
    }

    const validPassword = await comparePassword(request.password, user.passwordHash);
    if (!validPassword) {
      throw new AuthenticationError('Invalid email or password');
    }

    await this.userRepository.updateLastLogin(user.id);

    const payload: JwtPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
      merchantId: user.merchantId as string | undefined,
    };

    const accessToken = jwt.sign(payload, config.jwt.accessSecret, {
      expiresIn: config.jwt.accessExpiry as any,
    });

    const refreshToken = uuidv4();
    const refreshExpiresMs = 7 * 24 * 60 * 60 * 1000;
    const refreshExpiresAt = new Date(Date.now() + refreshExpiresMs);

    await this.sessionRepository.create({
      userId: user.id,
      refreshToken,
      deviceInfo: request.deviceInfo || undefined,
      ipAddress: request.ipAddress || undefined,
      expiresAt: refreshExpiresAt,
    });

    await this.auditLogRepository.create({
      action: 'LOGIN',
      entityType: 'User',
      entityId: user.id,
      userId: user.id,
      ipAddress: request.ipAddress,
      userAgent: request.deviceInfo,
    });

    const expiresIn = (() => {
      const match = config.jwt.accessExpiry.match(/^(\d+)([smhd])$/);
      if (!match) return 900;
      const value = parseInt(match[1], 10);
      const unit = match[2];
      switch (unit) {
        case 's': return value;
        case 'm': return value * 60;
        case 'h': return value * 3600;
        case 'd': return value * 86400;
        default: return 900;
      }
    })();

    return {
      accessToken,
      refreshToken,
      expiresIn,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        merchantId: user.merchantId as string | null,
      },
    };
  }
}
