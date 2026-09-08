import { PrismaClient, Platform, CampaignStatus } from '@prisma/client';
import { encryptToken, decryptToken } from '../utils/crypto.js';
import { CanonicalCampaign } from '../types/campaign.js';

export class DBService {
  private static prisma = new PrismaClient();

  /**
   * Saves a newly created campaign and its targeting parameters to the database
   */
  public static async saveCampaign(
    adAccountId: string,
    canonicalCampaign: CanonicalCampaign,
    platformCampaignId?: string
  ) {
    try {
      const campaign = await this.prisma.campaign.create({
        data: {
          adAccountId,
          name: canonicalCampaign.name,
          objective: canonicalCampaign.objective,
          dailyBudget: canonicalCampaign.dailyBudget,
          status: CampaignStatus.ACTIVE,
          platformCampaignId: platformCampaignId || null,
          targeting: {
            create: {
              ageMin: canonicalCampaign.targeting.ageMin,
              ageMax: canonicalCampaign.targeting.ageMax,
              gender: canonicalCampaign.targeting.gender,
              locations: canonicalCampaign.targeting.locations,
              interests: canonicalCampaign.targeting.interests
            }
          }
        },
        include: {
          targeting: true
        }
      });
      return campaign;
    } catch (err: any) {
      console.warn('Database save warning (running in sandbox fallback):', err.message);
      return null;
    }
  }

  /**
   * Saves or updates connected ad account with AES-256 encrypted access token
   */
  public static async saveAdAccount(
    userId: string,
    platform: Platform,
    externalAccountId: string,
    accountName: string,
    plainAccessToken: string,
    plainRefreshToken?: string
  ) {
    try {
      const accessTokenEnc = encryptToken(plainAccessToken);
      const refreshTokenEnc = plainRefreshToken ? encryptToken(plainRefreshToken) : null;

      const account = await this.prisma.adAccount.upsert({
        where: {
          userId_platform_externalAccountId: {
            userId,
            platform,
            externalAccountId
          }
        },
        update: {
          accountName,
          accessTokenEnc,
          refreshTokenEnc,
          updatedAt: new Date()
        },
        create: {
          userId,
          platform,
          externalAccountId,
          accountName,
          accessTokenEnc,
          refreshTokenEnc
        }
      });

      return account;
    } catch (err: any) {
      console.warn('Ad account save warning:', err.message);
      return null;
    }
  }

  /**
   * Records an audit log entry for campaign changes or rules engine actions
   */
  public static async logAudit(userId: string, action: string, details: object, campaignId?: string) {
    try {
      return await this.prisma.auditLog.create({
        data: {
          userId,
          action,
          campaignId: campaignId || null,
          details: JSON.stringify(details)
        }
      });
    } catch (err: any) {
      console.warn('Audit logging warning:', err.message);
      return null;
    }
  }
}
