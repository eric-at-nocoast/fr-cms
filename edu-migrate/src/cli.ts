import { WebflowClient } from './webflow-client';
import { runPipeline } from './pipeline';
import path from 'path';

async function main() {
  const token = process.env.WEBFLOW_TOKEN;
  const siteId = process.env.WEBFLOW_SITE_ID;
  if (!token || !siteId) throw new Error('Set WEBFLOW_TOKEN and WEBFLOW_SITE_ID');
  const outDir =
    process.env.OUT_DIR ?? path.resolve(__dirname, '../../edu-cms/database/seeds/data/v1');
  const { counts } = await runPipeline(new WebflowClient(token), siteId, outDir);
  console.log('Migration complete:', counts);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
