import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from './config/config.ts';
import { createConnectors } from './connectors/registry.ts';
import { createApp } from './http/app.ts';
import { DashboardService } from './services/dashboard.service.ts';

// Se carga aquí y no con `--env-file`, que falla en modo `--watch` si no existe el archivo.
const envFile = fileURLToPath(new URL('../.env', import.meta.url));
if (existsSync(envFile)) process.loadEnvFile(envFile);

const config = loadConfig(process.env);
const connectors = createConnectors(config);

createApp(new DashboardService(connectors, config.currency)).listen(
  config.port,
  config.host,
  () => {
    console.log(`API en http://${config.host}:${config.port}`);
    for (const { platform, source } of connectors) {
      console.log(`  ${platform}: ${source === 'live' ? 'API real' : 'demostración'}`);
    }
  },
);
