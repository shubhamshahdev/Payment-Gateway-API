import { DisputeEntity, CreateDisputeInput } from '../entities/DisputeEntity';

export interface IDisputeRepository {
  findById(id: string): Promise<DisputeEntity | null>;
  findByMerchantId(merchantId: string, page: number, limit: number): Promise<{ data: DisputeEntity[]; total: number }>;
  findByPaymentId(paymentId: string): Promise<DisputeEntity[]>;
  create(input: CreateDisputeInput): Promise<DisputeEntity>;
  update(id: string, input: Partial<DisputeEntity>): Promise<DisputeEntity>;
}
