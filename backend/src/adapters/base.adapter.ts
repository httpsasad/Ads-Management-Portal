import { CanonicalCampaign, CampaignCreationResult, PlatformType } from '../types/campaign.js';

export abstract class BaseAdAdapter {
  abstract platform: PlatformType;

  /**
   * Translates canonical campaign data into platform-specific API payloads
   * and dispatches the creation call to the platform API.
   */
  abstract createCampaign(
    accessToken: string,
    adAccountId: string,
    campaign: CanonicalCampaign
  ): Promise<CampaignCreationResult>;

  /**
   * Fetches account campaign status list from the platform
   */
  abstract getCampaigns(
    accessToken: string,
    adAccountId: string
  ): Promise<any[]>;
}
