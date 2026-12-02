import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../server.js';
import User from '../models/User.js';
import { setupTestDB, teardownTestDB } from './testSetup.js';

describe('Auth API Tests', () => {
  const testUser = {
    name: 'Traveler Test',
    email: `traveler_${Date.now()}@test.com`,
    password: 'Password123!',
  };

  let userCookie = '';

  before(async () => {
    await setupTestDB();
  });

  after(async () => {
    await User.deleteMany({ email: testUser.email });
    await teardownTestDB();
  });

  test('POST /api/auth/register - Should register a new user and set cookie', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send(testUser);

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.user.email, testUser.email.toLowerCase());
    assert.equal(res.body.data.user.password, undefined);

    const cookies = res.headers['set-cookie'];
    assert.ok(cookies, 'Cookie should be set');
    assert.ok(cookies.some((c) => c.includes('token=')), 'Token cookie should be present');
  });

  test('POST /api/auth/register - Should reject duplicate email registration', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send(testUser);

    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.ok(res.body.message.includes('already exists'));
  });

  test('POST /api/auth/login - Should login with correct credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: testUser.email,
        password: testUser.password,
      });

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.user.name, testUser.name);

    const cookies = res.headers['set-cookie'];
    const raw = cookies.find((c) => c.startsWith('token='));
    userCookie = raw ? raw.split(';')[0] : '';
    assert.ok(userCookie);
  });

  test('POST /api/auth/login - Should reject incorrect password', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: testUser.email,
        password: 'WrongPassword!',
      });

    assert.equal(res.status, 401);
    assert.equal(res.body.success, false);
  });

  test('GET /api/auth/me - Should reject access without token', async () => {
    const res = await request(app).get('/api/auth/me');
    assert.equal(res.status, 401);
    assert.equal(res.body.success, false);
  });

  test('GET /api/auth/me - Should allow access with valid token cookie', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Cookie', userCookie);

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.user.email, testUser.email.toLowerCase());
  });

  test('GET /api/admin/dashboard - Should reject normal user from admin route', async () => {
    const res = await request(app)
      .get('/api/admin/dashboard')
      .set('Cookie', userCookie);

    assert.equal(res.status, 403);
    assert.equal(res.body.success, false);
  });

  test('POST /api/auth/logout - Should clear token cookie', async () => {
    const res = await request(app).post('/api/auth/logout');
    assert.equal(res.status, 200);
    const cookies = res.headers['set-cookie'];
    assert.ok(cookies.some((c) => c.includes('token=;')));
  });
});
