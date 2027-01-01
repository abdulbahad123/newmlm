import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { CheckCircle2, Lock, MessageSquare, Send, ShoppingBag, X } from 'lucide-react';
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
    }, 60000);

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
        <div className="fixed inset-0 z-[10050] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-md rounded-3xl border border-white/15 bg-[#161229] p-6 sm:p-7 text-center shadow-2xl">
            <button
              type="button"
              onClick={() => setShowRestricted(false)}
              className="absolute right-4 top-4 rounded-full bg-white/5 p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/20 border border-amber-400/35 text-amber-300">
              <Lock className="h-7 w-7" />
            </div>
            <h3 className="text-xl font-extrabold text-white">Testing Software — Restricted</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              This is a <strong className="text-amber-300">testing / demo version</strong> of the software.
              Create, Edit, Update, and Delete (CRUD) operations are disabled. To use full features, please buy the software.
            </p>
            <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
              <button
                type="button"
                onClick={handleOpenEnquiryFromRestriction}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 px-5 py-2.5 text-sm font-bold text-white hover:brightness-110"
              >
                <ShoppingBag className="h-4 w-4" /> Buy Software / Enquire
              </button>
              <button
                type="button"
                onClick={() => setShowRestricted(false)}
                className="rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-slate-200 hover:bg-white/10"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {showEnquiry && (
        <div className="fixed inset-0 z-[10060] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-lg rounded-3xl border border-white/15 bg-[#161229] p-6 sm:p-7 shadow-2xl">
            <button
              type="button"
              onClick={() => setShowEnquiry(false)}
              className="absolute right-4 top-4 rounded-full bg-white/5 p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            {submitted ? (
              <div className="py-6 text-center">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/20 border border-emerald-400/35 text-emerald-300">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <h3 className="text-xl font-extrabold text-white">Enquiry Submitted!</h3>
                <p className="mt-2 text-sm text-slate-300">
                  Thank you! Our team will contact you shortly with pricing and full deployment details.
                </p>
                <button
                  type="button"
                  onClick={() => setShowEnquiry(false)}
                  className="mt-6 rounded-xl bg-teal-400 px-6 py-2.5 text-sm font-bold text-slate-900"
                >
                  Continue Exploring
                </button>
              </div>
            ) : (
              <>
                <div className="mb-5 flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-600 to-pink-500 text-white">
                    <MessageSquare className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-extrabold text-white">Buy / Request Full Software</h3>
                    <p className="text-xs text-slate-300">Share your details and our team will reach out quickly.</p>
                  </div>
                </div>
                {error && (
                  <div className="mb-3 rounded-xl border border-rose-500/35 bg-rose-500/15 px-3.5 py-2 text-xs text-rose-200">
                    {error}
                  </div>
                )}
                <form onSubmit={handleSubmit} className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Full Name *" className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:border-teal-400 focus:outline-none" />
                    <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email *" className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:border-teal-400 focus:outline-none" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone / WhatsApp" className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:border-teal-400 focus:outline-none" />
                    <input type="text" value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Company (Optional)" className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:border-teal-400 focus:outline-none" />
                  </div>
                  <textarea required rows={3} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Tell us about your requirement *" className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:border-teal-400 focus:outline-none" />
                  <div className="flex items-center justify-end gap-2 pt-2">
                    <button type="button" onClick={() => setShowEnquiry(false)} className="rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-semibold text-slate-300 hover:bg-white/10">Later</button>
                    <button type="submit" disabled={submitting} className="inline-flex items-center gap-2 rounded-xl bg-teal-400 px-5 py-2.5 text-xs font-bold text-slate-900 disabled:opacity-60">
                      <Send className="h-3.5 w-3.5" /> {submitting ? 'Submitting...' : 'Submit Enquiry'}
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
};
