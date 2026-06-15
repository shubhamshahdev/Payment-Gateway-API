import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

export const generateId = (): string => uuidv4();

export const generateApiKey = (merchantId: string): string => {
  const prefix = 'pgw_live_';
  const random = crypto.randomBytes(24).toString('hex');
  return `${prefix}${merchantId.substring(0, 8)}_${random}`;
};

export const hashSecret = async (secret: string): Promise<string> => {
  return bcrypt.hash(secret, 12);
};

export const compareSecret = async (secret: string, hash: string): Promise<boolean> => {
  return bcrypt.compare(secret, hash);
};

export const hashPassword = async (password: string): Promise<string> => {
  return bcrypt.hash(password, 12);
};

export const comparePassword = async (password: string, hash: string): Promise<boolean> => {
  return bcrypt.compare(password, hash);
};

export const encryptField = (text: string, key: string): string => {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv('aes-256-cbc', Buffer.from(key.padEnd(32).slice(0, 32)), iv);
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return iv.toString('hex') + ':' + encrypted;
};

export const decryptField = (encryptedText: string, key: string): string => {
  const parts = encryptedText.split(':');
  const iv = Buffer.from(parts[0], 'hex');
  const encrypted = parts[1];
  const decipher = crypto.createDecipheriv('aes-256-cbc', Buffer.from(key.padEnd(32).slice(0, 32)), iv);
  let decrypted = decipher.update(encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  return decrypted;
};

export const calculatePagination = (page: number, limit: number, total: number) => {
  const totalPages = Math.ceil(total / limit);
  return {
    page,
    limit,
    total,
    totalPages,
    hasNext: page < totalPages,
    hasPrevious: page > 1,
  };
};

export const sanitizeAmount = (amount: number): number => {
  return Math.round(amount * 100) / 100;
};

export const convertToCents = (amount: number): number => {
  return Math.round(amount * 100);
};

export const convertFromCents = (cents: number): number => {
  return cents / 100;
};

export const sleep = (ms: number): Promise<void> => {
  return new Promise((resolve) => setTimeout(resolve, ms));
};

export const maskString = (str: string, visibleChars: number = 4): string => {
  if (str.length <= visibleChars) return str;
  const visible = str.slice(-visibleChars);
  const masked = '*'.repeat(str.length - visibleChars);
  return masked + visible;
};

export const iso8601DurationToMs = (duration: string): number => {
  const match = duration.match(/^(\d+)([smhd])$/);
  if (!match) return 900000;
  const value = parseInt(match[1], 10);
  const unit = match[2];
  switch (unit) {
    case 's': return value * 1000;
    case 'm': return value * 60000;
    case 'h': return value * 3600000;
    case 'd': return value * 86400000;
    default: return 900000;
  }
};
