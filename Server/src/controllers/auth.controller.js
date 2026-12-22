import { env } from '../config/env.js';
import { authService } from '../services/auth.service.js';
import { sendResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const setAuthCookies = (res, accessToken, refreshToken) => {
  const isProd = env.NODE_ENV === 'production';
  const cookieOpts = {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
  };
  res.cookie('scravix_access_token', accessToken, { ...cookieOpts, maxAge: 15 * 60 * 1000 });
  res.cookie('scravix_refresh_token', refreshToken, {
    ...cookieOpts,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

export const registerCustomer = asyncHandler(async (req, res) => {
  const result = await authService.registerCustomer(req.body, {
    userAgent: req.headers['user-agent'],
    ipAddress: req.ip,
  });
  setAuthCookies(res, result.accessToken, result.refreshToken);
  return sendResponse(res, 201, 'Customer registered successfully', result);
});

export const registerDealer = asyncHandler(async (req, res) => {
  const result = await authService.registerDealer(req.body, {
    userAgent: req.headers['user-agent'],
    ipAddress: req.ip,
  });
  setAuthCookies(res, result.accessToken, result.refreshToken);
  return sendResponse(res, 201, 'Dealer registered successfully', result);
});

export const login = asyncHandler(async (req, res) => {
  const result = await authService.login(req.body, {
    userAgent: req.headers['user-agent'],
    ipAddress: req.ip,
  });
  setAuthCookies(res, result.accessToken, result.refreshToken);
  return sendResponse(res, 200, 'Login successful', result);
});

export const refresh = asyncHandler(async (req, res) => {
  const rawToken = req.cookies?.scravix_refresh_token || req.body?.refreshToken;
  const tokens = await authService.refreshAccessToken(rawToken, {
    userAgent: req.headers['user-agent'],
    ipAddress: req.ip,
  });
  setAuthCookies(res, tokens.accessToken, tokens.refreshToken);
  return sendResponse(res, 200, 'Session refreshed', tokens);
});

export const logout = asyncHandler(async (req, res) => {
  const rawToken = req.cookies?.scravix_refresh_token || req.body?.refreshToken;
  await authService.logout(rawToken);
  res.clearCookie('scravix_access_token');
  res.clearCookie('scravix_refresh_token');
  return sendResponse(res, 200, 'Logged out successfully', {});
});

export const verifyOtp = asyncHandler(async (req, res) => {
  const data = await authService.verifyEmailOtp(req.body);
  return sendResponse(res, 200, 'Email verified successfully', data);
});

export const resendOtp = asyncHandler(async (req, res) => {
  const data = await authService.resendOtp(req.body);
  return sendResponse(res, 200, 'Verification code sent if account exists', data);
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const data = await authService.forgotPassword(req.body);
  return sendResponse(res, 200, 'If an account exists, a reset code has been sent', data);
});

export const resetPassword = asyncHandler(async (req, res) => {
  const data = await authService.resetPassword(req.body);
  return sendResponse(res, 200, 'Password reset successful', data);
});
