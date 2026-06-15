import { SessionEntity, CreateSessionInput } from '../entities/SessionEntity';

export interface ISessionRepository {
  findById(id: string): Promise<SessionEntity | null>;
  findByRefreshToken(token: string): Promise<SessionEntity | null>;
  findByUserId(userId: string): Promise<SessionEntity[]>;
  create(input: CreateSessionInput): Promise<SessionEntity>;
  revoke(id: string): Promise<void>;
  revokeAllForUser(userId: string): Promise<void>;
  deleteExpired(): Promise<number>;
}
