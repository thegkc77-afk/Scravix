import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2, Mail, Lock, User, Store, ShieldCheck, AlertCircle } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { BrandLogo } from '../components/common/BrandLogo';
import type { BuyerType, UserRole } from '../types';

type AuthMode =
  | 'login'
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
  const [name, setName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [buyerType, setBuyerType] = useState<BuyerType>('Scrap Shop');
  const [minQty, setMinQty] = useState('5');
  const [maxQty, setMaxQty] = useState('500');
  const [selectedMats, setSelectedMats] = useState<string[]>(['newspaper', 'iron', 'copper']);
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.includes('@') || password.length < 4) {
      setError('Please enter a valid email address and password (min 4 characters).');
      return;
    }
    loginAsRole(role);
    navigate(role === 'dealer' ? '/dealer' : role === 'admin' ? '/admin' : '/dashboard');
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
    if (activeMode === 'signup-dealer' && !businessName.trim()) {
      setError('Please enter your business or shop name.');
      return;
    }
    navigate('/auth/verify-email');
  };

  const toggleMat = (id: string) => {
    setSelectedMats((prev) =>
      prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]
    );
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 bg-[#F7F8F3]">
      <div className="w-full max-w-md bg-white border border-[#DFE5DE] rounded-[12px] p-6 sm:p-8 space-y-6 shadow-xs">
        <div className="flex flex-col items-center text-center space-y-2">
          <BrandLogo />
          <h1 className="font-heading text-xl font-bold text-[#15231B] pt-2">
            {activeMode === 'login' && 'Sign in to Scravix'}
            {activeMode === 'signup-customer' && 'Create Customer Account'}
            {activeMode === 'signup-dealer' && 'Register as a Scrap Buyer'}
            {activeMode === 'verify-email' && 'Verify Your Email'}
            {activeMode === 'forgot-password' && 'Forgot Password'}
            {activeMode === 'reset-password' && 'Reset Your Password'}
          </h1>
          <p className="text-xs text-[#647067]">
            Demo authentication UI — no real credentials or sensitive documents stored.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-[8px] bg-[#DC2626]/10 border border-[#DC2626]/30 text-[#DC2626] text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {statusMsg && (
          <div className="p-3 rounded-[8px] bg-[#16A34A]/10 border border-[#16A34A]/30 text-[#16A34A] text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{statusMsg}</span>
          </div>
        )}

        {activeMode === 'login' && (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#15231B] mb-1.5">
                Select Role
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
                      className={`py-2 px-2 rounded-[8px] border text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                        role === r.id
                          ? 'bg-[#174D39] text-white border-[#174D39]'
                          : 'bg-[#F7F8F3] text-[#15231B] border-[#DFE5DE]'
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
                <Mail className="w-4 h-4 text-[#647067] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full pl-9 pr-3 py-2.5 rounded-[8px] border border-[#DFE5DE] text-sm"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <label className="text-xs font-semibold">Password</label>
                <Link to="/auth/forgot-password" className="text-xs text-[#174D39] hover:underline">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#647067] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-3 py-2.5 rounded-[8px] border border-[#DFE5DE] text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-[8px] bg-[#174D39] hover:bg-[#123E2E] text-white text-sm font-semibold cursor-pointer"
            >
              Sign In
            </button>

            <div className="pt-3 border-t border-[#DFE5DE] space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#647067] text-center">
                Instant Demo Access
              </p>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => handleDemoQuickLogin('customer')}
                  className="py-1.5 rounded-[8px] bg-[#F7F8F3] hover:bg-[#C8E876]/40 border border-[#DFE5DE] text-xs font-semibold cursor-pointer"
                >
                  Customer
                </button>
                <button
                  type="button"
                  onClick={() => handleDemoQuickLogin('dealer')}
                  className="py-1.5 rounded-[8px] bg-[#F7F8F3] hover:bg-[#C8E876]/40 border border-[#DFE5DE] text-xs font-semibold cursor-pointer"
                >
                  Dealer
                </button>
                <button
                  type="button"
                  onClick={() => handleDemoQuickLogin('admin')}
                  className="py-1.5 rounded-[8px] bg-[#F7F8F3] hover:bg-[#C8E876]/40 border border-[#DFE5DE] text-xs font-semibold cursor-pointer"
                >
                  Admin
                </button>
              </div>
            </div>

            <div className="text-center text-xs text-[#647067] space-y-1 pt-2">
              <p>
                New seller?{' '}
                <Link to="/auth/signup-customer" className="text-[#174D39] font-semibold hover:underline">
                  Create Customer Account
                </Link>
              </p>
              <p>
                Scrap buyer or kabadiwala?{' '}
                <Link to="/auth/signup-dealer" className="text-[#174D39] font-semibold hover:underline">
                  Register as a Buyer
                </Link>
              </p>
            </div>
          </form>
        )}

        {activeMode === 'signup-customer' && (
          <form onSubmit={handleSignupSubmit} className="space-y-3.5 text-sm">
            <div>
              <label className="block text-xs font-semibold mb-1">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Amitabh Kumar"
                className="w-full px-3 py-2 rounded-[8px] border border-[#DFE5DE]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3 py-2 rounded-[8px] border border-[#DFE5DE]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full px-3 py-2 rounded-[8px] border border-[#DFE5DE]"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-[8px] bg-[#174D39] text-white font-semibold cursor-pointer"
            >
              Create Account
            </button>
            <p className="text-center text-xs text-[#647067]">
              Already have an account?{' '}
              <Link to="/auth/login" className="text-[#174D39] font-semibold hover:underline">
                Sign In
              </Link>
            </p>
          </form>
        )}

        {activeMode === 'signup-dealer' && (
          <form onSubmit={handleSignupSubmit} className="space-y-3.5 text-sm">
            <div>
              <label className="block text-xs font-semibold mb-1">Business / Shop Name</label>
              <input
                type="text"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="e.g. Patliputra Scrap Traders"
                className="w-full px-3 py-2 rounded-[8px] border border-[#DFE5DE]"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Buyer Type</label>
                <select
                  value={buyerType}
                  onChange={(e) => setBuyerType(e.target.value as BuyerType)}
                  className="w-full px-2.5 py-2 rounded-[8px] border border-[#DFE5DE] text-xs"
                >
                  <option>Kabadiwala</option>
                  <option>Scrap Shop</option>
                  <option>Wholesale Dealer</option>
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
                  className="w-full px-2.5 py-2 rounded-[8px] border border-[#DFE5DE] text-xs"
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
                  className="w-full px-3 py-2 rounded-[8px] border border-[#DFE5DE] text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Max Capacity (kg)</label>
                <input
                  type="number"
                  value={maxQty}
                  onChange={(e) => setMaxQty(e.target.value)}
                  className="w-full px-3 py-2 rounded-[8px] border border-[#DFE5DE] text-xs"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Accepted Materials</label>
              <div className="flex flex-wrap gap-1.5">
                {materials.slice(0, 8).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => toggleMat(m.id)}
                    className={`px-2.5 py-1 rounded-[6px] text-[11px] font-semibold border cursor-pointer ${
                      selectedMats.includes(m.id)
                        ? 'bg-[#174D39] text-white border-[#174D39]'
                        : 'bg-[#F7F8F3] text-[#647067] border-[#DFE5DE]'
                    }`}
                  >
                    {m.name}
                  </button>
                ))}
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-[8px] bg-[#174D39] text-white font-semibold cursor-pointer"
            >
              Register Buyer Business
            </button>
          </form>
        )}

        {activeMode === 'verify-email' && (
          <div className="text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-[#16A34A]/10 text-[#16A34A] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <p className="text-xs text-[#647067] leading-relaxed">
              A demo verification link has been sent to your email address. Click below to continue into your dashboard.
            </p>
            <button
              type="button"
              onClick={() => handleDemoQuickLogin('customer')}
              className="w-full py-2.5 rounded-[8px] bg-[#174D39] text-white text-sm font-semibold cursor-pointer"
            >
              Verify &amp; Continue (Demo)
            </button>
          </div>
        )}

        {activeMode === 'forgot-password' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setStatusMsg('Password reset link sent (Demo).');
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
                className="w-full px-3 py-2.5 rounded-[8px] border border-[#DFE5DE]"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-[8px] bg-[#174D39] text-white font-semibold cursor-pointer"
            >
              Send Reset Link
            </button>
            <div className="text-center text-xs">
              <Link to="/auth/reset-password" className="text-[#174D39] font-semibold hover:underline">
                Go to Reset Password →
              </Link>
            </div>
          </form>
        )}

        {activeMode === 'reset-password' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setStatusMsg('Password updated! You can now sign in.');
            }}
            className="space-y-4 text-sm"
          >
            <div>
              <label className="block text-xs font-semibold mb-1">New Password</label>
              <input
                type="password"
                placeholder="Enter new password"
                className="w-full px-3 py-2.5 rounded-[8px] border border-[#DFE5DE]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Confirm Password</label>
              <input
                type="password"
                placeholder="Confirm new password"
                className="w-full px-3 py-2.5 rounded-[8px] border border-[#DFE5DE]"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-[8px] bg-[#174D39] text-white font-semibold cursor-pointer"
            >
              Update Password
            </button>
            <div className="text-center text-xs">
              <Link to="/auth/login" className="text-[#174D39] font-semibold hover:underline">
                Back to Sign In
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
