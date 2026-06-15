import { ISessionRepository } from '../../../domain/repositories/ISessionRepository';
import { IAuditLogRepository } from '../../../domain/repositories/IAuditLogRepository';

export interface LogoutRequest {
  refreshToken: string;
  userId?: string;
  ipAddress?: string;
}

export class LogoutUseCase {
  constructor(
    private sessionRepository: ISessionRepository,
    private auditLogRepository: IAuditLogRepository
  ) {}

  async execute(request: LogoutRequest): Promise<void> {
    const session = await this.sessionRepository.findByRefreshToken(request.refreshToken);
    if (session) {
      await this.sessionRepository.revoke(session.id);
    }

    if (request.userId) {
      await this.auditLogRepository.create({
        action: 'LOGOUT',
        entityType: 'User',
        entityId: request.userId,
        userId: request.userId,
        ipAddress: request.ipAddress,
      });
    }
  }
}
