import { z } from 'zod';

const currencyEnum = z.enum(['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'JPY', 'INR', 'BRL', 'CHF', 'SGD']);

export const createMerchantSchema = z.object({
  companyName: z.string().min(1, 'Company name is required').max(200),
  businessEmail: z.string().email('Invalid business email'),
  businessPhone: z.string().max(20).optional(),
  websiteUrl: z.string().url().optional().or(z.literal('')),
  description: z.string().max(1000).optional(),
  country: z.string().length(2, 'Country must be a 2-letter code'),
  currency: currencyEnum.optional(),
});

export const updateMerchantSchema = z.object({
  companyName: z.string().min(1).max(200).optional(),
  businessEmail: z.string().email().optional(),
  businessPhone: z.string().max(20).optional(),
  websiteUrl: z.string().url().optional().or(z.literal('')),
  description: z.string().max(1000).optional(),
  webhookUrl: z.string().url().optional().or(z.literal('')),
});

export const generateApiKeySchema = z.object({
  name: z.string().min(1, 'API key name is required').max(100),
});
