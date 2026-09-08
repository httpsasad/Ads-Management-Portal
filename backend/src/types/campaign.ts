export type PlatformType = 'META' | 'GOOGLE' | 'TIKTOK';

export interface CanonicalTargeting {
  ageMin: number;
  ageMax: number;
  gender: 'ALL' | 'MALE' | 'FEMALE';
  locations: string[];
  interests: string[];
}

export interface CanonicalCreative {
  headline: string;
  bodyText: string;
  destinationUrl: string;
  mediaUrl?: string;
  callToAction: string;
}

export interface CanonicalCampaign {
  id?: string;
  name: string;
  objective: 'OUTREACH' | 'TRAFFIC' | 'LEADS' | 'SALES' | 'CONVERSIONS';
  dailyBudget: number; // In standard currency units e.g. USD
  currency: string;
  startDate?: string;
  endDate?: string;
  targeting: CanonicalTargeting;
  creative: CanonicalCreative;
}

export interface CampaignCreationResult {
  success: boolean;
  platformCampaignId?: string;
  error?: string;
  rawResponse?: any;
}
