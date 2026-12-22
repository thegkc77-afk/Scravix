import { z } from 'zod';
import { DEALER_TYPES } from '../constants/enums.js';

export const registerCustomerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().toLowerCase(),
  phone: z.string().trim().optional().default(''),
  password: z.string().min(6).max(128),
});

export const registerDealerSchema = z.object({
  ownerName: z.string().trim().min(2).max(100),
  businessName: z.string().trim().min(2).max(150),
  dealerType: z.enum(DEALER_TYPES),
  email: z.string().trim().email().toLowerCase(),
  phone: z.string().trim().min(8).max(20),
  password: z.string().min(6).max(128),
  address: z.object({
    street: z.string().optional().default(''),
    locality: z.string().trim().min(2),
    city: z.string().trim().min(2),
    state: z.string().optional().default('Bihar'),
    pincode: z.string().regex(/^\d{6}$/, 'PIN code must be 6 digits'),
  }),
  coordinates: z
    .tuple([z.number().min(-180).max(180), z.number().min(-90).max(90)])
    .default([85.1376, 25.5941]),
  serviceRadiusKm: z.coerce.number().min(1).max(100).default(10),
  acceptedMaterialSlugs: z.array(z.string()).min(1).default(['newspaper', 'iron']),
  minQtyKg: z.coerce.number().min(1).default(1),
  maxQtyKg: z.coerce.number().min(1).max(5000).default(500),
  pickupAvailable: z.boolean().default(true),
  description: z.string().optional().default(''),
});

export const loginSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(1),
});

export const verifyOtpSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  otp: z.string().trim().min(4).max(8),
});

export const resendOtpSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  purpose: z.enum(['verify_email', 'reset_password']).default('verify_email'),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
});

export const resetPasswordSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  otp: z.string().trim().min(4).max(8),
  newPassword: z.string().min(6).max(128),
});
