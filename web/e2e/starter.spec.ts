import { expect, test } from '@playwright/test';

test('checks deployment health from the landing page', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Starter web profile' })).toBeVisible();
  const check = page.getByRole('button', { name: 'Check service health' });
  await expect(check).toHaveCSS('min-height', '44px');
  await check.click();
  await expect(page.getByRole('status')).toHaveText('Service is healthy.');
});

test('offers a retry when the health endpoint is unavailable', async ({ page }) => {
  await page.route('**/api/health', (route) => route.fulfill({ status: 503 }));
  await page.goto('/');
  const check = page.getByRole('button', { name: 'Check service health' });
  await check.click();
  await expect(page.getByRole('status')).toHaveText('Could not confirm service health. Try again.');
  await page.unroute('**/api/health');
  await check.click();
  await expect(page.getByRole('status')).toHaveText('Service is healthy.');
});

test('serves the uncached health endpoint', async ({ request }) => {
  const response = await request.get('/api/health');

  expect(response.ok()).toBe(true);
  expect(response.headers()['cache-control']).toBe('no-store');
  expect(await response.json()).toEqual({ status: 'ok' });
});
