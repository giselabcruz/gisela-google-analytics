import type { Config } from '../config/config.ts';
import { DemoConnector } from './demo.connector.ts';
import { GoogleAdsConnector } from './google-ads.connector.ts';
import { LinkedInAdsConnector } from './linkedin-ads.connector.ts';
import { MetaAdsConnector } from './meta-ads.connector.ts';
import type { PlatformConnector } from './platform-connector.ts';

/** Cada plataforma usa su API real si tiene credenciales; si no, datos de demostración. */
export function createConnectors({ google, meta, linkedin }: Config): PlatformConnector[] {
  return [
    google ? new GoogleAdsConnector(google) : new DemoConnector('google'),
    meta ? new MetaAdsConnector(meta) : new DemoConnector('meta'),
    linkedin ? new LinkedInAdsConnector(linkedin) : new DemoConnector('linkedin'),
  ];
}
