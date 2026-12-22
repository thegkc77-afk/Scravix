import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { sendEmail } from '../config/mail.js';
import { User } from '../models/User.js';
import { DealerProfile } from '../models/DealerProfile.js';
import { RefreshSession } from '../models/RefreshSession.js';
import { EmailVerification } from '../models/EmailVerification.js';
import { ApiError } from '../utils/ApiError.js';
import { recordAuditLog } from './audit.service.js';

const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

const signAccessToken = (user) =>
  jwt.sign({ sub: user._id.toString(), role: user.role }, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_EXPIRY,
  });

const signRefreshToken = (user) =>
  jwt.sign(
    { sub: user._id.toString(), jti: crypto.randomUUID() },
    env.JWT_REFRESH_SECRET,
    { expiresIn: env.JWT_REFRESH_EXPIRY }
  );

const issueSessionTokens = async (user, meta = {}) => {
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);

  await RefreshSession.create({
    userId: user._id,
    tokenHash: hashToken(refreshToken),
    userAgent: meta.userAgent || '',
    ipAddress: meta.ipAddress || '',
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  });

  return { accessToken, refreshToken };
};

const createAndSendOtp = async (user, purpose) => {
  const otp = String(crypto.randomInt(100000, 999999));
  const otpHash = await bcrypt.hash(otp, 10);

  await EmailVerification.updateMany(
    { userId: user._id, purpose, consumedAt: null },
    { $set: { consumedAt: new Date() } }
  );

  await EmailVerification.create({
    userId: user._id,
    email: user.email,
    purpose,
    otpHash,
    expiresAt: new Date(Date.now() + 10 * 60 * 1000),
  });

  await sendEmail({
    to: user.email,
    subject:
      purpose === 'verify_email'
        ? 'Scravix — Verify Your Email Address'
        : 'Scravix — Password Reset Verification Code',
    text: `Your Scravix verification code is ${otp}. It expires in 10 minutes.`,
    html: `<p>Your Scravix verification code is <strong>${otp}</strong>. It expires in 10 minutes.</p>`,
  });

  return env.NODE_ENV === 'test' ? otp : undefined;
};

export const authService = {
  async registerCustomer(payload, meta) {
    const existing = await User.findOne({ email: payload.email });
    if (existing) {
      throw new ApiError(409, 'An account with this email already exists');
    }

    const passwordHash = await User.hashPassword(payload.password);
    const user = await User.create({
      name: payload.name,
      email: payload.email,
      phone: payload.phone,
      passwordHash,
      role: 'customer',
    });

    const testOtp = await createAndSendOtp(user, 'verify_email');
    const tokens = await issueSessionTokens(user, meta);

    await recordAuditLog({
      actorId: user._id,
      actorRole: 'customer',
      action: 'CUSTOMER_REGISTERED',
      targetType: 'User',
      targetId: user._id,
      ipAddress: meta.ipAddress,
    });

    return {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isEmailVerified: user.isEmailVerified,
      },
      ...tokens,
      ...(testOtp ? { devOtp: testOtp } : {}),
    };
  },

  async registerDealer(payload, meta) {
    const existing = await User.findOne({ email: payload.email });
    if (existing) {
      throw new ApiError(409, 'An account with this email already exists');
    }
    if (payload.minQtyKg > payload.maxQtyKg) {
      throw new ApiError(400, 'Minimum quantity cannot exceed maximum quantity');
    }

    const passwordHash = await User.hashPassword(payload.password);
    const user = await User.create({
      name: payload.ownerName,
      email: payload.email,
      phone: payload.phone,
      passwordHash,
      role: 'dealer',
    });

    const dealer = await DealerProfile.create({
      userId: user._id,
      ownerName: payload.ownerName,
      businessName: payload.businessName,
      dealerType: payload.dealerType,
      email: payload.email,
      phone: payload.phone,
      address: payload.address,
      location: { type: 'Point', coordinates: payload.coordinates },
      serviceRadiusKm: payload.serviceRadiusKm,
      acceptedMaterialSlugs: payload.acceptedMaterialSlugs,
      minQtyKg: payload.minQtyKg,
      maxQtyKg: payload.maxQtyKg,
      pickupAvailable: payload.pickupAvailable,
      description: payload.description,
      verificationStatus: 'pending',
    });

    const testOtp = await createAndSendOtp(user, 'verify_email');
    const tokens = await issueSessionTokens(user, meta);

    await recordAuditLog({
      actorId: user._id,
      actorRole: 'dealer',
      action: 'DEALER_REGISTERED',
      targetType: 'DealerProfile',
      targetId: dealer._id,
      ipAddress: meta.ipAddress,
    });

    return {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isEmailVerified: user.isEmailVerified,
        dealerId: dealer._id,
      },
      dealer,
      ...tokens,
      ...(testOtp ? { devOtp: testOtp } : {}),
    };
  },

  async login({ email, password }, meta) {
    const user = await User.findOne({ email }).select('+passwordHash');
    if (!user || !(await user.comparePassword(password))) {
      throw new ApiError(401, 'Invalid email or password');
    }
    if (user.accountStatus === 'suspended') {
      throw new ApiError(403, 'Your account has been suspended');
    }

    user.lastLoginAt = new Date();
    await user.save();

    const dealer = user.role === 'dealer' ? await DealerProfile.findOne({ userId: user._id }) : null;
    const tokens = await issueSessionTokens(user, meta);

    return {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isEmailVerified: user.isEmailVerified,
        ...(dealer ? { dealerId: dealer._id, verificationStatus: dealer.verificationStatus } : {}),
      },
      ...tokens,
    };
  },

  async refreshAccessToken(rawRefreshToken, meta) {
    if (!rawRefreshToken) {
      throw new ApiError(401, 'Refresh token required');
    }
    let decoded;
    try {
      decoded = jwt.verify(rawRefreshToken, env.JWT_REFRESH_SECRET);
    } catch {
      throw new ApiError(401, 'Invalid or expired refresh token');
    }

    const tokenHash = hashToken(rawRefreshToken);
    const session = await RefreshSession.findOne({
      tokenHash,
      userId: decoded.sub,
      revokedAt: null,
    });

    if (!session || session.expiresAt < new Date()) {
      throw new ApiError(401, 'Refresh session expired or revoked');
    }

    // Rotate refresh token
    session.revokedAt = new Date();
    await session.save();

    const user = await User.findById(decoded.sub);
    if (!user || user.accountStatus === 'suspended') {
      throw new ApiError(403, 'Account unavailable');
    }

    return issueSessionTokens(user, meta);
  },

  async logout(rawRefreshToken) {
    if (rawRefreshToken) {
      await RefreshSession.updateOne(
        { tokenHash: hashToken(rawRefreshToken) },
        { $set: { revokedAt: new Date() } }
      );
    }
  },

  async verifyEmailOtp({ email, otp }) {
    const record = await EmailVerification.findOne({
      email,
      purpose: 'verify_email',
      consumedAt: null,
    }).sort({ createdAt: -1 });

    if (!record || record.expiresAt < new Date()) {
      throw new ApiError(400, 'Verification code is invalid or expired');
    }
    if (record.attempts >= 5) {
      throw new ApiError(429, 'Maximum verification attempts exceeded');
    }

    const valid = await bcrypt.compare(otp, record.otpHash);
    if (!valid) {
      record.attempts += 1;
      await record.save();
      throw new ApiError(400, 'Invalid verification code');
    }

    record.consumedAt = new Date();
    await record.save();

    await User.updateOne({ _id: record.userId }, { $set: { isEmailVerified: true } });
    return { verified: true };
  },

  async resendOtp({ email, purpose }) {
    const user = await User.findOne({ email });
    if (!user) {
      // Prevent account enumeration
      return { sent: true };
    }
    const recent = await EmailVerification.findOne({
      userId: user._id,
      purpose,
      consumedAt: null,
    }).sort({ createdAt: -1 });

    if (recent && Date.now() - recent.lastSentAt.getTime() < 30 * 1000 && env.NODE_ENV !== 'test') {
      throw new ApiError(429, 'Please wait 30 seconds before requesting another code');
    }

    await createAndSendOtp(user, purpose);
    return { sent: true };
  },

  async forgotPassword({ email }) {
    const user = await User.findOne({ email });
    if (!user) {
      return { sent: true };
    }
    const testOtp = await createAndSendOtp(user, 'reset_password');
    return { sent: true, ...(testOtp ? { devOtp: testOtp } : {}) };
  },

  async resetPassword({ email, otp, newPassword }) {
    const record = await EmailVerification.findOne({
      email,
      purpose: 'reset_password',
      consumedAt: null,
    }).sort({ createdAt: -1 });

    if (!record || record.expiresAt < new Date()) {
      throw new ApiError(400, 'Reset code is invalid or expired');
    }

    const valid = await bcrypt.compare(otp, record.otpHash);
    if (!valid) {
      record.attempts += 1;
      await record.save();
      throw new ApiError(400, 'Invalid reset code');
    }

    record.consumedAt = new Date();
    await record.save();

    const passwordHash = await User.hashPassword(newPassword);
    await User.updateOne({ _id: record.userId }, { $set: { passwordHash } });
    await RefreshSession.updateMany(
      { userId: record.userId, revokedAt: null },
      { $set: { revokedAt: new Date() } }
    );

    return { reset: true };
  },
};
