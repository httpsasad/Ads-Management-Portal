import { AdPlatformFactory } from '../adapters/factory.js';
import { DBService } from './db.service.js';
import { CanonicalCampaign, PlatformType } from '../types/campaign.js';

export interface BullQueueJob {
  id: string;
  platform: PlatformType;
  adAccountId: string;
  accessToken: string;
  campaign: CanonicalCampaign;
  attempts: number;
  maxAttempts: number;
  status: 'WAITING' | 'ACTIVE' | 'COMPLETED' | 'FAILED';
  resultCampaignId?: string;
  error?: string;
}

export class BullMQQueueEngine {
  private static queue: BullQueueJob[] = [];
  private static activeWorkers = 0;
  private static MAX_CONCURRENT_WORKERS = 5;

  /**
   * Adds jobs to the distributed queue pipeline
   */
  public static addBulkJobs(
    items: Array<{ platform: PlatformType; adAccountId: string; accessToken: string; campaign: CanonicalCampaign }>
  ): BullQueueJob[] {
    const newJobs: BullQueueJob[] = items.map((item, i) => ({
      id: `job_bull_${Date.now()}_${i + 1}`,
      platform: item.platform,
      adAccountId: item.adAccountId,
      accessToken: item.accessToken,
      campaign: item.campaign,
      attempts: 0,
      maxAttempts: 3,
      status: 'WAITING'
    }));

    this.queue.push(...newJobs);
    this.triggerWorkers();
    return newJobs;
  }

  public static getQueueStats() {
    return {
      waiting: this.queue.filter((j) => j.status === 'WAITING').length,
      active: this.queue.filter((j) => j.status === 'ACTIVE').length,
      completed: this.queue.filter((j) => j.status === 'COMPLETED').length,
      failed: this.queue.filter((j) => j.status === 'FAILED').length,
      total: this.queue.length
    };
  }

  private static triggerWorkers() {
    while (this.activeWorkers < this.MAX_CONCURRENT_WORKERS) {
      const job = this.queue.find((j) => j.status === 'WAITING');
      if (!job) break;

      this.activeWorkers++;
      job.status = 'ACTIVE';

      this.processJob(job).finally(() => {
        this.activeWorkers--;
        this.triggerWorkers();
      });
    }
  }

  private static async processJob(job: BullQueueJob) {
    job.attempts++;
    try {
      const adapter = AdPlatformFactory.getAdapter(job.platform);
      const result = await adapter.createCampaign(job.accessToken, job.adAccountId, job.campaign);

      if (result.success) {
        job.status = 'COMPLETED';
        job.resultCampaignId = result.platformCampaignId;

        // Persist to Database & Audit Log
        await DBService.saveCampaign(job.adAccountId, job.campaign, result.platformCampaignId);
      } else {
        if (job.attempts < job.maxAttempts) {
          job.status = 'WAITING'; // Re-queue for retry with backoff
          await new Promise((resolve) => setTimeout(resolve, 500 * Math.pow(2, job.attempts)));
        } else {
          job.status = 'FAILED';
          job.error = result.error;
        }
      }
    } catch (err: any) {
      if (job.attempts < job.maxAttempts) {
        job.status = 'WAITING';
      } else {
        job.status = 'FAILED';
        job.error = err.message;
      }
    }
  }
}
