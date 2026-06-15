import { registerSchema, loginSchema, refreshTokenSchema } from '../../../../src/presentation/validators/authValidators';

describe('Auth Validators', () => {
  describe('registerSchema', () => {
    it('should validate correct input', () => {
      const result = registerSchema.parse({
        email: 'test@example.com',
        password: 'password123',
        firstName: 'John',
        lastName: 'Doe',
      });
      expect(result.email).toBe('test@example.com');
    });

    it('should reject invalid email', () => {
      expect(() => {
        registerSchema.parse({
          email: 'invalid-email',
          password: 'password123',
          firstName: 'John',
          lastName: 'Doe',
        });
      }).toThrow();
    });

    it('should reject short password', () => {
      expect(() => {
        registerSchema.parse({
          email: 'test@example.com',
          password: '123',
          firstName: 'John',
          lastName: 'Doe',
        });
      }).toThrow();
    });

    it('should reject missing required fields', () => {
      expect(() => {
        registerSchema.parse({ email: 'test@example.com' });
      }).toThrow();
    });
  });

  describe('loginSchema', () => {
    it('should validate correct login input', () => {
      const result = loginSchema.parse({
        email: 'test@example.com',
        password: 'password123',
      });
      expect(result.email).toBe('test@example.com');
    });

    it('should reject missing password', () => {
      expect(() => {
        loginSchema.parse({ email: 'test@example.com' });
      }).toThrow();
    });
  });

  describe('refreshTokenSchema', () => {
    it('should validate valid UUID', () => {
      const result = refreshTokenSchema.parse({
        refreshToken: '550e8400-e29b-41d4-a716-446655440000',
      });
      expect(result.refreshToken).toBe('550e8400-e29b-41d4-a716-446655440000');
    });

    it('should reject non-UUID', () => {
      expect(() => {
        refreshTokenSchema.parse({ refreshToken: 'invalid' });
      }).toThrow();
    });
  });
});
