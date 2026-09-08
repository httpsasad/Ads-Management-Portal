import { AdPlatformFactory } from '../adapters/factory.js';
import { CanonicalCampaign, PlatformType } from '../types/campaign.js';

export interface BulkJobItem {
  id: string;
  platform: PlatformType;
  adAccountId: string;
  accessToken: string;
  campaign: CanonicalCampaign;
  status: 'QUEUED' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
  resultCampaignId?: string;
  error?: string;
}

export interface BulkBatchJob {
  batchId: string;
  totalJobs: number;
  completedJobs: number;
  failedJobs: number;
  status: 'PENDING' | 'RUNNING' | 'COMPLETED';
  items: BulkJobItem[];
  createdAt: Date;
}

export class BulkQueueService {
  private static batches: Map<string, BulkBatchJob> = new Map();

  /**
   * Submits a bulk campaign creation batch to the background processor queue
   */
  public static submitBulkBatch(items: Array<{ platform: PlatformType; adAccountId: string; accessToken: string; campaign: CanonicalCampaign }>): BulkBatchJob {
    const batchId = `batch_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    const jobItems: BulkJobItem[] = items.map((item, index) => ({
      id: `${batchId}_item_${index + 1}`,
      platform: item.platform,
      adAccountId: item.adAccountId,
      accessToken: item.accessToken,
      campaign: item.campaign,
      status: 'QUEUED'
    }));

    const batchJob: BulkBatchJob = {
      batchId,
      totalJobs: jobItems.length,
      completedJobs: 0,
      failedJobs: 0,
      status: 'PENDING',
      items: jobItems,
      createdAt: new Date()
    };

    this.batches.set(batchId, batchJob);

    // Trigger async processing in background thread
    setImmediate(() => this.processBatch(batchId));

    return batchJob;
  }

  public static getBatchStatus(batchId: string): BulkBatchJob | undefined {
    return this.batches.get(batchId);
  }

  private static async processBatch(batchId: string) {
    const batch = this.batches.get(batchId);
    if (!batch) return;

    batch.status = 'RUNNING';

    for (const item of batch.items) {
      item.status = 'PROCESSING';

      try {
        const adapter = AdPlatformFactory.getAdapter(item.platform);
        const result = await adapter.createCampaign(item.accessToken, item.adAccountId, item.campaign);

        if (result.success) {
          item.status = 'COMPLETED';
          item.resultCampaignId = result.platformCampaignId;
          batch.completedJobs++;
        } else {
          item.status = 'FAILED';
          item.error = result.error;
          batch.failedJobs++;
        }
      } catch (err: any) {
        item.status = 'FAILED';
        item.error = err.message;
        batch.failedJobs++;
      }

      // Small throttle to respect API rate limits
      await new Promise((resolve) => setTimeout(resolve, 200));
    }

    batch.status = 'COMPLETED';
  }
}
