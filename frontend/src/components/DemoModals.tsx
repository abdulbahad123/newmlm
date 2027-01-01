import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Building2, CheckCircle2, Lock, Mail, MessageSquare, Phone, Send, ShoppingBag, Sparkles, User as UserIcon, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ENQUIRY_API_URL = 'https://binary-crypto.nooryak.com/api/enquiries';
const PROJECT_SOURCE = 'newmlm';

export const DemoModals: React.FC = () => {
  const { user } = useAuth();
  const location = useLocation();
  const [showRestricted, setShowRestricted] = useState(false);
  const [showEnquiry, setShowEnquiry] = useState(false);
  const [source, setSource] = useState<string>(PROJECT_SOURCE);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const isAuthPage =
    location.pathname.startsWith('/login') ||
    location.pathname.startsWith('/admin/login') ||
    location.pathname.startsWith('/register');

  const isLoggedIn = Boolean(user);
  const userRole = user?.role || 'user';

  useEffect(() => {
    if (!isLoggedIn || isAuthPage) return;
    if (sessionStorage.getItem('enquiry_popup_shown') === '1') return;

    const timer = setTimeout(() => {
      sessionStorage.setItem('enquiry_popup_shown', '1');
      setSource(userRole === 'admin' ? `${PROJECT_SOURCE}_admin` : `${PROJECT_SOURCE}_user`);
      setSubmitted(false);
      setError('');
      setShowEnquiry(true);
    }, 35000);

    return () => clearTimeout(timer);
  }, [isLoggedIn, isAuthPage, userRole]);

  useEffect(() => {
    const onRestricted = () => setShowRestricted(true);
    const onOpenEnquiry = () => {
      setSource(`${PROJECT_SOURCE}_restricted`);
      setSubmitted(false);
      setError('');
      setShowEnquiry(true);
    };
    window.addEventListener('demo-restricted', onRestricted);
    window.addEventListener('open-enquiry', onOpenEnquiry);
    return () => {
      window.removeEventListener('demo-restricted', onRestricted);
      window.removeEventListener('open-enquiry', onOpenEnquiry);
    };
  }, []);

  const handleOpenEnquiryFromRestriction = () => {
    setShowRestricted(false);
    setSource(`${PROJECT_SOURCE}_restricted`);
    setSubmitted(false);
    setError('');
    setShowEnquiry(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch(ENQUIRY_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ name, email, phone, company, message, source }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || 'Failed to submit enquiry.');
      }
      setSubmitted(true);
      setName('');
      setEmail('');
      setPhone('');
      setCompany('');
      setMessage('');
    } catch (err: any) {
      setError(err?.message || 'Failed to submit enquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {showRestricted && (
        <div className="fixed inset-0 z-[10050] flex items-center justify-center bg-[#06040e]/80 p-4 backdrop-blur-md">
          <div className="relative w-full max-w-md overflow-hidden rounded-[24px] border border-white/15 bg-[#130f26]/95 shadow-[0_28px_80px_rgba(0,0,0,0.65)] text-center">
            <div className="h-1.5 w-full bg-gradient-to-r from-[#752878] via-[#cd1a7e] to-[#37d4c7]" />
            <div className="p-6 sm:p-8">
              <button
                type="button"
                onClick={() => setShowRestricted(false)}
                className="absolute right-4 top-5 rounded-full bg-white/5 p-2 text-slate-400 transition hover:bg-white/15 hover:text-white"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500/20 to-rose-500/20 border border-amber-400/35 text-amber-300 shadow-lg">
                <Lock className="h-7 w-7" />
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                <Sparkles className="h-3 w-3" /> Demo Environment
              </span>
              <h3 className="mt-3 text-xl sm:text-2xl font-extrabold text-white">Testing Software — Restricted</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                This is a <strong className="text-amber-300">testing / demo version</strong> of the software.
                Create, Edit, Update, and Delete (CRUD) operations are disabled. To unlock full features, please purchase the software.
              </p>
              <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
                <button
                  type="button"
                  onClick={handleOpenEnquiryFromRestriction}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#752878] via-[#cd1a7e] to-[#fdaea1] px-5 py-3 text-sm font-bold text-white shadow-lg transition hover:brightness-110"
                >
                  <ShoppingBag className="h-4 w-4" /> Buy Software / Enquire
                </button>
                <button
                  type="button"
                  onClick={() => setShowRestricted(false)}
                  className="rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:bg-white/10"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showEnquiry && (
        <div className="fixed inset-0 z-[10060] flex items-center justify-center bg-[#06040e]/80 p-4 backdrop-blur-md">
          <div className="relative w-full max-w-xl max-h-[92vh] overflow-y-auto overflow-x-hidden rounded-[24px] border border-white/15 bg-[#130f26]/95 shadow-[0_28px_80px_rgba(0,0,0,0.65)]">
            <div className="h-1.5 w-full bg-gradient-to-r from-[#752878] via-[#cd1a7e] via-60% to-[#37d4c7]" />
            <div className="p-5 sm:p-8">
              <button
                type="button"
                onClick={() => setShowEnquiry(false)}
                className="absolute right-4 top-5 rounded-full bg-white/5 p-2 text-slate-400 transition hover:bg-white/15 hover:text-white"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>

              {submitted ? (
                <div className="py-8 text-center">
                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/20 border border-emerald-400/35 text-emerald-300 shadow-lg">
                    <CheckCircle2 className="h-9 w-9" />
                  </div>
                  <h3 className="text-2xl font-extrabold text-white">Enquiry Submitted!</h3>
                  <p className="mt-2 text-sm text-slate-300 max-w-sm mx-auto leading-relaxed">
                    Thank you for your interest. Our team will contact you shortly with pricing, live demo access, and deployment details.
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowEnquiry(false)}
                    className="mt-6 inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-[#37d4c7] to-[#14b8a6] px-7 py-3 text-sm font-bold text-[#062124] shadow-lg transition hover:brightness-105"
                  >
                    Continue Exploring
                  </button>
                </div>
              ) : (
                <>
                  <div className="mb-6 flex items-start gap-3.5 pr-8">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#752878] via-[#cd1a7e] to-[#fdaea1] text-white shadow-lg">
                      <MessageSquare className="h-6 w-6" />
                    </div>
                    <div>
                      <span className="inline-flex items-center gap-1 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-cyan-300">
                        <Sparkles className="h-2.5 w-2.5" /> Quick Demo Enquiry
                      </span>
                      <h3 className="mt-1.5 text-lg sm:text-xl font-extrabold text-white">Buy / Request Full Software</h3>
                      <p className="mt-0.5 text-xs text-slate-400">Share your details and our team will reach out with pricing &amp; live setup.</p>
                    </div>
                  </div>
                  {error && (
                    <div className="mb-4 rounded-xl border border-rose-500/35 bg-rose-500/15 px-4 py-2.5 text-xs text-rose-200">
                      {error}
                    </div>
                  )}
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wide text-slate-300">Full Name *</label>
                        <div className="relative">
                          <UserIcon className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your full name" className="w-full rounded-xl border border-white/15 bg-black/45 pl-10 pr-3.5 py-2.5 text-sm text-white placeholder-slate-500 transition focus:border-[#37d4c7] focus:ring-2 focus:ring-[#37d4c7]/20 focus:outline-none" />
                        </div>
                      </div>
                      <div>
                        <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wide text-slate-300">Email Address *</label>
                        <div className="relative">
                          <Mail className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="w-full rounded-xl border border-white/15 bg-black/45 pl-10 pr-3.5 py-2.5 text-sm text-white placeholder-slate-500 transition focus:border-[#37d4c7] focus:ring-2 focus:ring-[#37d4c7]/20 focus:outline-none" />
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wide text-slate-300">Phone / WhatsApp</label>
                        <div className="relative">
                          <Phone className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98765 43210" className="w-full rounded-xl border border-white/15 bg-black/45 pl-10 pr-3.5 py-2.5 text-sm text-white placeholder-slate-500 transition focus:border-[#37d4c7] focus:ring-2 focus:ring-[#37d4c7]/20 focus:outline-none" />
                        </div>
                      </div>
                      <div>
                        <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wide text-slate-300">Company (Optional)</label>
                        <div className="relative">
                          <Building2 className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input type="text" value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Your company name" className="w-full rounded-xl border border-white/15 bg-black/45 pl-10 pr-3.5 py-2.5 text-sm text-white placeholder-slate-500 transition focus:border-[#37d4c7] focus:ring-2 focus:ring-[#37d4c7]/20 focus:outline-none" />
                        </div>
                      </div>
                    </div>
                    <div>
                      <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wide text-slate-300">Message / Requirement *</label>
                      <textarea required rows={3} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Tell us which features, customizations, or timeline you need..." className="w-full rounded-xl border border-white/15 bg-black/45 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 transition focus:border-[#37d4c7] focus:ring-2 focus:ring-[#37d4c7]/20 focus:outline-none resize-none" />
                    </div>
                    <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 pt-1">
                      <button type="button" onClick={() => setShowEnquiry(false)} className="rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-slate-300 transition hover:bg-white/10">Later</button>
                      <button type="submit" disabled={submitting} className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#37d4c7] to-[#14b8a6] px-6 py-2.5 text-sm font-bold text-[#062124] shadow-lg transition hover:brightness-105 disabled:opacity-60">
                        <Send className="h-4 w-4" /> {submitting ? 'Submitting...' : 'Submit Enquiry'}
                      </button>
                    </div>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
