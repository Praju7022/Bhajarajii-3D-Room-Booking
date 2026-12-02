import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../server.js';
import Stay from '../models/Stay.js';
import { setupTestDB, teardownTestDB } from './testSetup.js';

describe('Stays API Tests', () => {
  let createdStayId = null;

  before(async () => {
    await setupTestDB();

    // Create a mock stay for testing
    const stay = await Stay.create({
      name: 'Test Riverside Haven',
      slug: `test-riverside-haven-${Date.now()}`,
      legacyId: `test-stay-${Date.now()}`,
      area: 'Thonburi, Bangkok',
      district: 'Thonburi',
      pricePerNight: 950,
      currency: 'USD',
      photo700: 'https://example.com/photo700.jpg',
      photo1400: 'https://example.com/photo1400.jpg',
      category: 'Villas',
      description: 'A serene test villa along the river.',
      maxGuests: 4,
      isActive: true,
    });
    createdStayId = stay._id.toString();
  });

  after(async () => {
    if (createdStayId) {
      await Stay.findByIdAndDelete(createdStayId);
    }
    await teardownTestDB();
  });

  test('GET /api/stays - Should retrieve active stays', async () => {
    const res = await request(app).get('/api/stays');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.ok(Array.isArray(res.body.data));
  });

  test('GET /api/stays/:id - Should retrieve stay by ID', async () => {
    const res = await request(app).get(`/api/stays/${createdStayId}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.name, 'Test Riverside Haven');
  });

  test('GET /api/stays?district=Thonburi - Should filter stays by district', async () => {
    const res = await request(app).get('/api/stays?district=Thonburi');
    assert.equal(res.status, 200);
    assert.ok(res.body.data.every((s) => s.district.toLowerCase() === 'thonburi'));
  });

  test('GET /api/stays?minPrice=500&maxPrice=1000 - Should filter by price', async () => {
    const res = await request(app).get('/api/stays?minPrice=500&maxPrice=1000');
    assert.equal(res.status, 200);
    assert.ok(res.body.data.every((s) => s.pricePerNight >= 500 && s.pricePerNight <= 1000));
  });

  test('GET /api/stays?guests=4 - Should filter by guests capacity', async () => {
    const res = await request(app).get('/api/stays?guests=4');
    assert.equal(res.status, 200);
    assert.ok(res.body.data.every((s) => s.maxGuests >= 4));
  });

  test('GET /api/stays/:id - Should return 404 for invalid/unknown stay ID', async () => {
    const res = await request(app).get('/api/stays/nonexistent-unknown-id');
    assert.equal(res.status, 404);
    assert.equal(res.body.success, false);
  });
});
