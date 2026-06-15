import { ISessionRepository } from '../../../domain/repositories/ISessionRepository';
import { IUserRepository } from '../../../domain/repositories/IUserRepository';
import { AuthenticationError } from '../../../shared/errors/AppError';
import config from '../../../config';
import jwt from 'jsonwebtoken';
import { JwtPayload } from '../../../shared/types';
import { v4 as uuidv4 } from 'uuid';

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface RefreshTokenResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export class RefreshTokenUseCase {
  constructor(
    private sessionRepository: ISessionRepository,
    private userRepository: IUserRepository
  ) {}

  async execute(request: RefreshTokenRequest): Promise<RefreshTokenResponse> {
    const session = await this.sessionRepository.findByRefreshToken(request.refreshToken);
    if (!session || session.isRevoked || session.expiresAt < new Date()) {
      throw new AuthenticationError('Invalid or expired refresh token');
    }

    await this.sessionRepository.revoke(session.id);

    const user = await this.userRepository.findById(session.userId);
    if (!user || !user.isActive) {
      throw new AuthenticationError('User not found or inactive');
    }

    const payload: JwtPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
      merchantId: user.merchantId || undefined,
    };

    const accessToken = jwt.sign(payload, config.jwt.accessSecret, {
      expiresIn: config.jwt.accessExpiry as any,
    });

    const newRefreshToken = uuidv4();
    const refreshExpiresMs = 7 * 24 * 60 * 60 * 1000;
    const refreshExpiresAt = new Date(Date.now() + refreshExpiresMs);

    await this.sessionRepository.create({
      userId: user.id,
      refreshToken: newRefreshToken,
      deviceInfo: session.deviceInfo || undefined,
      ipAddress: session.ipAddress || undefined,
      expiresAt: refreshExpiresAt,
    });

    const expiresIn = 900;
    return {
      accessToken,
      refreshToken: newRefreshToken,
      expiresIn,
    };
  }
}
