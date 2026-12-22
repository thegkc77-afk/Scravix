import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { User } from '../src/models/User.js';
import { ScrapMaterial } from '../src/models/ScrapMaterial.js';
import { seedCatalog } from '../src/utils/seed.js';

let mongoServer;
let app;

let customerToken;
let dealer1Token;
let dealer1Id;
let dealer2Token;
let adminToken;
let ironMaterialId;
let scrapRequestId;
let offer1Id;
let offer2Id;
let orderId;
let transactionId;

beforeAll(async () => {
  process.env.NODE_ENV = 'test';
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
  await seedCatalog();
  app = createApp();

  const iron = await ScrapMaterial.findOne({ slug: 'iron' });
  ironMaterialId = iron._id.toString();

  // Create Admin directly in DB (never via public registration)
  const adminHash = await User.hashPassword('AdminPass123!');
  await User.create({
    name: 'Scravix Admin',
    email: 'admin@scravix.in',
    passwordHash: adminHash,
    role: 'admin',
    isEmailVerified: true,
  });
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongoServer) await mongoServer.stop();
});

describe('Scravix API Integration Suite', () => {
  test('1. Health check endpoint responds 200', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  test('2. Customer registration, email OTP verification, and login', async () => {
    const reg = await request(app).post('/api/v1/auth/register/customer').send({
      name: 'Amitabh Seller',
      email: 'amitabh@example.com',
      password: 'Password123!',
    });
    expect(reg.status).toBe(201);
    expect(reg.body.data.accessToken).toBeDefined();
    expect(reg.body.data.user.role).toBe('customer');

    const verify = await request(app).post('/api/v1/auth/verify-otp').send({
      email: 'amitabh@example.com',
      otp: reg.body.data.devOtp,
    });
    expect(verify.status).toBe(200);

    const login = await request(app).post('/api/v1/auth/login').send({
      email: 'amitabh@example.com',
      password: 'Password123!',
    });
    expect(login.status).toBe(200);
    customerToken = login.body.data.accessToken;
  });

  test('3. Invalid token & unauthorized role access are rejected', async () => {
    const invalidRes = await request(app)
      .get('/api/v1/users/me')
      .set('Authorization', 'Bearer invalid.jwt.token');
    expect(invalidRes.status).toBe(401);

    const forbiddenRes = await request(app)
      .get('/api/v1/admin/analytics')
      .set('Authorization', `Bearer ${customerToken}`);
    expect(forbiddenRes.status).toBe(403);
  });

  test('4. Dealer registration and Admin verification workflow', async () => {
    const d1 = await request(app).post('/api/v1/auth/register/dealer').send({
      ownerName: 'Rajesh Trader',
      businessName: 'Patliputra Metal Traders',
      dealerType: 'scrap_shop',
      email: 'dealer1@example.com',
      phone: '9876543210',
      password: 'Password123!',
      address: { locality: 'Kankarbagh', city: 'Patna', pincode: '800020' },
      coordinates: [85.1584, 25.6052],
      serviceRadiusKm: 15,
      acceptedMaterialSlugs: ['iron', 'copper', 'newspaper'],
      minQtyKg: 5,
      maxQtyKg: 500,
    });
    expect(d1.status).toBe(201);
    dealer1Token = d1.body.data.accessToken;
    dealer1Id = d1.body.data.dealer._id;

    const d2 = await request(app).post('/api/v1/auth/register/dealer').send({
      ownerName: 'Vikash Bulk',
      businessName: 'Magadh Bulk Hub',
      dealerType: 'bulk_dealer',
      email: 'dealer2@example.com',
      phone: '9876543211',
      password: 'Password123!',
      address: { locality: 'Zero Mile', city: 'Patna', pincode: '800007' },
      coordinates: [85.1742, 25.5819],
      serviceRadiusKm: 25,
      acceptedMaterialSlugs: ['iron', 'steel'],
      minQtyKg: 10,
      maxQtyKg: 500,
    });
    expect(d2.status).toBe(201);
    dealer2Token = d2.body.data.accessToken;
    const dealer2Id = d2.body.data.dealer._id;

    const adminLogin = await request(app).post('/api/v1/auth/login').send({
      email: 'admin@scravix.in',
      password: 'AdminPass123!',
    });
    adminToken = adminLogin.body.data.accessToken;

    const v1 = await request(app)
      .patch(`/api/v1/admin/dealers/${dealer1Id}/verify`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'approved', notes: 'Documents verified' });
    expect(v1.status).toBe(200);

    const v2 = await request(app)
      .patch(`/api/v1/admin/dealers/${dealer2Id}/verify`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'approved', notes: 'Documents verified' });
    expect(v2.status).toBe(200);
  });

  test('5. Geospatial dealer discovery returns real straight-line distances', async () => {
    const res = await request(app).get(
      '/api/v1/dealers?lat=25.5941&lng=85.1376&radiusKm=20&materialSlug=iron&quantityKg=40'
    );
    expect(res.status).toBe(200);
    expect(res.body.data.dealers.length).toBe(2);
    expect(res.body.data.dealers[0].distanceKm).toBeGreaterThan(0);
    expect(res.body.data.dealers[0].distanceType).toBe('straight_line_km');
  });

  test('6. Scrap request quantity validation rejects > 500 kg and creates valid request', async () => {
    const badReq = await request(app)
      .post('/api/v1/scrap-requests')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        title: 'Oversized Lot',
        items: [{ materialId: ironMaterialId, estimatedWeightKg: 600 }],
        pickupAddress: { street: 'Road 4', locality: 'Kankarbagh', city: 'Patna', pincode: '800020' },
        coordinates: [85.15, 25.60],
      });
    expect(badReq.status).toBe(400);

    const goodReq = await request(app)
      .post('/api/v1/scrap-requests')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        title: 'Renovation Iron Lot',
        items: [{ materialId: ironMaterialId, estimatedWeightKg: 50 }],
        pickupAddress: { street: 'Road 4', locality: 'Kankarbagh', city: 'Patna', pincode: '800020' },
        coordinates: [85.15, 25.60],
      });
    expect(goodReq.status).toBe(201);
    expect(goodReq.body.data.matchedDealersCount).toBe(2);
    scrapRequestId = goodReq.body.data.scrapRequest._id;
  });

  test('7. Offer submission and atomic simultaneous offer acceptance', async () => {
    const o1 = await request(app)
      .post('/api/v1/offers')
      .set('Authorization', `Bearer ${dealer1Token}`)
      .send({
        scrapRequestId,
        offeredRatePerKg: 32,
        pickupCharges: 0,
        pickupAvailability: 'Tomorrow 10 AM',
      });
    expect(o1.status).toBe(201);
    offer1Id = o1.body.data.offer._id;

    const o2 = await request(app)
      .post('/api/v1/offers')
      .set('Authorization', `Bearer ${dealer2Token}`)
      .send({
        scrapRequestId,
        offeredRatePerKg: 34,
        pickupCharges: 50,
        pickupAvailability: 'Tomorrow 12 PM',
      });
    expect(o2.status).toBe(201);
    offer2Id = o2.body.data.offer._id;

    // Simultaneous acceptance race test
    const [r1, r2] = await Promise.all([
      request(app)
        .post(`/api/v1/offers/${offer1Id}/accept`)
        .set('Authorization', `Bearer ${customerToken}`),
      request(app)
        .post(`/api/v1/offers/${offer2Id}/accept`)
        .set('Authorization', `Bearer ${customerToken}`),
    ]);

    const statuses = [r1.status, r2.status].sort();
    expect(statuses).toEqual([201, 409]);
    orderId = (r1.status === 201 ? r1 : r2).body.data.order._id;
  });

  test('8. Pickup scheduling, invalid status transition guard, weighing, payment & review', async () => {
    const pickup = await request(app)
      .post('/api/v1/pickups')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        orderId,
        scheduledDate: '2026-12-25',
        timeSlot: '10:00 AM - 12:00 PM',
      });
    expect(pickup.status).toBe(201);

    // Invalid jump straight to ORDER_COMPLETED must fail
    const badTransition = await request(app)
      .patch(`/api/v1/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${dealer1Token}`)
      .send({ status: 'ORDER_COMPLETED' });
    expect(badTransition.status).toBe(400);

    // Dealer submits weighing
    const weigh = await request(app)
      .post(`/api/v1/orders/${orderId}/weighing`)
      .set('Authorization', `Bearer ${dealer1Token}`)
      .send({
        actualWeights: [{ materialName: 'Iron', actualWeightKg: 52, finalRatePerKg: 32 }],
        pickupCharges: 0,
        revisionReason: 'Verified 2 kg extra on scale',
      });
    expect(weigh.status).toBe(200);
    expect(weigh.body.data.order.revisedNetPayment).toBe(1664);

    // Customer confirms weight
    const confirmWeight = await request(app)
      .post(`/api/v1/orders/${orderId}/confirm-weight`)
      .set('Authorization', `Bearer ${customerToken}`);
    expect(confirmWeight.status).toBe(200);

    // Dealer records payment
    const pay = await request(app)
      .post('/api/v1/transactions')
      .set('Authorization', `Bearer ${dealer1Token}`)
      .send({ orderId, paymentMethod: 'upi', paymentReference: 'UPI-123456' });
    expect(pay.status).toBe(201);
    transactionId = pay.body.data.transaction._id;

    // Customer confirms payment -> ORDER_COMPLETED
    const confirmPay = await request(app)
      .patch(`/api/v1/transactions/${transactionId}/confirm`)
      .set('Authorization', `Bearer ${customerToken}`);
    expect(confirmPay.status).toBe(200);
    expect(confirmPay.body.data.order.status).toBe('ORDER_COMPLETED');

    // Customer submits review (and duplicate review is blocked)
    const rev1 = await request(app)
      .post('/api/v1/reviews')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ orderId, rating: 5, description: 'Accurate digital scale weighing.' });
    expect(rev1.status).toBe(201);

    const rev2 = await request(app)
      .post('/api/v1/reviews')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ orderId, rating: 4, description: 'Duplicate review attempt' });
    expect(rev2.status).toBe(409);
  });

  test('9. Newsletter duplicate prevention & Contact form submission', async () => {
    const sub1 = await request(app).post('/api/v1/newsletter/subscribe').send({
      email: 'updates@example.com',
      consentGiven: true,
    });
    expect(sub1.status).toBe(201);

    const sub2 = await request(app).post('/api/v1/newsletter/subscribe').send({
      email: 'updates@example.com',
      consentGiven: true,
    });
    expect(sub2.status).toBe(409);

    const contact = await request(app).post('/api/v1/contact').send({
      name: 'Rohan',
      email: 'rohan@example.com',
      subject: 'Partnership',
      message: 'Interested in bulk scrap pickup.',
    });
    expect(contact.status).toBe(201);
  });
});
