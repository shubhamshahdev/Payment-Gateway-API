import { ISessionRepository } from '../../../domain/repositories/ISessionRepository';
import { SessionEntity, CreateSessionInput } from '../../../domain/entities/SessionEntity';
import { BaseRepository } from './BaseRepository';

export class SessionRepository extends BaseRepository implements ISessionRepository {
  async findById(id: string): Promise<SessionEntity | null> {
    const session = await this.prisma.session.findUnique({ where: { id } });
    return session as unknown as SessionEntity | null;
  }

  async findByRefreshToken(token: string): Promise<SessionEntity | null> {
    const session = await this.prisma.session.findUnique({
      where: { refreshToken: token },
    });
    return session as unknown as SessionEntity | null;
  }

  async findByUserId(userId: string): Promise<SessionEntity[]> {
    const sessions = await this.prisma.session.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
    return sessions as unknown as SessionEntity[];
  }

  async create(input: CreateSessionInput): Promise<SessionEntity> {
    const session = await this.prisma.session.create({
      data: {
        userId: input.userId,
        refreshToken: input.refreshToken,
        deviceInfo: input.deviceInfo || null,
        ipAddress: input.ipAddress || null,
        expiresAt: input.expiresAt,
      },
    });
    return session as unknown as SessionEntity;
  }

  async revoke(id: string): Promise<void> {
    await this.prisma.session.update({
      where: { id },
      data: { isRevoked: true },
    });
  }

  async revokeAllForUser(userId: string): Promise<void> {
    await this.prisma.session.updateMany({
      where: { userId, isRevoked: false },
      data: { isRevoked: true },
    });
  }

  async deleteExpired(): Promise<number> {
    const result = await this.prisma.session.deleteMany({
      where: { expiresAt: { lt: new Date() } },
    });
    return result.count;
  }
}
