import React, { useState } from 'react';
import { Info, CheckCircle2, Shield } from 'lucide-react';
import { AdminPortalLayout } from '../components/layout/AdminPortalLayout';

/* 9. REVIEW MODERATION */
export const AdminReviewsPage: React.FC = () => (
  <AdminPortalLayout>
    <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-10 text-center space-y-2">
      <Info className="w-7 h-7 text-[#16A34A] mx-auto" />
      <h1 className="text-xl font-bold text-[#111827]">Review Moderation</h1>
      <p className="text-sm text-[#64748B]">
        No customer reviews submitted yet. Reviews will appear here for moderation after live pickups.
      </p>
    </div>
  </AdminPortalLayout>
);

/* 10. CONTENT MANAGEMENT */
export const AdminContentPage: React.FC = () => {
  const [heroTitle, setHeroTitle] = useState('Your Scrap. Your Price. Your Choice.');
  const [saved, setSaved] = useState(false);

  return (
    <AdminPortalLayout>
      <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-6 space-y-4">
        <h1 className="text-2xl font-bold text-[#111827]">Content Management</h1>
        <div className="space-y-3 text-sm max-w-xl">
          <div>
            <label className="block text-xs font-semibold text-[#64748B] mb-1">
              Homepage Hero Tagline
            </label>
            <input
              type="text"
              value={heroTitle}
              onChange={(e) => setHeroTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-[12px] border border-[#E2E8F0]"
            />
          </div>
          <button
            type="button"
            onClick={() => setSaved(true)}
            className="px-5 py-2.5 rounded-[12px] bg-[#16A34A] text-white text-xs font-semibold cursor-pointer"
          >
            {saved ? 'Content Saved (Prototype)' : 'Save Content'}
          </button>
        </div>
      </div>
    </AdminPortalLayout>
  );
};

/* 11. ANALYTICS & REPORTS */
export const AdminAnalyticsPage: React.FC = () => (
  <AdminPortalLayout>
    <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-10 text-center space-y-2">
      <Info className="w-7 h-7 text-[#16A34A] mx-auto" />
      <h1 className="text-xl font-bold text-[#111827]">Analytics &amp; Reports</h1>
      <p className="text-sm text-[#64748B]">
        No historical platform analytics are fabricated. Exportable reports will populate once live transactions begin.
      </p>
    </div>
  </AdminPortalLayout>
);

/* 12. NOTIFICATIONS */
export const AdminNotificationsPage: React.FC = () => (
  <AdminPortalLayout>
    <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-6 space-y-3">
      <h1 className="text-2xl font-bold text-[#111827]">Admin Notifications</h1>
      <div className="p-4 rounded-[12px] bg-[#F8FAF9] border border-[#E2E8F0] text-xs text-[#64748B]">
        1 sample dealer profile (`Ganga Paper & Cardboard Depot`) is marked `Pending Review` in the Verification queue.
      </div>
    </div>
  </AdminPortalLayout>
);

/* 13. ADMINISTRATOR ROLES & PERMISSIONS */
export const AdminRolesPage: React.FC = () => (
  <AdminPortalLayout>
    <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-6 space-y-4">
      <h1 className="text-2xl font-bold text-[#111827]">Administrator Roles &amp; Permissions</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        {[
          { role: 'Super Admin', perms: 'Full platform configuration, role assignment & verification.' },
          { role: 'Operations Reviewer', perms: 'Dealer verification, order monitoring & dispute resolution.' },
          { role: 'Support Moderator', perms: 'Review moderation, ticket responses & content updates.' },
        ].map((r) => (
          <div key={r.role} className="p-4 rounded-[12px] bg-[#F8FAF9] border border-[#E2E8F0] space-y-1.5">
            <div className="flex items-center gap-1.5 font-bold text-sm text-[#14532D]">
              <Shield className="w-4 h-4 text-[#16A34A]" /> {r.role}
            </div>
            <p className="text-[#64748B]">{r.perms}</p>
          </div>
        ))}
      </div>
    </div>
  </AdminPortalLayout>
);

/* 14. PLATFORM SETTINGS */
export const AdminSettingsPage: React.FC = () => {
  const [saved, setSaved] = useState(false);
  return (
    <AdminPortalLayout>
      <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-6 space-y-4">
        <h1 className="text-2xl font-bold text-[#111827]">Platform Settings</h1>
        <div className="space-y-3 text-sm">
          <label className="flex items-center gap-2.5 cursor-pointer">
            <input type="checkbox" defaultChecked className="accent-[#16A34A] w-4 h-4" />
            <span>Require manual admin approval before dealer verification badge is granted</span>
          </label>
          <label className="flex items-center gap-2.5 cursor-pointer">
            <input type="checkbox" defaultChecked className="accent-[#16A34A] w-4 h-4" />
            <span>Require customer approval whenever pickup weight revision changes payout</span>
          </label>
        </div>
        <button
          type="button"
          onClick={() => setSaved(true)}
          className="px-5 py-2.5 rounded-[12px] bg-[#16A34A] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <CheckCircle2 className="w-4 h-4" /> {saved ? 'Settings Saved (Prototype)' : 'Save Settings'}
        </button>
      </div>
    </AdminPortalLayout>
  );
};
