/** Where the logged-in session of the test client is saved (gitignored). */
export const clientAuthFile = '.auth/client.json';

/** Credentials of the dedicated test account, from .env locally or GitHub secrets in CI. */
export function testUser() {
  const email = process.env.TEST_USER_EMAIL;
  const password = process.env.TEST_USER_PASSWORD;
  if (!email || !password) {
    throw new Error('Set TEST_USER_EMAIL and TEST_USER_PASSWORD (see .env.example).');
  }
  return { email, password };
}
