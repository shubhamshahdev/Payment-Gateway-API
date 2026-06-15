import { AuditLogEntity, CreateAuditLogInput } from '../entities/AuditLogEntity';

export interface IAuditLogRepository {
  findById(id: string): Promise<AuditLogEntity | null>;
  findAll(page: number, limit: number, filters?: { userId?: string; merchantId?: string; action?: string; entityType?: string }): Promise<{ data: AuditLogEntity[]; total: number }>;
  create(input: CreateAuditLogInput): Promise<AuditLogEntity>;
}
