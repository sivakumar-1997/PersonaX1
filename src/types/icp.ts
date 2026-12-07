export type AiProviderId = 'google' | 'grok' | 'openai' | 'custom';
export type SearchAdapterId = 'native' | 'tavily' | 'serper' | 'none';

export interface ProviderConfig {
  provider: AiProviderId;
  model: string;
  baseUrl: string;
  searchAdapter: SearchAdapterId;
}

export interface ProviderKeyStatus {
  google: boolean;
  grok: boolean;
  openai: boolean;
  custom: boolean;
  tavily: boolean;
  serper: boolean;
}

export interface IcpFormInput {
  productName: string;
  productUrl: string;
  featuresAndPricing: string;
  existingCustomers: string;
}

export interface ValidationErrors {
  productName?: string;
  productUrl?: string;
  featuresAndPricing?: string;
  existingCustomers?: string;
}

export interface IcpSummaryDimension {
  label: string;
  value: string;
  whyItFits: string;
}

export interface IcpSummary {
  targetIndustries: IcpSummaryDimension;
  companySizeAndStage: IcpSummaryDimension;
  geographicAndTechFit: IcpSummaryDimension;
}

export interface BuyerPersona {
  buyerType: string;
  roleTitle: string;
  topPainPoints: string[];
  likelyObjections: string[];
  oneLinePitch: string;
  reasonBehindChoice: string;
}

export type CompanyScrapeStatus = 'scraped' | 'partial' | 'unverified';

export type PlatformCategoryId =
  | 'all'
  | 'b2b_intelligence'
  | 'startups_reviews'
  | 'local_commerce'
  | 'hiring_signals'
  | 'social_opensource';

export interface CompanySocialLinks {
  linkedin?: string;
  x?: string;
  instagram?: string;
  facebook?: string;
  github?: string;
}

export interface ExampleCompany {
  name: string;
  industryAndSize: string;
  whyItFits: string;
  website?: string;
  targetBuyerRole?: string;
  contactEmail?: string;
  contactPhone?: string;
  contactPageUrl?: string;
  responseNote?: string;
  scrapeStatus?: CompanyScrapeStatus;
  discoveredVia?: string;
  techStackSignal?: string;
  socialLinks?: CompanySocialLinks;
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface IcpResult {
  summary: IcpSummary;
  personas: BuyerPersona[];
  exampleCompanies: ExampleCompany[];
  reasoningBreakdown: string[];
  sources?: GroundingSource[];
}

export interface SavedIcpProfile {
  id: string;
  ownerId: string;
  productName: string;
  productUrl: string;
  featuresAndPricing: string;
  existingCustomers: string;
  summary: IcpSummary;
  personas: BuyerPersona[];
  exampleCompanies: ExampleCompany[];
  reasoningBreakdown: string[];
  sources: GroundingSource[];
  createdAtMs: number;
}
