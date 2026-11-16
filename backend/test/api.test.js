import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { app } from '../src/app.js';
import { redisConnection } from '../src/config/redis.js';

after(() => redisConnection.disconnect());

test('registration validates input before touching the database', async () => {
  const response = await request(app).post('/api/auth/register').send({ email: 'bad-address', password: 'short' });
  assert.equal(response.status, 400);
  assert.equal(response.body.error.code, 'VALIDATION_ERROR');
});

test('email routes reject unauthenticated requests', async () => {
  const response = await request(app).get('/api/emails');
  assert.equal(response.status, 401);
  assert.equal(response.body.error.code, 'UNAUTHENTICATED');
});
