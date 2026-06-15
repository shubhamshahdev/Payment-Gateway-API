import prisma from '../PrismaClient';

export class BaseRepository {
  protected prisma = prisma;

  async onModuleDestroy(): Promise<void> {
    await prisma.$disconnect();
  }
}
