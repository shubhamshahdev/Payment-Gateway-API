import { IAuditLogRepository } from '../../../domain/repositories/IAuditLogRepository';
import { AuditLogEntity, CreateAuditLogInput } from '../../../domain/entities/AuditLogEntity';
import { BaseRepository } from './BaseRepository';

export class AuditLogRepository extends BaseRepository implements IAuditLogRepository {
  async findById(id: string): Promise<AuditLogEntity | null> {
    const log = await this.prisma.auditLog.findUnique({ where: { id } });
    return log as unknown as AuditLogEntity | null;
  }

  async findAll(
    page: number,
    limit: number,
    filters?: { userId?: string; merchantId?: string; action?: string; entityType?: string }
  ): Promise<{ data: AuditLogEntity[]; total: number }> {
    const where: any = {};
    if (filters?.userId) where.userId = filters.userId;
    if (filters?.merchantId) where.merchantId = filters.merchantId;
    if (filters?.action) where.action = filters.action;
    if (filters?.entityType) where.entityType = filters.entityType;

    const [data, total] = await Promise.all([
      this.prisma.auditLog.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.auditLog.count({ where }),
    ]);
    return { data: data as unknown as AuditLogEntity[], total };
  }

  async create(input: CreateAuditLogInput): Promise<AuditLogEntity> {
    const log = await this.prisma.auditLog.create({
      data: {
        action: input.action,
        entityType: input.entityType,
        entityId: input.entityId || null,
        userId: input.userId || null,
        merchantId: input.merchantId || null,
        details: (input.details as any) || undefined,
        ipAddress: input.ipAddress || null,
        userAgent: input.userAgent || null,
      },
    });
    return log as unknown as AuditLogEntity;
  }
}
