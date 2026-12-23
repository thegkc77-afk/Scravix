import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  Mail,
  Lock,
  User,
  Store,
  ShieldCheck,
  AlertCircle,
  Eye,
  EyeOff,
  Loader2,
  ArrowRight,
  Leaf,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { BrandLogo } from '../components/common/BrandLogo';
import type { BuyerType, UserRole } from '../types';

type AuthMode =
  | 'login'
  | 'role'
  | 'signup-customer'
  | 'signup-dealer'
  | 'verify-email'
  | 'forgot-password'
  | 'reset-password';

export const AuthPage: React.FC = () => {
  const { mode } = useParams<{ mode?: string }>();
  const activeMode: AuthMode = (mode as AuthMode) || 'login';
  const navigate = useNavigate();
  const { loginAsRole, materials } = useMarketplace();

  const [role, setRole] = useState<UserRole>('customer');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [name, setName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [buyerType, setBuyerType] = useState<BuyerType>('Scrap Shop');
  const [minQty, setMinQty] = useState('5');
  const [maxQty, setMaxQty] = useState('500');
  const [selectedMats, setSelectedMats] = useState<string[]>(['newspaper', 'iron', 'copper']);
  const [otpCode, setOtpCode] = useState('');
  const [resendCount, setResendCount] = useState(0);

  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const simulateAsync = (fn: () => void) => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      fn();
    }, 350);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.includes('@') || password.length < 4) {
      setError('Please enter a valid email address and password (min 4 characters).');
      return;
    }
    simulateAsync(() => {
      loginAsRole(role);
      navigate(role === 'dealer' ? '/dealer' : role === 'admin' ? '/admin' : '/dashboard');
    });
  };

  const handleDemoQuickLogin = (demoRole: UserRole) => {
    loginAsRole(demoRole);
    navigate(demoRole === 'dealer' ? '/dealer' : demoRole === 'admin' ? '/admin' : '/dashboard');
  };

  const handleSignupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (activeMode === 'signup-dealer' && !businessName.trim()) {
      setError('Please enter your business or shop name.');
      return;
    }
    simulateAsync(() => navigate('/auth/verify-email'));
  };

  const handleVerifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (otpCode.trim().length < 4) {
      setError('Please enter the 6-digit verification code (any 4–6 digits in prototype).');
      return;
    }
    simulateAsync(() => handleDemoQuickLogin('customer'));
  };

  const toggleMat = (id: string) => {
    setSelectedMats((prev) =>
      prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]
    );
  };

  return (
    <div className="min-h-[calc(100vh-80px)] grid grid-cols-1 lg:grid-cols-12 bg-[#F8FAF9]">
      {/* Left: Clean Auth Form */}
      <div className="lg:col-span-6 flex items-center justify-center p-6 sm:p-10 lg:p-14 bg-white">
        <div className="w-full max-w-md space-y-6">
          <div className="space-y-2">
            <Link to="/" className="inline-block mb-2">
              <BrandLogo />
            </Link>
            <h1 className="text-[28px] sm:text-[32px] font-extrabold text-[#111827] leading-tight">
              {activeMode === 'login' && 'Welcome Back to Scravix'}
              {activeMode === 'role' && 'How Would You Like to Use Scravix?'}
              {(activeMode === 'signup-customer' || activeMode === 'signup-dealer') &&
                'Start Your Scravix Journey'}
              {activeMode === 'verify-email' && 'Verify Your Account'}
              {activeMode === 'forgot-password' && 'Forgot Password'}
              {activeMode === 'reset-password' && 'Reset Your Password'}
            </h1>
            <p className="text-sm text-[#64748B]">
              {activeMode === 'role'
                ? 'Choose your account type to get started.'
                : 'UI prototype authentication — no real credentials or sensitive data are stored.'}
            </p>
          </div>

          {error && (
            <div className="p-3.5 rounded-[12px] bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {statusMsg && (
            <div className="p-3.5 rounded-[12px] bg-[#DCFCE7] text-[#14532D] text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{statusMsg}</span>
            </div>
          )}

          {/* ROLE SELECTION */}
          {activeMode === 'role' && (
            <div className="space-y-4">
              <Link
                to="/auth/signup-customer"
                className="block p-5 rounded-[16px] border border-[#E2E8F0] hover:border-[#16A34A] bg-[#F8FAF9] hover:bg-[#DCFCE7]/30 transition-all"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-[12px] bg-[#DCFCE7] text-[#14532D] flex items-center justify-center shrink-0">
                      <User className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="font-bold text-base text-[#111827]">Customer</h2>
                      <p className="text-xs text-[#64748B] mt-0.5">
                        Sell scrap and compare dealer offers.
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#16A34A] mt-1" />
                </div>
              </Link>

              <Link
                to="/auth/signup-dealer"
                className="block p-5 rounded-[16px] border border-[#E2E8F0] hover:border-[#16A34A] bg-[#F8FAF9] hover:bg-[#DCFCE7]/30 transition-all"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-[12px] bg-[#DCFCE7] text-[#14532D] flex items-center justify-center shrink-0">
                      <Store className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="font-bold text-base text-[#111827]">Dealer</h2>
                      <p className="text-xs text-[#64748B] mt-0.5">
                        Discover scrap requests and manage collections.
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#16A34A] mt-1" />
                </div>
              </Link>

              <p className="text-center text-xs text-[#64748B] pt-2">
                Already have an account?{' '}
                <Link to="/auth/login" className="text-[#16A34A] font-semibold hover:underline">
                  Sign In
                </Link>
              </p>
            </div>
          )}

          {/* LOGIN */}
          {activeMode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#111827] mb-1.5">
                  Account Role
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'customer', label: 'Customer', icon: User },
                      { id: 'dealer', label: 'Dealer', icon: Store },
                      { id: 'admin', label: 'Admin', icon: ShieldCheck },
                    ] as const
                  ).map((r) => {
                    const Icon = r.icon;
                    return (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => setRole(r.id)}
                        className={`py-2.5 px-2 rounded-[12px] border text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                          role === r.id
                            ? 'bg-[#16A34A] text-white border-[#16A34A]'
                            : 'bg-[#F8FAF9] text-[#111827] border-[#E2E8F0]'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{r.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Email</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full pl-10 pr-3 py-2.5 rounded-[12px] border border-[#E2E8F0] text-sm"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <label className="text-xs font-semibold">Password</label>
                  <Link to="/auth/forgot-password" className="text-xs text-[#16A34A] hover:underline">
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-10 py-2.5 rounded-[12px] border border-[#E2E8F0] text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] cursor-pointer"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 rounded-[12px] bg-[#16A34A] hover:bg-[#14532D] text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{isLoading ? 'Signing In...' : 'Sign In'}</span>
              </button>

              <div className="pt-3 border-t border-[#E2E8F0] space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B] text-center">
                  Quick Prototype Access
                </p>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => handleDemoQuickLogin('customer')}
                    className="py-2 rounded-[12px] bg-[#F8FAF9] hover:bg-[#DCFCE7] border border-[#E2E8F0] text-xs font-semibold cursor-pointer"
                  >
                    Customer
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDemoQuickLogin('dealer')}
                    className="py-2 rounded-[12px] bg-[#F8FAF9] hover:bg-[#DCFCE7] border border-[#E2E8F0] text-xs font-semibold cursor-pointer"
                  >
                    Dealer
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDemoQuickLogin('admin')}
                    className="py-2 rounded-[12px] bg-[#F8FAF9] hover:bg-[#DCFCE7] border border-[#E2E8F0] text-xs font-semibold cursor-pointer"
                  >
                    Admin
                  </button>
                </div>
              </div>

              <p className="text-center text-xs text-[#64748B] pt-2">
                New to Scravix?{' '}
                <Link to="/auth/role" className="text-[#16A34A] font-semibold hover:underline">
                  Create an account
                </Link>
              </p>
            </form>
          )}

          {/* CUSTOMER SIGNUP */}
          {activeMode === 'signup-customer' && (
            <form onSubmit={handleSignupSubmit} className="space-y-4 text-sm">
              <div>
                <label className="block text-xs font-semibold mb-1">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full px-3.5 py-2.5 rounded-[12px] border border-[#E2E8F0]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 rounded-[12px] border border-[#E2E8F0]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full px-3.5 pr-10 py-2.5 rounded-[12px] border border-[#E2E8F0]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] cursor-pointer"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 rounded-[12px] bg-[#16A34A] text-white font-semibold cursor-pointer flex items-center justify-center gap-2"
              >
                {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Create Customer Account</span>
              </button>
              <p className="text-center text-xs text-[#64748B]">
                Want to register as a dealer instead?{' '}
                <Link to="/auth/signup-dealer" className="text-[#16A34A] font-semibold hover:underline">
                  Dealer Signup
                </Link>
              </p>
            </form>
          )}

          {/* DEALER SIGNUP */}
          {activeMode === 'signup-dealer' && (
            <form onSubmit={handleSignupSubmit} className="space-y-3.5 text-sm">
              <div>
                <label className="block text-xs font-semibold mb-1">Business / Shop Name</label>
                <input
                  type="text"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="Your scrap shop or business name"
                  className="w-full px-3.5 py-2.5 rounded-[12px] border border-[#E2E8F0]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Dealer Type</label>
                  <select
                    value={buyerType}
                    onChange={(e) => setBuyerType(e.target.value as BuyerType)}
                    className="w-full px-3 py-2.5 rounded-[12px] border border-[#E2E8F0] text-xs"
                  >
                    <option>Local Collector</option>
                    <option>Scrap Shop</option>
                    <option>Bulk Dealer</option>
                    <option>Recycler</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Business Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="shop@example.com"
                    className="w-full px-3 py-2.5 rounded-[12px] border border-[#E2E8F0] text-xs"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Min Qty (kg)</label>
                  <input
                    type="number"
                    value={minQty}
                    onChange={(e) => setMinQty(e.target.value)}
                    className="w-full px-3 py-2 rounded-[12px] border border-[#E2E8F0] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Max Capacity (kg)</label>
                  <input
                    type="number"
                    value={maxQty}
                    onChange={(e) => setMaxQty(e.target.value)}
                    className="w-full px-3 py-2 rounded-[12px] border border-[#E2E8F0] text-xs"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Password</label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full px-3.5 py-2.5 rounded-[12px] border border-[#E2E8F0]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">Accepted Materials</label>
                <div className="flex flex-wrap gap-1.5">
                  {materials.slice(0, 8).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => toggleMat(m.id)}
                      className={`px-2.5 py-1 rounded-[8px] text-[11px] font-semibold border cursor-pointer ${
                        selectedMats.includes(m.id)
                          ? 'bg-[#16A34A] text-white border-[#16A34A]'
                          : 'bg-[#F8FAF9] text-[#64748B] border-[#E2E8F0]'
                      }`}
                    >
                      {m.name}
                    </button>
                  ))}
                </div>
              </div>
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 rounded-[12px] bg-[#16A34A] text-white font-semibold cursor-pointer"
              >
                Register Dealer Business
              </button>
            </form>
          )}

          {/* ACCOUNT VERIFICATION */}
          {activeMode === 'verify-email' && (
            <form onSubmit={handleVerifySubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Verification Code</label>
                <input
                  type="text"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  placeholder="Enter 6-digit code"
                  className="w-full px-4 py-3 rounded-[12px] border border-[#E2E8F0] text-center tracking-widest font-bold text-lg"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-[12px] bg-[#16A34A] text-white text-sm font-semibold cursor-pointer"
              >
                Verify &amp; Continue
              </button>
              <div className="flex items-center justify-between text-xs text-[#64748B]">
                <button
                  type="button"
                  onClick={() => {
                    setResendCount((c) => c + 1);
                    setStatusMsg(`Verification code resent (${resendCount + 1}).`);
                  }}
                  className="text-[#16A34A] font-semibold hover:underline cursor-pointer"
                >
                  Resend verification code
                </button>
                <Link to="/auth/login" className="hover:underline">
                  Back to Login
                </Link>
              </div>
            </form>
          )}

          {/* FORGOT PASSWORD */}
          {activeMode === 'forgot-password' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!email.includes('@')) {
                  setError('Please enter a valid email address.');
                  return;
                }
                setError('');
                setStatusMsg('Password reset instructions simulated (Prototype).');
              }}
              className="space-y-4 text-sm"
            >
              <div>
                <label className="block text-xs font-semibold mb-1">Registered Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 rounded-[12px] border border-[#E2E8F0]"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-[12px] bg-[#16A34A] text-white font-semibold cursor-pointer"
              >
                Send Reset Link
              </button>
              <div className="text-center text-xs">
                <Link to="/auth/reset-password" className="text-[#16A34A] font-semibold hover:underline">
                  Proceed to Reset Password →
                </Link>
              </div>
            </form>
          )}

          {/* RESET PASSWORD */}
          {activeMode === 'reset-password' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (password.length < 6 || password !== confirmPassword) {
                  setError('Passwords must be at least 6 characters and match.');
                  return;
                }
                setError('');
                setStatusMsg('Password updated! You can now sign in.');
              }}
              className="space-y-4 text-sm"
            >
              <div>
                <label className="block text-xs font-semibold mb-1">New Password</label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter new password"
                  className="w-full px-3.5 py-2.5 rounded-[12px] border border-[#E2E8F0]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Confirm Password</label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                  className="w-full px-3.5 py-2.5 rounded-[12px] border border-[#E2E8F0]"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-[12px] bg-[#16A34A] text-white font-semibold cursor-pointer"
              >
                Update Password
              </button>
              <div className="text-center text-xs">
                <Link to="/auth/login" className="text-[#16A34A] font-semibold hover:underline">
                  Back to Sign In
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Right: Sustainability Brand Panel */}
      <div className="hidden lg:flex lg:col-span-6 bg-[#14532D] text-white p-14 flex-col justify-between relative overflow-hidden">
        <div className="relative z-10 space-y-4 max-w-lg">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-[12px] bg-white/10 text-[#DCFCE7] text-xs font-semibold">
            <Leaf className="w-4 h-4" /> Your Scrap. Your Price. Your Choice.
          </span>
          <h2 className="text-[36px] font-extrabold leading-[1.15]">
            Transparent Scrap Trading for Every Household and Business.
          </h2>
          <p className="text-sm text-white/80 leading-relaxed">
            List anything from 1 kg to 500 kg of recyclable materials, compare dealer offers side by side, and schedule verified digital-scale pickups.
          </p>
        </div>

        <div className="relative z-10 rounded-[16px] overflow-hidden border border-white/15 aspect-[16/10] mt-8">
          <img
            src="/images/hero-worker.jpg"
            alt="Scrap dealer weighing material on a traditional hanging balance at his shop"
            className="w-full h-full object-cover"
          />
        </div>
      </div>
    </div>
  );
};
