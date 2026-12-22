import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, FileText, ShieldAlert, Map } from 'lucide-react';

interface PolicyTemplate {
  title: string;
  summary: string;
  sections: { heading: string; body: string }[];
}

const POLICY_TEMPLATES: Record<string, PolicyTemplate> = {
  'privacy-policy': {
    title: 'Privacy Policy (Draft Template)',
    summary: 'Outlines how Scravix plans to handle user contact, location, and listing data upon live launch.',
    sections: [
      {
        heading: '1. Information Collected',
        body: 'When live, Scravix will collect only the details necessary to match scrap sellers with nearby dealers, such as pickup address, PIN code, material descriptions, and contact information.',
      },
      {
        heading: '2. Prototype Notice',
        body: 'This website is currently a frontend prototype. No personal data or documents are transmitted to a live backend server.',
      },
    ],
  },
  terms: {
    title: 'Terms & Conditions (Draft Template)',
    summary: 'Framework governing marketplace listings, dealer offers, weighing verification, and pickups.',
    sections: [
      {
        heading: '1. Marketplace Role',
        body: 'Scravix connects scrap sellers with independent local collectors and bulk scrap dealers. Final transaction terms are confirmed at collection.',
      },
      {
        heading: '2. Weight & Quality Inspection',
        body: 'Estimated weights entered during listing are subject to digital scale verification at the time of pickup.',
      },
    ],
  },
  'cancellation-policy': {
    title: 'Cancellation Policy (Draft Template)',
    summary: 'Guidelines for cancelling or rescheduling a confirmed scrap pickup.',
    sections: [
      {
        heading: '1. Seller & Dealer Cancellations',
        body: 'Pickups may be rescheduled or cancelled prior to collector dispatch from the Order Tracking screen.',
      },
    ],
  },
  'refund-policy': {
    title: 'Refund Policy (Draft Template)',
    summary: 'Clarification on payout adjustments and service fee reversals.',
    sections: [
      {
        heading: '1. Payout Adjustments',
        body: 'Because sellers receive payment for scrap sold, any weight or grade discrepancy must be approved by the seller before order completion.',
      },
    ],
  },
  'cookie-policy': {
    title: 'Cookie Policy (Draft Template)',
    summary: 'Overview of essential session storage and preference cookies.',
    sections: [
      {
        heading: '1. Essential Preferences',
        body: 'Scravix uses local browser state for selected city/location preferences and prototype session continuity.',
      },
    ],
  },
  'prohibited-materials': {
    title: 'Prohibited Materials (Draft Template)',
    summary: 'Items that cannot be listed or collected through Scravix.',
    sections: [
      {
        heading: '1. Restricted & Hazardous Items',
        body: 'Hazardous chemical waste, medical/bio-medical waste, explosives, pressurised cylinders, and stolen property are strictly prohibited.',
      },
    ],
  },
  disclaimer: {
    title: 'Disclaimer (Draft Template)',
    summary: 'Important notice regarding illustrative rates and sample dealer profiles.',
    sections: [
      {
        heading: '1. Illustrative Data',
        body: 'All scrap rate ranges, sample dealer profiles, and demo listings in this prototype are illustrative placeholders and not live market quotes.',
      },
    ],
  },
  'grievance-redressal': {
    title: 'Grievance Redressal (Draft Template)',
    summary: 'Process for reporting marketplace disputes or unresolved pickup issues.',
    sections: [
      {
        heading: '1. Raising a Grievance',
        body: 'Official Grievance Officer contact details will be published prior to commercial launch. In the prototype, issues can be logged via the Help Centre or Support page.',
      },
    ],
  },
  'safety-guidelines': {
    title: 'Safety Guidelines (Draft Template)',
    summary: 'Best practices for safe scrap handling, sorting, and doorstep collection.',
    sections: [
      {
        heading: '1. Safe Sorting',
        body: 'Keep sharp metal edges covered, drain liquids from containers, and store old batteries or e-waste separately from paper and cardboard.',
      },
    ],
  },
};

export const LegalInfoPage: React.FC<{ pageType?: 'legal' | 'safety' | 'sitemap' }> = ({
  pageType = 'legal',
}) => {
  const { slug } = useParams<{ slug?: string }>();
  const key = pageType === 'safety' ? 'safety-guidelines' : slug || 'privacy-policy';
  const template = POLICY_TEMPLATES[key] ?? POLICY_TEMPLATES['privacy-policy'];

  if (pageType === 'sitemap') {
    const groups = [
      {
        title: 'Public Marketplace',
        links: [
          { label: 'Home', to: '/' },
          { label: 'About Us', to: '/about' },
          { label: 'Scrap Rates', to: '/rates' },
          { label: 'Find Dealers', to: '/buyers' },
          { label: 'Sell Scrap', to: '/sell' },
          { label: 'Bulk Scrap Selling', to: '/bulk' },
          { label: 'Compare Dealer Offers', to: '/offers' },
        ],
      },
      {
        title: 'Dealers & Support',
        links: [
          { label: 'Become a Dealer', to: '/become-a-dealer' },
          { label: 'Help Centre', to: '/help' },
          { label: 'Contact Us', to: '/contact' },
          { label: 'Safety Guidelines', to: '/safety-guidelines' },
          { label: 'Login / Sign Up', to: '/auth/login' },
        ],
      },
      {
        title: 'Legal & Policies (Templates)',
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

    return (
      <div className="scravix-container py-12 max-w-5xl space-y-8">
        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[12px] bg-[#DCFCE7] text-[#14532D] text-xs font-bold">
            <Map className="w-3.5 h-3.5" /> Sitemap
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#111827]">Scravix Sitemap</h1>
          <p className="text-sm text-[#64748B]">
            Quick overview of all public marketplace pages, support resources, and policy templates.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {groups.map((grp) => (
            <div
              key={grp.title}
              className="bg-white border border-[#E2E8F0] rounded-[16px] p-6 space-y-3"
            >
              <h2 className="font-bold text-base text-[#111827]">{grp.title}</h2>
              <ul className="space-y-2 text-sm">
                {grp.links.map((l) => (
                  <li key={l.to}>
                    <Link to={l.to} className="text-[#16A34A] hover:underline font-medium">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="scravix-container py-12 max-w-4xl space-y-6">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#16A34A] hover:text-[#14532D]"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Home
      </Link>

      <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-6 sm:p-10 space-y-6">
        <div className="space-y-2 border-b border-[#E2E8F0] pb-5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[12px] bg-[#DCFCE7] text-[#14532D] text-xs font-bold">
            {pageType === 'safety' ? (
              <ShieldAlert className="w-3.5 h-3.5" />
            ) : (
              <FileText className="w-3.5 h-3.5" />
            )}
            Pre-Launch Template
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111827]">{template.title}</h1>
          <p className="text-sm text-[#64748B]">{template.summary}</p>
        </div>

        <div className="space-y-5">
          {template.sections.map((sec) => (
            <div key={sec.heading} className="space-y-1.5">
              <h2 className="font-bold text-base text-[#111827]">{sec.heading}</h2>
              <p className="text-sm text-[#64748B] leading-relaxed">{sec.body}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
