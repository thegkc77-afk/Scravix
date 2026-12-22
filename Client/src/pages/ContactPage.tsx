import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Clock, MapPin, Building2, CheckCircle2, AlertCircle } from 'lucide-react';

export const ContactPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('General Support');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || !email.includes('@') || !message.trim()) {
      setError('Please enter your name, a valid email address, and your message.');
      return;
    }
    setSent(true);
  };

  return (
    <div className="bg-[#F8FAF9] text-[#111827] py-12">
      <div className="scravix-container space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="inline-block px-3.5 py-1.5 rounded-[12px] bg-[#DCFCE7] text-[#14532D] text-xs font-bold">
            Contact Us
          </span>
          <h1 className="text-[38px] sm:text-[48px] font-extrabold text-[#111827] leading-tight">
            We&apos;re Here to Help
          </h1>
          <p className="text-[16px] text-[#64748B]">
            Send us a support enquiry or reach out regarding dealer and business partnerships.
          </p>
        </div>

        {/* Contact Info Cards (Honest Placeholders — no invented email/phone/office) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              title: 'Support Channel',
              detail: 'Official support email & helpline will be published upon live launch.',
              icon: Mail,
            },
            {
              title: 'Support Hours',
              detail: 'Planned: Monday – Saturday, 9:00 AM – 6:00 PM IST.',
              icon: Clock,
            },
            {
              title: 'Office Location',
              detail: 'Regional operations hub details will be listed once finalised.',
              icon: MapPin,
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className="bg-white border border-[#E2E8F0] rounded-[16px] p-6 space-y-2.5"
              >
                <div className="w-10 h-10 rounded-[12px] bg-[#DCFCE7] text-[#14532D] flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h2 className="font-bold text-[18px] text-[#111827]">{card.title}</h2>
                <p className="text-sm text-[#64748B]">{card.detail}</p>
              </div>
            );
          })}
        </div>

        {/* Form + Partnership Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-[16px] p-6 sm:p-8 space-y-5">
            <h2 className="text-[24px] font-bold text-[#111827]">Support Enquiry Form</h2>

            {sent ? (
              <div className="p-6 rounded-[16px] bg-[#DCFCE7]/50 border border-[#16A34A]/30 text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-[#16A34A] mx-auto" />
                <h3 className="font-bold text-lg text-[#14532D]">Message Received (Prototype)</h3>
                <p className="text-sm text-[#64748B]">
                  Thank you, {name}. Your enquiry has been recorded in this prototype session.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSent(false);
                    setMessage('');
                  }}
                  className="px-5 py-2 rounded-[12px] bg-[#16A34A] text-white text-xs font-semibold cursor-pointer"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 text-sm">
                {error && (
                  <div className="p-3 rounded-[12px] bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Full Name *</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="w-full px-3.5 py-2.5 rounded-[12px] border border-[#E2E8F0]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Email *</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-3.5 py-2.5 rounded-[12px] border border-[#E2E8F0]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Phone (Optional)</label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98XXXXXXXX"
                      className="w-full px-3.5 py-2.5 rounded-[12px] border border-[#E2E8F0]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Subject</label>
                    <select
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-[12px] border border-[#E2E8F0] bg-white"
                    >
                      <option>General Support</option>
                      <option>Pickup or Order Issue</option>
                      <option>Dealer Onboarding</option>
                      <option>Bulk Scrap Enquiry</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Message *</label>
                  <textarea
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Describe how we can help..."
                    className="w-full px-3.5 py-2.5 rounded-[12px] border border-[#E2E8F0]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-[12px] bg-[#16A34A] hover:bg-[#14532D] text-white font-semibold text-sm cursor-pointer"
                >
                  Send Message
                </button>
              </form>
            )}
          </div>

          <div className="lg:col-span-5 space-y-5">
            <div className="bg-[#14532D] text-white rounded-[16px] p-7 space-y-4">
              <div className="w-11 h-11 rounded-[12px] bg-white/10 flex items-center justify-center text-[#DCFCE7]">
                <Building2 className="w-5 h-5" />
              </div>
              <h2 className="text-[22px] font-bold">Business Partnership Enquiry</h2>
              <p className="text-sm text-white/80 leading-relaxed">
                Are you a bulk scrap dealer, recycling facility, or corporate facility manager? Explore our dedicated onboarding and bulk pickup flows.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  to="/become-a-dealer"
                  className="px-5 py-2.5 rounded-[12px] bg-[#16A34A] hover:bg-[#16A34A]/90 text-white text-xs font-semibold"
                >
                  Become a Dealer
                </Link>
                <Link
                  to="/bulk"
                  className="px-5 py-2.5 rounded-[12px] border border-white/30 hover:bg-white/10 text-white text-xs font-semibold"
                >
                  Bulk Scrap Page
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
