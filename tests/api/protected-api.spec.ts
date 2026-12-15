import { test, expect } from '@playwright/test';

const privateEndpoints = [
  '/api/cloud-sync',
  '/api/coaching/me',
  '/api/coaching/relationships',
  '/api/community/notifications',
];

test.describe('Private data requires authentication', () => {
  for (const endpoint of privateEndpoints) {
    test(`GET ${endpoint} returns 401 without a session`, async ({ request }) => {
      const response = await request.get(endpoint);
      expect(response.status()).toBe(401);
      expect(await response.json()).toEqual({ error: 'Authentication required.' });
    });
  }
});
