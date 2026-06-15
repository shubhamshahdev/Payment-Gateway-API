import { AuditAction } from '../../shared/types';

export interface AuditLogEntity {
  id: string;
  action: AuditAction | string;
  entityType: string;
  entityId: string | null;
  userId: string | null;
  merchantId: string | null;
  details: Record<string, unknown> | null;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: Date;
}

export interface CreateAuditLogInput {
  action: AuditAction | string;
  entityType: string;
  entityId?: string;
  userId?: string;
  merchantId?: string;
  details?: Record<string, unknown>;
  ipAddress?: string;
  userAgent?: string;
}
