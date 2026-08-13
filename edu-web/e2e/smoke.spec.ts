import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('gov banner + home render', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText(/official website of the United States government/i)).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Education Hub' })).toBeVisible();
});

test('seeded crop-insurance-101 renders blocks + breadcrumbs', async ({ page }) => {
  await page.goto('/crop-insurance/crop-insurance-101');
  await expect(page.getByRole('heading', { name: 'Crop Insurance 101', level: 1 })).toBeVisible();
  await expect(page.getByText('Federal crop insurance is administered by USDA RMA.')).toBeVisible();
  await expect(page.getByText('Government-Backed')).toBeVisible();
  await expect(page.getByRole('table')).toBeVisible();
  await expect(page.getByTestId('embed-placeholder')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Crop Insurance' })).toBeVisible();
});

test('updates feed lists newest first', async ({ page }) => {
  await page.goto('/updates');
  const headings = page.locator('h2');
  await expect(headings.first()).toHaveText('RMA expands WFRP eligibility');
});

test('crop-insurance-101 has no critical accessibility violations', async ({ page }) => {
  await page.goto('/crop-insurance/crop-insurance-101');
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
  const serious = results.violations.filter(
    (v) => v.impact === 'critical' || v.impact === 'serious'
  );
  expect(serious).toEqual([]);
});
