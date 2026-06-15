import { UserEntity, CreateUserInput, UpdateUserInput } from '../entities/UserEntity';

export interface IUserRepository {
  findById(id: string): Promise<UserEntity | null>;
  findByEmail(email: string): Promise<UserEntity | null>;
  findAll(page: number, limit: number): Promise<{ data: UserEntity[]; total: number }>;
  create(input: CreateUserInput): Promise<UserEntity>;
  update(id: string, input: UpdateUserInput): Promise<UserEntity>;
  delete(id: string): Promise<void>;
  updateLastLogin(id: string): Promise<void>;
}
