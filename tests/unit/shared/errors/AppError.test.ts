import { AppError, ValidationError, AuthenticationError, AuthorizationError, NotFoundError, ConflictError, PaymentError, RateLimitError, IdempotencyError } from '../../../../src/shared/errors/AppError';

describe('AppError', () => {
  describe('AppError base class', () => {
    it('should create error with correct properties', () => {
      const error = new AppError('Test error', 400, 'TEST_ERROR');
      expect(error.message).toBe('Test error');
      expect(error.statusCode).toBe(400);
      expect(error.code).toBe('TEST_ERROR');
      expect(error.isOperational).toBe(true);
    });
  });

  describe('ValidationError', () => {
    it('should create with 400 status and details', () => {
      const error = new ValidationError('Validation failed', { field: ['Required'] });
      expect(error.statusCode).toBe(400);
      expect(error.code).toBe('VALIDATION_ERROR');
      expect(error.details).toEqual({ field: ['Required'] });
    });
  });

  describe('AuthenticationError', () => {
    it('should create with 401 status', () => {
      const error = new AuthenticationError('Bad credentials');
      expect(error.statusCode).toBe(401);
      expect(error.code).toBe('AUTHENTICATION_ERROR');
      expect(error.message).toBe('Bad credentials');
    });
  });

  describe('AuthorizationError', () => {
    it('should create with 403 status', () => {
      const error = new AuthorizationError('Not allowed');
      expect(error.statusCode).toBe(403);
      expect(error.code).toBe('AUTHORIZATION_ERROR');
    });
  });

  describe('NotFoundError', () => {
    it('should create with 404 status', () => {
      const error = new NotFoundError('Not found');
      expect(error.statusCode).toBe(404);
      expect(error.code).toBe('NOT_FOUND');
    });
  });

  describe('ConflictError', () => {
    it('should create with 409 status', () => {
      const error = new ConflictError('Already exists');
      expect(error.statusCode).toBe(409);
      expect(error.code).toBe('CONFLICT');
    });
  });

  describe('PaymentError', () => {
    it('should create with 402 status and stripe code', () => {
      const error = new PaymentError('Card declined', 'card_declined');
      expect(error.statusCode).toBe(402);
      expect(error.code).toBe('PAYMENT_ERROR');
      expect(error.stripeCode).toBe('card_declined');
    });
  });

  describe('RateLimitError', () => {
    it('should create with 429 status and retryAfter', () => {
      const error = new RateLimitError(30);
      expect(error.statusCode).toBe(429);
      expect(error.code).toBe('RATE_LIMIT_ERROR');
      expect(error.retryAfter).toBe(30);
    });
  });

  describe('IdempotencyError', () => {
    it('should create with 422 status', () => {
      const error = new IdempotencyError('Duplicate');
      expect(error.statusCode).toBe(422);
      expect(error.code).toBe('IDEMPOTENCY_ERROR');
    });
  });
});
