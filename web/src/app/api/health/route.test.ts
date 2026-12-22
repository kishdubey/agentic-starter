import { expect, test } from 'vitest';
import { GET } from './route';

test('returns an uncached healthy response', async () => {
  const response = GET();

  expect(response.status).toBe(200);
  expect(response.headers.get('Cache-Control')).toBe('no-store');
  expect(await response.json()).toEqual({ status: 'ok' });
});
