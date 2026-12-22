import React, { useState } from 'react';
import { Send } from 'lucide-react';
import api from '../lib/api';
import { Layout } from '../components/Layout';
import { useAuth } from '../context/AuthContext';

export const TransferFund: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [remark, setRemark] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    setErr(null);
    setLoading(true);
    try {
      const { data } = await api.post('/fund/transfer', {
        recipient_username: recipient,
        amount: Number(amount),
        remark,
      });
      setMsg(data.message);
      setRecipient('');
      setAmount('');
      setRemark('');
      await refreshUser();
    } catch (e: any) {
      setErr(e.response?.data?.message || 'Transfer failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout title="Transfer Fund (P2P)">
      <div className="max-w-xl glass-card rounded-2xl p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-white">P2P Instant Fund Transfer</h2>
            <p className="text-xs text-slate-400">From your Fund Wallet to another user&apos;s Main Wallet</p>
          </div>
          <div className="text-right">
            <div className="text-[10px] text-slate-400">Fund Wallet</div>
            <div className="text-sm font-bold text-emerald-400">{Number(user?.fund_wallet || 0).toLocaleString()}</div>
          </div>
        </div>

        {msg && <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs">{msg}</div>}
        {err && <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs">{err}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs text-slate-400 mb-1">Recipient Username or UID</label>
            <input
              type="text"
              required
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              placeholder="e.g. arjun_k or 2345671"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Transfer Amount (USDT)</label>
            <input
              type="number"
              required
              min="1"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Remark (Optional)</label>
            <input
              type="text"
              value={remark}
              onChange={(e) => setRemark(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm disabled:opacity-50"
          >
            <Send className="w-4 h-4" /> {loading ? 'Transferring...' : 'TRANSFER NOW'}
          </button>
        </form>
      </div>
    </Layout>
  );
};
