import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUp,
  ChevronDown,
  Clock,
  Leaf,
  Mail,
  MapPin,
  Phone,
  Recycle,
} from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';

interface FooterColumn {
  id: string;
  title: string;
  links: { label: string; to: string }[];
}

const FOOTER_COLUMNS: FooterColumn[] = [
  {
    id: 'quick-links',
    title: 'Quick Links',
    links: [
      { label: 'Home', to: '/' },
      { label: 'About Us', to: '/about' },
      { label: 'How It Works', to: '/#how-it-works' },
      { label: 'Scrap Rates', to: '/rates' },
      { label: 'Find Dealers', to: '/buyers' },
      { label: 'Scrap Categories', to: '/#categories' },
      { label: 'Our Mission', to: '/about#mission' },
      { label: 'Contact Us', to: '/contact' },
    ],
  },
  {
    id: 'our-services',
    title: 'Our Services',
    links: [
      { label: 'Sell Scrap', to: '/sell' },
      { label: 'Household Scrap', to: '/sell?material=newspaper' },
      { label: 'Bulk Scrap Selling', to: '/bulk' },
      { label: 'Doorstep Pickup', to: '/schedule-pickup' },
      { label: 'Scrap Value Calculator', to: '/#calculator' },
      { label: 'Compare Dealer Offers', to: '/offers' },
      { label: 'E-Waste Recycling', to: '/sell?material=ewaste' },
      { label: 'Commercial Scrap Collection', to: '/bulk' },
    ],
  },
  {
    id: 'for-dealers',
    title: 'For Dealers',
    links: [
      { label: 'Become a Dealer', to: '/become-a-dealer' },
      { label: 'Dealer Registration', to: '/auth/signup-dealer' },
      { label: 'Dealer Login', to: '/auth/login' },
      { label: 'Dealer Dashboard', to: '/dealer' },
      { label: 'Business Partnerships', to: '/contact' },
      { label: 'Dealer Verification', to: '/become-a-dealer' },
      { label: 'Dealer Help Centre', to: '/help' },
    ],
  },
  {
    id: 'help-support',
    title: 'Help & Support',
    links: [
      { label: 'Help Centre', to: '/help' },
      { label: 'Frequently Asked Questions', to: '/#faq' },
      { label: 'Track Your Pickup', to: '/orders' },
      { label: 'My Orders', to: '/dashboard/orders' },
      { label: 'Payment Support', to: '/help' },
      { label: 'Report an Issue', to: '/help' },
      { label: 'Safety Guidelines', to: '/safety-guidelines' },
      { label: 'Contact Support', to: '/contact' },
    ],
  },
  {
    id: 'legal-policies',
    title: 'Legal & Policies',
    links: [
      { label: 'Privacy Policy', to: '/legal/privacy-policy' },
      { label: 'Terms & Conditions', to: '/legal/terms' },
      { label: 'Cancellation Policy', to: '/legal/cancellation-policy' },
      { label: 'Refund Policy', to: '/legal/refund-policy' },
      { label: 'Cookie Policy', to: '/legal/cookie-policy' },
      { label: 'Prohibited Materials', to: '/legal/prohibited-materials' },
      { label: 'Disclaimer', to: '/legal/disclaimer' },
      { label: 'Grievance Redressal', to: '/legal/grievance-redressal' },
    ],
  },
];

export const Footer: React.FC = () => {
  const location = useLocation();
  const [openAccordion, setOpenAccordion] = useState<string | null>('quick-links');
  const [newsletterEmail, setNewsletterEmail] = useState('');

  // Hide pre-footer CTA inside authenticated dashboards & auth screens
  const isPortalOrAuth =
    location.pathname.startsWith('/dashboard') ||
    location.pathname.startsWith('/dealer') ||
    location.pathname.startsWith('/admin') ||
    location.pathname.startsWith('/auth');

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="bg-[#F8FAF9]">
      {/* 1. PRE-FOOTER CTA SECTION */}
      {!isPortalOrAuth && (
        <section className="scravix-container py-12">
          <div className="relative overflow-hidden bg-[#14532D] rounded-[16px] p-8 sm:p-12 lg:p-14 text-white">
            {/* Subtle recycling-inspired background pattern */}
            <Recycle className="hidden md:block absolute -right-10 -bottom-12 w-72 h-72 text-white/[0.05] pointer-events-none" />
            <Recycle className="hidden lg:block absolute right-56 -top-12 w-40 h-40 text-white/[0.04] pointer-events-none" />

            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="max-w-2xl space-y-3">
                <h2 className="text-[32px] sm:text-[40px] font-extrabold leading-[1.12] tracking-tight">
                  Don&apos;t Waste It. Scravix It.
                </h2>
                <p className="text-[16px] text-[#BBF7D0] leading-relaxed">
                  Turn your unused scrap into real value. Find nearby dealers, compare prices and contribute to a cleaner tomorrow.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3.5 shrink-0">
                <Link
                  to="/sell"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-[12px] bg-[#16A34A] hover:bg-[#16A34A]/90 text-white font-semibold text-sm sm:text-base transition-colors"
                >
                  <span>Sell Your Scrap</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/become-a-dealer"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-[12px] border border-white/35 hover:bg-white/10 text-white font-semibold text-sm sm:text-base transition-colors"
                >
                  Become a Dealer
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 2. MAIN FOOTER (#052E16) */}
      <footer className="bg-[#052E16] text-white pt-16 lg:pt-20 pb-24 md:pb-12">
        <div className="scravix-container">
          {/* 6-Column Desktop / 3-Column Tablet / Collapsible Mobile */}
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-8 lg:gap-8 pb-14 border-b border-[#ffffff1A]">
            {/* Column 1 — Brand Identity */}
            <div className="md:col-span-3 lg:col-span-1 space-y-4">
              <Link to="/" className="inline-block">
                <BrandLogo darkText={false} />
              </Link>
              <p className="text-xs font-semibold text-[#86EFAC]">
                Your Scrap. Your Price. Your Choice.
              </p>
              <p className="text-sm text-[#94A3B8] leading-relaxed">
                India&apos;s smarter scrap marketplace connecting households, businesses and scrap dealers for transparent, convenient and responsible scrap selling.
              </p>

              {/* Social Icons (Planned channels — non-invented URLs) */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {[
                  {
                    name: 'Instagram',
                    svg: (
                      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-[1.8]">
                        <rect x="2" y="2" width="20" height="20" rx="5" />
                        <circle cx="12" cy="12" r="4" />
                        <circle cx="17.5" cy="6.5" r="1" />
                      </svg>
                    ),
                  },
                  {
                    name: 'LinkedIn',
                    svg: (
                      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-[1.8]">
                        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" />
                        <rect x="2" y="9" width="4" height="12" />
                        <circle cx="4" cy="4" r="2" />
                      </svg>
                    ),
                  },
                  {
                    name: 'Facebook',
                    svg: (
                      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-[1.8]">
                        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                      </svg>
                    ),
                  },
                  {
                    name: 'YouTube',
                    svg: (
                      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-[1.8]">
                        <rect x="2" y="5" width="20" height="14" rx="4" />
                        <polygon points="10 9 15 12 10 15 10 9" />
                      </svg>
                    ),
                  },
                  {
                    name: 'X (Twitter)',
                    svg: (
                      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-[1.8]">
                        <path d="M4 4l16 16M20 4L4 20" />
                      </svg>
                    ),
                  },
                ].map((social) => (
                  <span
                    key={social.name}
                    title={`${social.name} — Coming soon`}
                    aria-label={`${social.name} (planned)`}
                    className="w-8 h-8 rounded-[10px] bg-white/5 border border-white/10 flex items-center justify-center text-[#94A3B8] hover:text-[#86EFAC] hover:border-[#86EFAC]/40 hover:-translate-y-0.5 transition-all"
                  >
                    {social.svg}
                  </span>
                ))}
              </div>
            </div>

            {/* Columns 2–6: Desktop & Tablet Grid, Mobile Collapsible Accordion */}
            {FOOTER_COLUMNS.map((col) => {
              const isOpen = openAccordion === col.id;
              return (
                <div key={col.id} className="border-b border-[#ffffff1A] md:border-b-0 pb-3 md:pb-0">
                  {/* Mobile Accordion Header */}
                  <button
                    type="button"
                    onClick={() => setOpenAccordion(isOpen ? null : col.id)}
                    className="w-full flex items-center justify-between md:hidden py-2 text-left text-[16px] font-semibold text-white cursor-pointer"
                    aria-expanded={isOpen}
                  >
                    <span>{col.title}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#86EFAC] transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {/* Desktop/Tablet Heading */}
                  <h3 className="hidden md:block text-[16px] font-semibold text-white mb-4">
                    {col.title}
                  </h3>

                  <ul
                    className={`space-y-2.5 text-[14px] ${
                      isOpen ? 'block pt-2' : 'hidden md:block'
                    }`}
                  >
                    {col.links.map((link) => (
                      <li key={link.label}>
                        <Link
                          to={link.to}
                          className="group relative inline-block text-[#94A3B8] hover:text-[#86EFAC] transition-colors"
                        >
                          <span>{link.label}</span>
                          <span className="block max-w-0 group-hover:max-w-full transition-all duration-200 h-[1px] bg-[#86EFAC]" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>

          {/* 3. NEWSLETTER & CONTACT SECTION */}
          <div className="py-10 border-b border-[#ffffff1A] grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Newsletter (Disabled until newsletter service is implemented) */}
            <div className="lg:col-span-6 space-y-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <h3 className="text-[18px] font-semibold text-white">Stay Updated With Scravix</h3>
                <span className="px-2.5 py-0.5 rounded-[8px] bg-white/10 text-[#86EFAC] text-[11px] font-semibold">
                  Coming Soon
                </span>
              </div>
              <p className="text-[14px] text-[#94A3B8]">
                Get scrap price updates, recycling tips and the latest news from Scravix.
              </p>
              <form
                onSubmit={(e) => e.preventDefault()}
                className="flex flex-col sm:flex-row gap-2.5 max-w-md pt-1"
              >
                <input
                  type="email"
                  disabled
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Enter your email address"
                  aria-label="Newsletter email address (coming soon)"
                  className="flex-1 px-4 py-2.5 rounded-[12px] bg-white/5 border border-white/15 text-sm text-white/60 placeholder:text-[#94A3B8]/60 cursor-not-allowed"
                />
                <button
                  type="submit"
                  disabled
                  className="px-5 py-2.5 rounded-[12px] bg-[#16A34A]/50 text-white/70 text-sm font-semibold cursor-not-allowed"
                >
                  Subscribe
                </button>
              </form>
              <p className="text-[12px] text-[#94A3B8]">
                Newsletter subscriptions will activate at launch. No spam, unsubscribe anytime.
              </p>
            </div>

            {/* Right: Get in Touch (Genuine / Honest Placeholders) */}
            <div className="lg:col-span-6 space-y-3 lg:pl-8">
              <h3 className="text-[18px] font-semibold text-white">Get in Touch</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[14px] text-[#BBF7D0]">
                <div className="flex items-start gap-2.5">
                  <Mail className="w-4 h-4 text-[#86EFAC] shrink-0 mt-1" />
                  <div>
                    <span className="block text-xs text-[#94A3B8]">Support Email</span>
                    <Link to="/contact" className="hover:text-[#86EFAC] underline-offset-2 hover:underline">
                      Use Contact Form (Launch email pending)
                    </Link>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Phone className="w-4 h-4 text-[#86EFAC] shrink-0 mt-1" />
                  <div>
                    <span className="block text-xs text-[#94A3B8]">Business Phone</span>
                    <span className="text-[#94A3B8]">To be published at launch</span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#86EFAC] shrink-0 mt-1" />
                  <div>
                    <span className="block text-xs text-[#94A3B8]">Office Location</span>
                    <span className="text-[#94A3B8]">To be announced</span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Clock className="w-4 h-4 text-[#86EFAC] shrink-0 mt-1" />
                  <div>
                    <span className="block text-xs text-[#94A3B8]">Support Hours</span>
                    <span className="text-[#94A3B8]">Mon–Sat, 9:00 AM – 6:00 PM IST (Planned)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 4. BOTTOM FOOTER BAR */}
          <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-[#94A3B8]">
            <p>© 2026 Scravix. All rights reserved.</p>

            <div className="flex flex-wrap items-center justify-center gap-5">
              <Link to="/legal/privacy-policy" className="hover:text-[#86EFAC] transition-colors">
                Privacy
              </Link>
              <Link to="/legal/terms" className="hover:text-[#86EFAC] transition-colors">
                Terms
              </Link>
              <Link to="/sitemap" className="hover:text-[#86EFAC] transition-colors">
                Sitemap
              </Link>
              <Link to="/legal/cookie-policy" className="hover:text-[#86EFAC] transition-colors">
                Cookie Preferences
              </Link>
            </div>

            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5 text-[#BBF7D0] font-medium">
                <Leaf className="w-3.5 h-3.5 text-[#86EFAC]" />
                Made for a Greener India
              </span>

              <button
                type="button"
                onClick={scrollToTop}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] bg-white/10 hover:bg-[#16A34A] text-white text-xs font-semibold transition-colors cursor-pointer"
                aria-label="Back to top"
              >
                <span>Back to Top</span>
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
