import { sanitizeAmount, convertToCents, convertFromCents, calculatePagination, maskString, generateId } from '../../../src/shared/utils';

describe('Shared Utils', () => {
  describe('sanitizeAmount', () => {
    it('should round to 2 decimal places', () => {
      expect(sanitizeAmount(10.123)).toBe(10.12);
      expect(sanitizeAmount(10.129)).toBe(10.13);
      expect(sanitizeAmount(10)).toBe(10);
    });
  });

  describe('convertToCents', () => {
    it('should convert dollars to cents', () => {
      expect(convertToCents(10)).toBe(1000);
      expect(convertToCents(10.50)).toBe(1050);
      expect(convertToCents(0.99)).toBe(99);
    });
  });

  describe('convertFromCents', () => {
    it('should convert cents to dollars', () => {
      expect(convertFromCents(1000)).toBe(10);
      expect(convertFromCents(1050)).toBe(10.50);
      expect(convertFromCents(99)).toBe(0.99);
    });
  });

  describe('calculatePagination', () => {
    it('should calculate pagination metadata', () => {
      const result = calculatePagination(1, 20, 100);
      expect(result.page).toBe(1);
      expect(result.limit).toBe(20);
      expect(result.total).toBe(100);
      expect(result.totalPages).toBe(5);
      expect(result.hasNext).toBe(true);
      expect(result.hasPrevious).toBe(false);
    });

    it('should indicate last page correctly', () => {
      const result = calculatePagination(5, 20, 100);
      expect(result.hasNext).toBe(false);
      expect(result.hasPrevious).toBe(true);
    });
  });

  describe('maskString', () => {
    it('should mask string keeping last N characters visible', () => {
      expect(maskString('1234567890', 4)).toBe('******7890');
      expect(maskString('abcd', 4)).toBe('abcd');
      expect(maskString('abc', 4)).toBe('abc');
    });
  });

  describe('generateId', () => {
    it('should generate a valid UUID', () => {
      const id = generateId();
      expect(id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    });
  });
});
