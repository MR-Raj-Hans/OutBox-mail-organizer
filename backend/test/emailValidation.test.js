import test from 'node:test';
import assert from 'node:assert/strict';
import { listEmailsSchema, scheduleEmailSchema } from '../src/validators/email.js';

test('email schedule requires a valid recipient, subject, body, and offset timestamp', () => {
  const valid = scheduleEmailSchema.safeParse({ to: 'reader@example.com', subject: 'A note', bodyHtml: '<p>Hello</p>', scheduledAt: '2030-01-01T12:00:00.000Z' });
  assert.equal(valid.success, true);
  const invalid = scheduleEmailSchema.safeParse({ to: 'bad-address', subject: '', bodyHtml: '', scheduledAt: 'tomorrow' });
  assert.equal(invalid.success, false);
});

test('email list query applies bounded pagination defaults', () => {
  const parsed = listEmailsSchema.parse({ page: '2', limit: '25', sort: 'to', order: 'asc' });
  assert.deepEqual(parsed, { page: 2, limit: 25, sort: 'to', order: 'asc' });
  assert.equal(listEmailsSchema.safeParse({ limit: '500' }).success, false);
});
