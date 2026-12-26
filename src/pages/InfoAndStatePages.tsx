import React, { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  Home,
  Mail,
  MapPin,
  Phone,
  Search,
  Wrench,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { submitContactMessageToCloud } from '../lib/firebase';

export const ContactPage: React.FC = () => {
  const { website, notify } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.includes('@') || !message.trim()) {
      notify('error', 'Missing details', 'Please fill out your name, email, and message.');
      return;
    }
    setSubmitting(true);
    try {
      await submitContactMessageToCloud({ name, email, subject, message });
      setSent(true);
      notify('success', 'Message sent', 'Saved securely. Our support team will reply within 24 hours.');
    } catch {
      notify('error', 'Could not send message', 'Please check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 flex flex-col gap-8">
      <div>
        <h1 className="font-display font-bold text-3xl sm:text-4xl text-[#172033] dark:text-white">
          Contact EasyGet
        </h1>
        <p className="text-sm text-[#55607A] dark:text-[#B4B8D4] mt-1">
          Questions about authorized downloads, creator tools, partnerships, or advertising? Reach out below.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 flex flex-col gap-4">
          {[
            { icon: Mail, label: 'Support Email', value: website.contactEmail },
            { icon: Phone, label: 'Phone', value: website.contactPhone },
            { icon: MapPin, label: 'Studio Address', value: website.contactAddress },
          ].map((c) => {
            const Icon = c.icon;
            return (
              <div key={c.label} className="eg-surface rounded-2xl p-5 flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#6BD8EF] to-[#B084F5] flex items-center justify-center text-[#080B1A] shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-medium text-[#55607A] dark:text-[#B4B8D4]">{c.label}</p>
                  <p className="text-sm font-semibold text-[#172033] dark:text-white mt-0.5">{c.value}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="lg:col-span-7 eg-surface rounded-3xl p-6 sm:p-8">
          {sent ? (
            <div className="text-center py-8 flex flex-col items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/18 text-emerald-500 flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h2 className="font-display font-bold text-2xl text-[#172033] dark:text-white">
                Thanks for Reaching Out
              </h2>
              <p className="text-sm text-[#55607A] dark:text-[#B4B8D4] max-w-sm">
                We received your message and will respond to {email} shortly.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSent(false);
                  setName('');
                  setEmail('');
                  setSubject('');
                  setMessage('');
                }}
                className="eg-btn-ghost px-5 py-2.5 text-xs font-semibold"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={submit} className="flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">Your Name</span>
                  <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Alex Rivera" className="eg-input h-11 px-3.5 text-sm" />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">Email Address</span>
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="alex@studio.io" className="eg-input h-11 px-3.5 text-sm" />
                </label>
              </div>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">Subject</span>
                <input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Downloader question or ad inquiry" className="eg-input h-11 px-3.5 text-sm" />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">Message</span>
                <textarea rows={4} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="How can we help?" className="eg-input p-3.5 text-sm" />
              </label>
              <button
                type="submit"
                disabled={submitting}
                className="eg-btn-gradient self-start px-6 h-11 text-sm font-bold disabled:opacity-60"
              >
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export const FaqPage: React.FC = () => {
  const { content, navigate } = useApp();
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState<string | null>(content.faqs[0]?.id || null);

  const filtered = content.faqs.filter((f) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      f.question.toLowerCase().includes(q) ||
      f.answer.toLowerCase().includes(q) ||
      f.category.toLowerCase().includes(q)
    );
  });

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 flex flex-col gap-6">
      <div>
        <h1 className="font-display font-bold text-3xl sm:text-4xl text-[#172033] dark:text-white">
          Frequently Asked Questions
        </h1>
        <p className="text-sm text-[#55607A] dark:text-[#B4B8D4] mt-1">
          Everything about EasyGet video downloads, creator tools, accounts, and theme preferences.
        </p>
      </div>

      <div className="relative">
        <Search className="w-4 h-4 text-[#55607A] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search questions..."
          className="eg-input w-full h-11 pl-10 pr-4 text-sm"
        />
      </div>

      <div className="flex flex-col gap-3">
        {filtered.map((item) => {
          const open = openId === item.id;
          return (
            <div key={item.id} className="eg-surface rounded-2xl overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenId(open ? null : item.id)}
                className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left"
              >
                <div>
                  <span className="text-[11px] font-medium text-[#7D8FF5] dark:text-[#6BD8EF]">
                    {item.category}
                  </span>
                  <p className="font-display font-semibold text-base text-[#172033] dark:text-white mt-0.5">
                    {item.question}
                  </p>
                </div>
                <ChevronDown
                  className={`w-5 h-5 text-[#55607A] dark:text-[#B4B8D4] shrink-0 transition-transform ${
                    open ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {open && (
                <div className="px-5 pb-4 text-sm text-[#55607A] dark:text-[#B4B8D4] leading-relaxed border-t border-[#7D8FF5]/12 pt-3">
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="eg-surface rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="font-display font-bold text-lg text-[#172033] dark:text-white">
            Still need help?
          </p>
          <p className="text-xs text-[#55607A] dark:text-[#B4B8D4]">
            Send us a message directly from the Contact page.
          </p>
        </div>
        <button type="button" onClick={() => navigate('contact')} className="eg-btn-gradient px-5 py-2.5 text-xs font-bold whitespace-nowrap shrink-0">
          Contact Support
        </button>
      </div>
    </div>
  );
};

export const PolicyPage: React.FC<{ type: 'privacy' | 'terms' }> = ({ type }) => {
  const { content } = useApp();
  const isPrivacy = type === 'privacy';
  const sections = isPrivacy ? content.privacyPolicy : content.termsOfService;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 flex flex-col gap-6">
      <div>
        <h1 className="font-display font-bold text-3xl sm:text-4xl text-[#172033] dark:text-white">
          {isPrivacy ? 'Privacy Policy' : 'Terms of Service'}
        </h1>
        <p className="text-xs font-mono text-[#55607A] dark:text-[#B4B8D4] mt-1">
          Last updated December 2026
        </p>
      </div>

      <div className="eg-surface rounded-3xl p-6 sm:p-8 flex flex-col gap-6">
        {sections.map((s) => (
          <section key={s.id} className="flex flex-col gap-1.5">
            <h2 className="font-display font-bold text-lg text-[#172033] dark:text-white">
              {s.title}
            </h2>
            <p className="text-sm text-[#55607A] dark:text-[#B4B8D4] leading-relaxed">
              {s.body}
            </p>
          </section>
        ))}
      </div>
    </div>
  );
};

export const NotFoundPage: React.FC = () => {
  const { navigate } = useApp();
  return (
    <div className="min-h-[65vh] flex items-center justify-center px-4 py-16">
      <div className="eg-surface rounded-3xl p-10 max-w-md w-full text-center flex flex-col items-center gap-4">
        <p className="font-display font-extrabold text-7xl eg-text-gradient leading-none">
          404
        </p>
        <h1 className="font-display font-bold text-2xl text-[#172033] dark:text-white">
          Page Not Found
        </h1>
        <p className="text-sm text-[#55607A] dark:text-[#B4B8D4]">
          The EasyGet screen you requested moved or does not exist.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="eg-btn-gradient px-5 py-2.5 text-sm font-bold inline-flex items-center gap-2"
          >
            <Home className="w-4 h-4" />
            <span>Go Home</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('tools')}
            className="eg-btn-ghost px-5 py-2.5 text-sm font-semibold"
          >
            Open Tools
          </button>
        </div>
      </div>
    </div>
  );
};

export const MaintenancePage: React.FC = () => {
  const { website, navigate } = useApp();
  return (
    <div className="min-h-[65vh] flex items-center justify-center px-4 py-16">
      <div className="eg-surface rounded-3xl p-10 max-w-lg w-full text-center flex flex-col items-center gap-4">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#6BD8EF] via-[#B084F5] to-[#F3A6F5] flex items-center justify-center text-[#080B1A] shadow-xl eg-float">
          <Wrench className="w-8 h-8" />
        </div>
        <h1 className="font-display font-bold text-3xl text-[#172033] dark:text-white">
          Under Scheduled Maintenance
        </h1>
        <p className="text-sm text-[#55607A] dark:text-[#B4B8D4] leading-relaxed">
          {website.maintenanceMessage}
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="eg-btn-gradient px-5 py-2.5 text-sm font-bold"
          >
            Back to Home
          </button>
          <button
            type="button"
            onClick={() => navigate('admin-login')}
            className="eg-btn-ghost px-5 py-2.5 text-sm font-semibold"
          >
            Admin Access
          </button>
        </div>
      </div>
    </div>
  );
};
