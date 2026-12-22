import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  BookOpen,
  Scale,
  IndianRupee,
  Truck,
  Wallet,
  Store,
  User,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
} from 'lucide-react';
import { FaqSection } from '../components/home/FaqSection';

const HELP_CATEGORIES = [
  { id: 'getting-started', title: 'Getting Started', desc: 'How Scravix works for sellers & dealers.', icon: BookOpen },
  { id: 'selling', title: 'Selling Scrap', desc: 'Listing 1 kg to 500 kg and adding photos.', icon: Scale },
  { id: 'prices', title: 'Prices', desc: 'Understanding reference ranges vs dealer offers.', icon: IndianRupee },
  { id: 'pickup', title: 'Pickup', desc: 'Doorstep collection slots & self-delivery.', icon: Truck },
  { id: 'payments', title: 'Payments', desc: 'Weighing confirmation & payout settlement.', icon: Wallet },
  { id: 'dealer-support', title: 'Dealer Support', desc: 'Onboarding, rate cards & capacity settings.', icon: Store },
  { id: 'account', title: 'Account', desc: 'Managing your profile and listings.', icon: User },
  { id: 'safety', title: 'Safety', desc: 'Verification status & reporting issues.', icon: ShieldCheck },
];

const POPULAR_ARTICLES = [
  {
    title: 'How net payment is calculated on Scravix',
    category: 'Prices',
    body: 'Every dealer offer displays Gross Scrap Value (Weight × Offered Rate) minus any applicable pickup charge so you can compare net earnings clearly.',
  },
  {
    title: 'What happens if verified weight differs at pickup?',
    category: 'Pickup',
    body: 'If the digital scale weight or material grade differs from your estimate, the dealer logs the revised weight and Scravix asks for your approval before completion.',
  },
  {
    title: 'Preparing household vs bulk scrap for collection',
    category: 'Selling Scrap',
    body: 'Keep newspapers and cardboard dry and tied, separate metals where possible, and upload clear photos for faster, more accurate quotes.',
  },
];

export const HelpCentrePage: React.FC = () => {
  const [query, setQuery] = useState('');
  const [activeArticle, setActiveArticle] = useState<string | null>(null);
  const [issueReported, setIssueReported] = useState(false);

  const filteredCategories = useMemo(() => {
    if (!query.trim()) return HELP_CATEGORIES;
    return HELP_CATEGORIES.filter(
      (c) =>
        c.title.toLowerCase().includes(query.toLowerCase()) ||
        c.desc.toLowerCase().includes(query.toLowerCase())
    );
  }, [query]);

  const filteredArticles = useMemo(() => {
    if (!query.trim()) return POPULAR_ARTICLES;
    return POPULAR_ARTICLES.filter(
      (a) =>
        a.title.toLowerCase().includes(query.toLowerCase()) ||
        a.body.toLowerCase().includes(query.toLowerCase())
    );
  }, [query]);

  return (
    <div className="bg-[#F8FAF9] text-[#111827]">
      {/* Hero with Search */}
      <section className="bg-[#14532D] text-white py-14">
        <div className="scravix-container max-w-3xl text-center space-y-5">
          <span className="inline-block px-3.5 py-1.5 rounded-[12px] bg-white/10 text-[#DCFCE7] text-xs font-bold">
            Scravix Help Centre
          </span>
          <h1 className="text-[38px] sm:text-[48px] font-extrabold leading-tight">
            How Can We Help You?
          </h1>
          <div className="relative max-w-xl mx-auto">
            <Search className="w-5 h-5 text-[#64748B] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search help topics, pricing, pickup, payments..."
              className="w-full pl-12 pr-4 py-3.5 rounded-[12px] bg-white text-[#111827] text-sm focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* 8 Help Category Cards */}
      <section className="py-14 scravix-container">
        <h2 className="text-[28px] font-bold text-[#111827] mb-8">Browse Help Categories</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {filteredCategories.map((cat) => {
            const Icon = cat.icon;
            return (
              <div
                key={cat.id}
                className="bg-white border border-[#E2E8F0] hover:border-[#16A34A] rounded-[16px] p-5 space-y-2.5 transition-colors"
              >
                <div className="w-10 h-10 rounded-[12px] bg-[#DCFCE7] text-[#14532D] flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-[18px] text-[#111827]">{cat.title}</h3>
                <p className="text-xs text-[#64748B] leading-relaxed">{cat.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Popular Support Articles */}
      <section className="pb-14 scravix-container">
        <h2 className="text-[24px] font-bold text-[#111827] mb-5">Popular Support Articles</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {filteredArticles.map((art) => {
            const open = activeArticle === art.title;
            return (
              <div
                key={art.title}
                className="bg-white border border-[#E2E8F0] rounded-[16px] p-5 space-y-3"
              >
                <span className="inline-block px-2.5 py-0.5 rounded-[8px] bg-[#DCFCE7] text-[#14532D] text-[11px] font-bold">
                  {art.category}
                </span>
                <h3 className="font-bold text-base text-[#111827]">{art.title}</h3>
                <p className="text-xs text-[#64748B] leading-relaxed">
                  {open ? art.body : `${art.body.slice(0, 85)}...`}
                </p>
                <button
                  type="button"
                  onClick={() => setActiveArticle(open ? null : art.title)}
                  className="text-xs font-semibold text-[#16A34A] hover:underline cursor-pointer"
                >
                  {open ? 'Show less' : 'Read article →'}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* FAQ Section */}
      <FaqSection />

      {/* Contact Support & Report Issue Panel */}
      <section className="py-14 scravix-container">
        <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <h2 className="text-[24px] font-bold text-[#111827]">Still need assistance?</h2>
            <p className="text-sm text-[#64748B]">
              Send us a support enquiry or flag an issue with a listing, offer, or pickup.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-[12px] bg-[#16A34A] hover:bg-[#14532D] text-white text-sm font-semibold"
            >
              Contact Support <ArrowRight className="w-4 h-4" />
            </Link>
            <button
              type="button"
              onClick={() => setIssueReported(true)}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-[12px] border border-red-200 text-red-600 hover:bg-red-50 text-sm font-semibold cursor-pointer"
            >
              <AlertTriangle className="w-4 h-4" />
              {issueReported ? 'Issue Logged (Prototype)' : 'Report an Issue'}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
