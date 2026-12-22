import React, { useState } from 'react';
import { ArrowLeftRight } from 'lucide-react';
import api from '../lib/api';
import { Layout } from '../components/Layout';
import { useAuth } from '../context/AuthContext';

export const ConvertFund: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const [amount, setAmount] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    setErr(null);
    setLoading(true);
    try {
      const { data } = await api.post('/fund/convert', { amount: Number(amount) });
      setMsg(data.message);
      setAmount('');
      await refreshUser();
    } catch (e: any) {
      setErr(e.response?.data?.message || 'Conversion failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout title="Fund Convert">
      <div className="max-w-xl glass-card rounded-2xl p-6 space-y-5">
        <div>
          <h2 className="text-base font-bold text-white">Internal Wallet Conversion</h2>
          <p className="text-xs text-slate-400">Instant 1:1, zero-fee conversion from Fund Wallet to Main Wallet</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10">
            <div className="text-[11px] text-slate-400">Fund Wallet</div>
            <div className="text-base font-bold text-emerald-400">{Number(user?.fund_wallet || 0).toLocaleString()}</div>
          </div>
          <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10">
            <div className="text-[11px] text-slate-400">Main Wallet</div>
            <div className="text-base font-bold text-indigo-400">{Number(user?.main_wallet || 0).toLocaleString()}</div>
          </div>
        </div>

        {msg && <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs">{msg}</div>}
        {err && <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs">{err}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs text-slate-400 mb-1">Amount to Convert (USDT)</label>
            <input
              type="number"
              required
              min="1"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm disabled:opacity-50"
          >
            <ArrowLeftRight className="w-4 h-4" /> {loading ? 'Converting...' : 'CONVERT 1:1 INSTANTLY'}
          </button>
        </form>
      </div>
    </Layout>
  );
};
