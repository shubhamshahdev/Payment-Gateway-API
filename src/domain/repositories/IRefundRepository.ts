import { RefundEntity, CreateRefundInput } from '../entities/RefundEntity';

export interface IRefundRepository {
  findById(id: string): Promise<RefundEntity | null>;
  findByPaymentId(paymentId: string): Promise<RefundEntity[]>;
  create(input: CreateRefundInput): Promise<RefundEntity>;
  update(id: string, input: Partial<RefundEntity>): Promise<RefundEntity>;
}
