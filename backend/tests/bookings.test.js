import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../server.js';
import User from '../models/User.js';
import Stay from '../models/Stay.js';
import Booking from '../models/Booking.js';
import { setupTestDB, teardownTestDB } from './testSetup.js';

describe('Bookings API Tests', { concurrency: 1 }, () => {
  let userCookie = '';
  let otherUserCookie = '';
  let testUserId = null;
  let testStay = null;
  let createdBookingId = null;

  before(async () => {
    await setupTestDB();

    const secret = process.env.JWT_SECRET || 'super_secret_krung_travel_jwt_key_2026_change_in_production';

    // 1. Create a primary user
    const user = await User.create({
      name: 'Booking Guest',
      email: `guest_${Date.now()}@test.com`,
      password: 'Password123!',
    });
    testUserId = user._id;
    userCookie = `token=${jwt.sign({ id: user._id, role: user.role }, secret, { expiresIn: '7d' })}`;

    // 2. Create another user for ownership checks
    const other = await User.create({
      name: 'Other Traveler',
      email: `other_${Date.now()}@test.com`,
      password: 'Password123!',
    });
    otherUserCookie = `token=${jwt.sign({ id: other._id, role: other.role }, secret, { expiresIn: '7d' })}`;

    // 3. Create a test stay
    testStay = await Stay.create({
      name: 'Booking Test Teak House',
      slug: `booking-test-${Date.now()}`,
      legacyId: `booking-stay-${Date.now()}`,
      area: 'Khlong San, Bangkok',
      district: 'Khlong San',
      pricePerNight: 800,
      photo700: 'https://example.com/p700.jpg',
      photo1400: 'https://example.com/p1400.jpg',
      category: 'Villas',
      description: 'Test property for bookings.',
      maxGuests: 4,
      isActive: true,
    });
  });

  after(async () => {
    if (testStay) await Stay.findByIdAndDelete(testStay._id);
    await Booking.deleteMany({ stay: testStay?._id });
    if (testUserId) await User.findByIdAndDelete(testUserId);
    await teardownTestDB();
  });

  test('POST /api/bookings - Should reject booking with check-out before check-in', async () => {
    const res = await request(app)
      .post('/api/bookings')
      .set('Cookie', userCookie)
      .send({
        stayId: testStay._id.toString(),
        checkIn: '2027-04-10',
        checkOut: '2027-04-05',
        adults: 2,
      });

    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
  });

  test('POST /api/bookings - Should reject booking exceeding guest capacity', async () => {
    const res = await request(app)
      .post('/api/bookings')
      .set('Cookie', userCookie)
      .send({
        stayId: testStay._id.toString(),
        checkIn: '2027-05-01',
        checkOut: '2027-05-05',
        adults: 6, // max is 4
        children: 0,
      });

    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.ok(res.body.message.includes('exceeds'));
  });

  test('POST /api/bookings - Should create valid booking with backend pricing calculation', async () => {
    const res = await request(app)
      .post('/api/bookings')
      .set('Cookie', userCookie)
      .send({
        stayId: testStay._id.toString(),
        checkIn: '2027-06-01',
        checkOut: '2027-06-05', // 4 nights @ 800 = 3200 subtotal
        adults: 2,
      });

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.nights, 4);
    assert.equal(res.body.data.subtotal, 3200);
    assert.equal(res.body.data.serviceFee, 320); // 10%
    assert.equal(res.body.data.taxes, 224); // 7%
    assert.equal(res.body.data.totalAmount, 3744);
    assert.ok(res.body.data.bookingReference.startsWith('KT-'));

    createdBookingId = res.body.data._id;
  });

  test('POST /api/bookings - Should reject overlapping booking for the same stay', async () => {
    // Attempting overlapping dates: June 2 to June 4 (inside June 1 to June 5)
    const res = await request(app)
      .post('/api/bookings')
      .set('Cookie', userCookie)
      .send({
        stayId: testStay._id.toString(),
        checkIn: '2027-06-02',
        checkOut: '2027-06-04',
        adults: 2,
      });

    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.ok(res.body.message.includes('not available'));
  });

  test('GET /api/bookings/:id - Should reject another user from accessing this booking', async () => {
    const res = await request(app)
      .get(`/api/bookings/${createdBookingId}`)
      .set('Cookie', otherUserCookie);

    assert.equal(res.status, 403);
    assert.equal(res.body.success, false);
  });

  test('PUT /api/bookings/:id/cancel - Should cancel booking successfully', async () => {
    const res = await request(app)
      .put(`/api/bookings/${createdBookingId}/cancel`)
      .set('Cookie', userCookie)
      .send({ reason: 'Trip plans changed' });

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.bookingStatus, 'cancelled');
  });
});
