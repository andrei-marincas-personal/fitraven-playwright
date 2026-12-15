import { test, expect } from '@playwright/test';

const origin = new URL(process.env.BASE_URL ?? 'https://fitraven.app').origin;

test.describe('App version', () => {
  test('GET /api/app-version returns the deployed build, never cached @smoke', async ({ request }) => {
    const response = await request.get('/api/app-version');
    expect(response.status()).toBe(200);
    expect(response.headers()['cache-control']).toContain('no-store');
    const body = await response.json();
    expect(body.version).toEqual(expect.any(String));
    expect(Number.isNaN(Date.parse(body.version))).toBe(false);
  });
});

test.describe('Session', () => {
  test('POST /api/auth/session without a token is unauthenticated', async ({ request }) => {
    const response = await request.post('/api/auth/session', { data: {} });
    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({ authenticated: false });
  });
});

test.describe('Password sign-in', () => {
  test('rejects a request without a same-origin Origin header (CSRF protection)', async ({ request }) => {
    const response = await request.post('/api/auth/password-auth', {
      headers: { origin: 'https://evil.example' },
      data: { email: 'qa-e2e@example.com', password: 'x', mode: 'login' },
    });
    expect(response.status()).toBe(403);
  });

  test('rejects missing credentials with 400', async ({ request }) => {
    const response = await request.post('/api/auth/password-auth', {
      headers: { origin },
      data: { mode: 'login' },
    });
    expect(response.status()).toBe(400);
    expect(await response.json()).toMatchObject({ error: 'Missing identity credentials.' });
  });

  test('rejects an unknown mode with 400', async ({ request }) => {
    const response = await request.post('/api/auth/password-auth', {
      headers: { origin },
      data: { email: 'qa-e2e@example.com', password: 'x', mode: 'admin' },
    });
    expect(response.status()).toBe(400);
  });
});

test.describe('Contact API validation', () => {
  const valid = { name: 'QA Automation', email: 'qa-e2e@example.com', topic: '', message: 'Automated validation check.' };

  // Every case fails validation before anything is stored or emailed.
  const cases = [
    { title: 'name too short', body: { ...valid, name: 'Q' }, error: 'Enter your name.' },
    { title: 'invalid email', body: { ...valid, email: 'not-an-email' }, error: 'Enter a valid email so we can answer.' },
    { title: 'unknown topic', body: { ...valid, topic: 'not-a-topic' }, error: 'Pick a topic.' },
  ];

  for (const { title, body, error } of cases) {
    test(`returns 400 for ${title}`, async ({ request }) => {
      const response = await request.post('/api/contact', { data: body });
      expect(response.status()).toBe(400);
      expect(await response.json()).toEqual({ error });
    });
  }
});

test('unknown pages return 404', async ({ request }) => {
  const response = await request.get('/this-page-does-not-exist');
  expect(response.status()).toBe(404);
});
