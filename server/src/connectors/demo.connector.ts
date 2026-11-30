import type { Campaign, DateRange, PlatformId } from '../../../shared/contract.ts';
import { demoCampaigns } from '../../../shared/demo-data.ts';
import type { PlatformConnector } from './platform-connector.ts';

export class DemoConnector implements PlatformConnector {
  readonly source = 'demo';
  readonly platform: PlatformId;

  constructor(platform: PlatformId) {
    this.platform = platform;
  }

  async fetchCampaigns(range: DateRange): Promise<Campaign[]> {
    return demoCampaigns(this.platform, range);
  }
}
