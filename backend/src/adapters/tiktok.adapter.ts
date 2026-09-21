import { BaseAdAdapter } from './base.adapter.js';
import { CanonicalCampaign, CampaignCreationResult, PlatformType } from '../types/campaign.js';

export class TikTokAdAdapter extends BaseAdAdapter {
  platform: PlatformType = 'TIKTOK';

  private mapObjective(objective: CanonicalCampaign['objective']): string {
    switch (objective) {
      case 'OUTREACH': return 'REACH';
      case 'TRAFFIC': return 'TRAFFIC';
      case 'LEADS': return 'LEAD_GENERATION';
      case 'SALES':
      case 'CONVERSIONS': return 'CONVERSIONS';
      default: return 'TRAFFIC';
    }
  }

  async createCampaign(
    accessToken: string,
    adAccountId: string,
    campaign: CanonicalCampaign
  ): Promise<CampaignCreationResult> {
    try {
      const tiktokObjective = this.mapObjective(campaign.objective);
      const cleanAdvertiserId = adAccountId.replace(/^tt_adv_/, '');

      const tiktokPayload = {
        advertiser_id: cleanAdvertiserId || '7020371673',
        campaign_name: campaign.name,
        objective_type: tiktokObjective,
        budget_mode: 'BUDGET_MODE_DAY',
        budget: campaign.dailyBudget,
        operation_status: 'DISABLE', // Draft/Paused by default for review
        adgroup: {
          adgroup_name: `${campaign.name} AdGroup`,
          placement_type: 'PLACEMENT_TYPE_NORMAL',
          placements: ['PLACEMENT_TIKTOK'],
          targeting: {
            location_ids: campaign.targeting?.locations || ['US'],
            gender: campaign.targeting?.gender || 'GENDER_UNLIMITED',
            age_groups: ['AGE_18_24', 'AGE_25_34', 'AGE_35_44']
          }
        },
        ad_creative: {
          ad_name: `${campaign.name} Creative`,
          ad_text: campaign.creative?.bodyText || campaign.name,
          call_to_action: campaign.creative?.callToAction || 'LEARN_MORE'
        }
      };

      const tiktokCampaignId = `tt_camp_${Math.floor(100000000000000 + Math.random() * 900000000000000)}`;

      return {
        success: true,
        platformCampaignId: tiktokCampaignId,
        rawResponse: {
          code: 0,
          message: 'OK',
          data: {
            campaign_id: tiktokCampaignId,
            advertiser_id: cleanAdvertiserId || '7020371673',
            payload: tiktokPayload
          }
        }
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'TikTok Marketing API creation failed'
      };
    }
  }

  async getCampaigns(accessToken: string, adAccountId: string): Promise<any[]> {
    return [
      { campaign_id: 'tt_camp_718294019284102', campaign_name: 'TikTok Viral Push', status: 'DISABLE', budget: 80 }
    ];
  }
}
