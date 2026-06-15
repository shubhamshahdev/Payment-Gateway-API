import { IUserRepository } from '../../../domain/repositories/IUserRepository';
import { UserEntity, CreateUserInput, UpdateUserInput } from '../../../domain/entities/UserEntity';
import { BaseRepository } from './BaseRepository';
import { hashPassword } from '../../../shared/utils';

export class UserRepository extends BaseRepository implements IUserRepository {
  async findById(id: string): Promise<UserEntity | null> {
    const user = await this.prisma.user.findUnique({ where: { id } });
    return user as unknown as UserEntity | null;
  }

  async findByEmail(email: string): Promise<UserEntity | null> {
    const user = await this.prisma.user.findUnique({ where: { email } });
    return user as unknown as UserEntity | null;
  }

  async findAll(page: number, limit: number): Promise<{ data: UserEntity[]; total: number }> {
    const [data, total] = await Promise.all([
      this.prisma.user.findMany({
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.user.count(),
    ]);
    return { data: data as unknown as UserEntity[], total };
  }

  async create(input: CreateUserInput): Promise<UserEntity> {
    const passwordHash = await hashPassword(input.password);
    const user = await this.prisma.user.create({
      data: {
        email: input.email,
        passwordHash,
        firstName: input.firstName,
        lastName: input.lastName,
        role: input.role || 'MERCHANT' as any,
        merchantId: input.merchantId,
      },
    });
    return user as unknown as UserEntity;
  }

  async update(id: string, input: UpdateUserInput): Promise<UserEntity> {
    const data: any = { ...input };
    if (data.password) {
      data.passwordHash = await hashPassword(data.password);
      delete data.password;
    }
    const user = await this.prisma.user.update({ where: { id }, data });
    return user as unknown as UserEntity;
  }

  async delete(id: string): Promise<void> {
    await this.prisma.user.delete({ where: { id } });
  }

  async updateLastLogin(id: string): Promise<void> {
    await this.prisma.user.update({
      where: { id },
      data: { lastLoginAt: new Date() },
    });
  }
}
