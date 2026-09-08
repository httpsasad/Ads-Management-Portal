import { BaseAdAdapter } from './base.adapter.js';
import { MetaAdAdapter } from './meta.adapter.js';
import { GoogleAdAdapter } from './google.adapter.js';
import { TikTokAdAdapter } from './tiktok.adapter.js';
import { PlatformType } from '../types/campaign.js';

export class AdPlatformFactory {
  private static adapters: Map<PlatformType, BaseAdAdapter> = new Map<PlatformType, BaseAdAdapter>([
    ['META', new MetaAdAdapter()],
    ['GOOGLE', new GoogleAdAdapter()],
    ['TIKTOK', new TikTokAdAdapter()]
  ]);

  public static getAdapter(platform: PlatformType): BaseAdAdapter {
    const adapter = this.adapters.get(platform);
    if (!adapter) {
      throw new Error(`Platform adapter for ${platform} is not implemented.`);
    }
    return adapter;
  }

  public static getSupportedPlatforms(): PlatformType[] {
    return Array.from(this.adapters.keys());
  }
}
