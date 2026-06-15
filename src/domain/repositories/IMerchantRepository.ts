import { MerchantEntity, CreateMerchantInput, UpdateMerchantInput } from '../entities/MerchantEntity';

export interface IMerchantRepository {
  findById(id: string): Promise<MerchantEntity | null>;
  findByBusinessEmail(email: string): Promise<MerchantEntity | null>;
  findAll(page: number, limit: number): Promise<{ data: MerchantEntity[]; total: number }>;
  create(input: CreateMerchantInput): Promise<MerchantEntity>;
  update(id: string, input: UpdateMerchantInput): Promise<MerchantEntity>;
  delete(id: string): Promise<void>;
}
