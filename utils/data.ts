import { randomUUID } from 'node:crypto';

/** An address that never belongs to a real account (example.com is reserved by RFC 2606). */
export const uniqueEmail = (prefix = 'qa-e2e') => `${prefix}+${randomUUID().slice(0, 8)}@example.com`;
