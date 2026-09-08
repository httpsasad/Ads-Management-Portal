import axios from 'axios';
import { BaseAdAdapter } from './base.adapter.js';
import { CanonicalCampaign, CampaignCreationResult, PlatformType } from '../types/campaign.js';

export class MetaAdAdapter extends BaseAdAdapter {
  platform: PlatformType = 'META';
  private graphApiUrl = 'https://graph.facebook.com/v20.0';

  private mapObjective(objective: CanonicalCampaign['objective']): string {
    switch (objective) {
      case 'OUTREACH': return 'OUTREACH';
      case 'TRAFFIC': return 'OUTCOME_TRAFFIC';
      case 'LEADS': return 'OUTCOME_LEADS';
      case 'SALES':
      case 'CONVERSIONS': return 'OUTCOME_SALES';
      default: return 'OUTCOME_TRAFFIC';
    }
  }

  async createCampaign(
    accessToken: string,
    adAccountId: string,
    campaign: CanonicalCampaign
  ): Promise<CampaignCreationResult> {
    try {
      // Step 1: Create Meta Campaign Container
      const metaObjective = this.mapObjective(campaign.objective);
      const formattedAccountId = adAccountId.startsWith('act_') ? adAccountId : `act_${adAccountId}`;

      const campaignPayload = {
        name: campaign.name,
        objective: metaObjective,
        status: 'PAUSED',
        special_ad_categories: [],
        access_token: accessToken
      };

      const response = await axios.post(
        `${this.graphApiUrl}/${formattedAccountId}/campaigns`,
        campaignPayload
      );

      const metaCampaignId = response.data.id;

      return {
        success: true,
        platformCampaignId: metaCampaignId,
        rawResponse: response.data
      };
    } catch (error: any) {
      const errorMsg = error.response?.data?.error?.message || error.message || 'Meta API creation failed';
      return {
        success: false,
        error: errorMsg,
        rawResponse: error.response?.data
      };
    }
  }

  async getCampaigns(accessToken: string, adAccountId: string): Promise<any[]> {
    try {
      const formattedAccountId = adAccountId.startsWith('act_') ? adAccountId : `act_${adAccountId}`;
      const response = await axios.get(
        `${this.graphApiUrl}/${formattedAccountId}/campaigns`,
        {
          params: {
            fields: 'id,name,objective,status,daily_budget,created_time',
            access_token: accessToken
          }
        }
      );
      return response.data.data || [];
    } catch (error: any) {
      console.error('Error fetching Meta campaigns:', error.response?.data || error.message);
      return [];
    }
  }
}
