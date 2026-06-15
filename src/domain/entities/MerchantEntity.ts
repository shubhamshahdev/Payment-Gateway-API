import { MerchantStatus, Currency } from '../../shared/types';

export interface MerchantEntity {
  id: string;
  companyName: string;
  businessEmail: string;
  businessPhone: string | null;
  websiteUrl: string | null;
  description: string | null;
  status: MerchantStatus;
  country: string;
  currency: Currency;
  stripeAccountId: string | null;
  webhookUrl: string | null;
  webhookSecret: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateMerchantInput {
  companyName: string;
  businessEmail: string;
  businessPhone?: string;
  websiteUrl?: string;
  description?: string;
  country: string;
  currency?: Currency;
  stripeAccountId?: string;
  webhookUrl?: string;
}

export interface UpdateMerchantInput {
  companyName?: string;
  businessEmail?: string;
  businessPhone?: string;
  websiteUrl?: string;
  description?: string;
  status?: MerchantStatus;
  webhookUrl?: string;
}

export interface MerchantMetrics {
  totalPayments: number;
  totalAmount: number;
  successfulPayments: number;
  failedPayments: number;
  totalRefunds: number;
  refundAmount: number;
  successRate: number;
  averageTransactionValue: number;
}
