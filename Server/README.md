# Scravix Backend API (`/api/v1`)

Production-ready Node.js + Express + MongoDB + Socket.IO backend for the **Scravix** hyperlocal scrap marketplace.

## Setup & Installation

```bash
cd Server
npm install
cp .env.example .env
# Populate MONGODB_URI, JWT_ACCESS_SECRET, JWT_REFRESH_SECRET, CLIENT_URL, SMTP_*, CLOUDINARY_*
npm run seed   # Seeds initial ScrapCategory, ScrapMaterial, and FAQ items
npm run dev    # Starts development server with nodemon
```

## Testing

```bash
cd Server
npm test       # Runs Jest + Supertest against isolated mongodb-memory-server
```

## API & Swagger Documentation

- Health Check: `GET /api/v1/health`
- Swagger UI: `GET /api-docs`
- Postman Collection: `docs/Scravix.postman_collection.json`

## Key Database Indexes

- `DealerProfile.location`: `2dsphere` geospatial index for real straight-line distance matching.
- `ScrapRequest.pickupLocation`: `2dsphere` index.
- `Order.scrapRequestId` & `Order.offerId`: Unique indexes preventing simultaneous multiple offer acceptance.
- `Review.orderId`: Unique index preventing duplicate reviews per transaction.
- `EmailVerification.expiresAt` & `RefreshSession.expiresAt`: TTL indexes for automatic expiry cleanup.

## Security Controls Implemented

- `helmet` HTTP security headers & strict CORS (`CLIENT_URL` with credentials).
- Express Rate Limiting (`apiLimiter`, `authLimiter`, `publicFormLimiter`).
- Zod request validation & recursive NoSQL operator sanitization (`$` / `.` key stripping).
- `bcryptjs` password & OTP hashing; SHA-256 refresh token rotation with HTTP-only cookies.
- Server-enforced RBAC (`customer`, `dealer`, `admin`) — admin accounts cannot be registered publicly.
- Private verification document storage (`isPrivate: true`).
- Atomic offer acceptance & strict 10-stage Order state machine (`VALID_ORDER_TRANSITIONS`).

## Deployment (Render + MongoDB Atlas + Vercel)

1. **MongoDB Atlas (Free M0)**: Create cluster, whitelist Render outbound IPs or `0.0.0.0/0` with strong credentials, copy `MONGODB_URI`.
2. **Backend (Render Web Service)**:
   - Root Directory: `Server`
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Set `NODE_ENV=production`, `CLIENT_URL=https://<your-vercel-domain>`, and all secrets.
3. **Frontend (Vercel)**:
   - Root Directory: `Client`
   - Set `VITE_API_BASE_URL=https://<your-render-service>.onrender.com/api/v1`.

### Free-Tier Limitations & External Dependencies
- **Render Free Tier**: Spins down after 15 minutes of inactivity (cold starts ~30–50s); ephemeral filesystem means `CLOUDINARY_*` must be configured in production so uploaded images persist.
- **SMTP / Email**: Requires valid `SMTP_*` credentials in production; falls back to JSON transport preview in development/test.
- **Payments**: MVP records Cash / UPI / Bank Transfer references with mutual confirmation; live payment gateway integration is intentionally modular for future rollout.
