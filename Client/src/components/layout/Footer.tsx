import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Globe, Mail, Phone, MapPin } from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';

export const Footer: React.FC = () => {
  const [lang, setLang] = useState<'en' | 'hi'>('en');

  return (
    <footer className="bg-[#15231B] text-white pt-14 pb-24 md:pb-12 border-t border-[#DFE5DE]/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/10">
          {/* Brand */}
          <div className="space-y-4">
            <BrandLogo darkText={false} />
            <p className="text-sm text-white/75 leading-relaxed">
              Any Scrap. Any Quantity. Best Value. India&apos;s hyperlocal scrap trading marketplace connecting households and businesses with verified local buyers.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-[8px] bg-white/10 text-xs text-[#C8E876]">
              <span>Demo Prototype — Patna, Bihar</span>
            </div>
          </div>

          {/* Platform Navigation */}
          <div>
            <h4 className="font-heading font-semibold text-sm uppercase tracking-wider text-white/90 mb-4">
              Marketplace
            </h4>
            <ul className="space-y-2.5 text-sm text-white/70">
              <li>
                <Link to="/sell" className="hover:text-[#C8E876] transition-colors">
                  Sell Scrap
                </Link>
              </li>
              <li>
                <Link to="/buyers" className="hover:text-[#C8E876] transition-colors">
                  Find Nearby Buyers
                </Link>
              </li>
              <li>
                <Link to="/offers" className="hover:text-[#C8E876] transition-colors">
                  Compare Buyer Offers
                </Link>
              </li>
              <li>
                <Link to="/orders" className="hover:text-[#C8E876] transition-colors">
                  Track Pickup &amp; Orders
                </Link>
              </li>
              <li>
                <Link to="/auth/signup-dealer" className="hover:text-[#C8E876] transition-colors">
                  Register as a Buyer
                </Link>
              </li>
            </ul>
          </div>

          {/* Support & Business */}
          <div>
            <h4 className="font-heading font-semibold text-sm uppercase tracking-wider text-white/90 mb-4">
              Support &amp; Enquiries
            </h4>
            <ul className="space-y-3 text-sm text-white/70">
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#C8E876]" />
                <span>Customer Support: +91 612-000-0100 (Demo)</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#C8E876]" />
                <span>Business: partners@scravix.in</span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#C8E876] shrink-0 mt-0.5" />
                <span>Boring Road &amp; Kankarbagh Hub, Patna, Bihar 800001</span>
              </li>
            </ul>
          </div>

          {/* Language & Legal */}
          <div className="space-y-4">
            <h4 className="font-heading font-semibold text-sm uppercase tracking-wider text-white/90">
              Language &amp; Policies
            </h4>
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-[#C8E876]" />
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value as 'en' | 'hi')}
                className="bg-white/10 border border-white/20 rounded-[8px] px-3 py-1.5 text-sm text-white focus:outline-none focus:border-[#C8E876]"
                aria-label="Language selector"
              >
                <option value="en" className="text-[#15231B]">
                  English
                </option>
                <option value="hi" className="text-[#15231B]">
                  हिन्दी (Hindi)
                </option>
              </select>
            </div>
            <p className="text-xs text-white/60">
              {lang === 'hi'
                ? 'स्क्रैविक्स — कोई भी कबाड़, कोई भी मात्रा, सर्वोत्तम मूल्य।'
                : 'Transparent reference rates, verified local buyers, and clear net payouts.'}
            </p>
            <div className="flex flex-wrap gap-4 text-xs text-white/65 pt-1">
              <Link to="/#why-scravix" className="hover:text-white">
                Privacy Policy
              </Link>
              <Link to="/#why-scravix" className="hover:text-white">
                Terms of Service
              </Link>
              <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="hover:text-white">
                LinkedIn
              </a>
              <a href="https://x.com" target="_blank" rel="noreferrer" className="hover:text-white">
                X / Twitter
              </a>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/55">
          <p>© 2026 Scravix Marketplace. Built for demonstration with sample Patna, Bihar data.</p>
          <p>Sample dealer profiles are illustrative demo entries, not verified live businesses.</p>
        </div>
      </div>
    </footer>
  );
};
