import { test as base } from '@playwright/test';

export { expect } from '@playwright/test';

export const test = base.extend({
  baseURL: async ({ baseURL }, use) => {
    await use(process.env.STARTER_E2E_ORIGIN ?? baseURL);
  },
});
