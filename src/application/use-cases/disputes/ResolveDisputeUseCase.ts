import { IDisputeRepository } from '../../../domain/repositories/IDisputeRepository';
import { IAuditLogRepository } from '../../../domain/repositories/IAuditLogRepository';
import { NotFoundError, AuthorizationError } from '../../../shared/errors/AppError';
import { UserRole } from '../../../shared/types';
import { DisputeStatus } from '../../../shared/types';

export interface ResolveDisputeRequest {
  disputeId: string;
  status: DisputeStatus;
  resolvedBy: string;
  userId: string;
  userRole: UserRole;
}

export class ResolveDisputeUseCase {
  constructor(
    private disputeRepository: IDisputeRepository,
    private auditLogRepository: IAuditLogRepository
  ) {}

  async execute(request: ResolveDisputeRequest): Promise<{ id: string; status: string }> {
    if (request.userRole !== UserRole.ADMIN && request.userRole !== UserRole.SUPPORT) {
      throw new AuthorizationError('Only admins and support can resolve disputes');
    }

    const dispute = await this.disputeRepository.findById(request.disputeId);
    if (!dispute) {
      throw new NotFoundError('Dispute not found');
    }

    if (dispute.status === DisputeStatus.CLOSED || dispute.status === DisputeStatus.WON || dispute.status === DisputeStatus.LOST) {
      throw new Error('Dispute is already resolved');
    }

    await this.disputeRepository.update(request.disputeId, {
      status: request.status,
      resolvedAt: new Date(),
      resolvedBy: request.resolvedBy,
    } as any);

    await this.auditLogRepository.create({
      action: 'DISPUTE_RESOLVED',
      entityType: 'Dispute',
      entityId: request.disputeId,
      userId: request.userId,
      details: { status: request.status, resolvedBy: request.resolvedBy },
    });

    return { id: request.disputeId, status: request.status };
  }
}
