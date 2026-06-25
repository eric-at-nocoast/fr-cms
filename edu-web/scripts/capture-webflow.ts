// edu-web/scripts/capture-webflow.ts
// Captures live Webflow pages for side-by-side spot-check. Run with: npx playwright ... (see step 5)
import { chromium } from '@playwright/test';

const PAGES: Record<string, string> = {
  'crop-insurance-101': 'https://www.farmraise.com/crop-insurance/crop-insurance-101',
  'elap-101': 'https://www.farmraise.com/disaster-assistance/elap-101',
  'usda-urban-farming-resources':
    'https://www.farmraise.com/urban-agriculture/usda-urban-farming-resources',
  'navigating-city-regulations':
    'https://www.farmraise.com/urban-agriculture/navigating-city-regulations',
};

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  for (const [slug, url] of Object.entries(PAGES)) {
    try {
      await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
      await page.screenshot({ path: `e2e/__screenshots__/webflow-${slug}.png`, fullPage: true });
      console.log('captured', slug);
    } catch (e) {
      console.warn('skip (page may have changed/unreachable):', slug, String(e));
    }
  }
  await browser.close();
})();
