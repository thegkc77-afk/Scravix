import React from 'react';
import { Link } from 'react-router-dom';
import { Share2, Globe, MessageCircle } from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#14532D] text-white pt-16 pb-24 md:pb-12">
      <div className="scravix-container">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/15">
          {/* Column 1 — Brand */}
          <div className="lg:col-span-4 space-y-4">
            <BrandLogo darkText={false} />
            <p className="text-sm text-white/80 leading-relaxed max-w-xs">
              Connecting scrap sellers and buyers for a smarter, more sustainable future.
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              {[
                { label: 'Share', icon: Share2 },
                { label: 'Community', icon: MessageCircle },
                { label: 'Web', icon: Globe },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <span
                    key={item.label}
                    aria-label={item.label}
                    className="w-9 h-9 rounded-[10px] bg-white/10 flex items-center justify-center text-white/80"
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                );
              })}
            </div>
          </div>

          {/* Column 2 — Quick Links */}
          <div className="lg:col-span-2">
            <h4 className="font-semibold text-xs uppercase tracking-wider text-white/95 mb-4">
              Quick Links
            </h4>
            <ul className="space-y-2.5 text-sm text-white/75">
              <li>
                <Link to="/" className="hover:text-[#DCFCE7] transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#DCFCE7] transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/#how-it-works" className="hover:text-[#DCFCE7] transition-colors">
                  How It Works
                </Link>
              </li>
              <li>
                <Link to="/rates" className="hover:text-[#DCFCE7] transition-colors">
                  Scrap Rates
                </Link>
              </li>
              <li>
                <Link to="/buyers" className="hover:text-[#DCFCE7] transition-colors">
                  Find Dealers
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3 — Services */}
          <div className="lg:col-span-2">
            <h4 className="font-semibold text-xs uppercase tracking-wider text-white/95 mb-4">
              Services
            </h4>
            <ul className="space-y-2.5 text-sm text-white/75">
              <li>
                <Link to="/sell" className="hover:text-[#DCFCE7] transition-colors">
                  Sell Scrap
                </Link>
              </li>
              <li>
                <Link to="/bulk" className="hover:text-[#DCFCE7] transition-colors">
                  Bulk Scrap Pickup
                </Link>
              </li>
              <li>
                <Link to="/become-a-dealer" className="hover:text-[#DCFCE7] transition-colors">
                  Become a Dealer
                </Link>
              </li>
              <li>
                <Link to="/#calculator" className="hover:text-[#DCFCE7] transition-colors">
                  Scrap Calculator
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4 — Support */}
          <div className="lg:col-span-2">
            <h4 className="font-semibold text-xs uppercase tracking-wider text-white/95 mb-4">
              Support
            </h4>
            <ul className="space-y-2.5 text-sm text-white/75">
              <li>
                <Link to="/help" className="hover:text-[#DCFCE7] transition-colors">
                  Help Centre
                </Link>
              </li>
              <li>
                <Link to="/#faq" className="hover:text-[#DCFCE7] transition-colors">
                  FAQs
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#DCFCE7] transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to="/help" className="hover:text-[#DCFCE7] transition-colors">
                  Report an Issue
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 5 — Legal */}
          <div className="lg:col-span-2">
            <h4 className="font-semibold text-xs uppercase tracking-wider text-white/95 mb-4">
              Legal
            </h4>
            <ul className="space-y-2.5 text-sm text-white/75">
              <li>
                <Link to="/about" className="hover:text-[#DCFCE7] transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#DCFCE7] transition-colors">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link to="/orders" className="hover:text-[#DCFCE7] transition-colors">
                  Cancellation Policy
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#DCFCE7] transition-colors">
                  Cookie Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/70">
          <p>© 2026 Scravix. All rights reserved.</p>
          <p>Prototype demonstration — sample dealer profiles and illustrative rate ranges only.</p>
        </div>
      </div>
    </footer>
  );
};
