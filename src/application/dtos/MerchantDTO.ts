export interface CreateMerchantDTO {
  companyName: string;
  businessEmail: string;
  businessPhone?: string;
  websiteUrl?: string;
  description?: string;
  country: string;
  currency?: string;
}

export interface MerchantResponseDTO {
  id: string;
  companyName: string;
  businessEmail: string;
  status: string;
  createdAt: string;
}

export interface GenerateApiKeyDTO {
  name: string;
}
