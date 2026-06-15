import { JwtPayload } from '../../shared/types';

export interface IAuthService {
  validateToken(token: string): Promise<JwtPayload>;
  hashPassword(password: string): Promise<string>;
  comparePassword(password: string, hash: string): Promise<boolean>;
}
