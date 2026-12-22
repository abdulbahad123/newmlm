import React, { useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Check, Copy, Upload } from 'lucide-react';
import api from '../lib/api';
import { Layout } from '../components/Layout';

export const FundRequest: React.FC = () => {
  const [details, setDetails] = useState<{ usdt_address: string; btc_address: string; usdt_rate: number } | null>(null);
  const [method, setMethod] = useState<'USDT' | 'BTC'>('USDT');
  const [paymentType, setPaymentType] = useState('BEP20 Transfer');
  const [amountInr, setAmountInr] = useState('');
  const [txHash, setTxHash] = useState('');
  const [proof, setProof] = useState<File | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    api.get('/fund-request/details').then((res) => setDetails(res.data));
  }, []);

  const activeAddress = method === 'USDT' ? details?.usdt_address || '' : details?.btc_address || '';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    setErr(null);
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('payment_method', method);
      fd.append('payment_type', paymentType);
      fd.append('amount_inr', amountInr);
      fd.append('tx_hash', txHash);
      if (proof) fd.append('proof', proof);

      const { data } = await api.post('/fund-request', fd);
      setMsg(data.message);
      setAmountInr('');
      setTxHash('');
      setProof(null);
    } catch (e: any) {
      setErr(e.response?.data?.message || 'Submission failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout title="Manual Fund Request">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <form onSubmit={handleSubmit} className="lg:col-span-7 glass-card rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-bold text-white">Submit Deposit Request</h2>

          {msg && <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs">{msg}</div>}
          {err && <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs">{err}</div>}

          <div className="grid grid-cols-2 gap-3">
            {(['USDT', 'BTC'] as const).map((m) => (
              <button
                type="button"
                key={m}
                onClick={() => setMethod(m)}
                className={`py-2.5 rounded-xl text-xs font-bold border transition-all ${
                  method === m
                    ? 'bg-indigo-600/25 border-indigo-500 text-white'
                    : 'bg-white/5 border-white/10 text-slate-400'
                }`}
              >
                {m === 'USDT' ? 'USDT (BEP20)' : 'BTC Address'}
              </button>
            ))}
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Payment Type</label>
            <select
              value={paymentType}
              onChange={(e) => setPaymentType(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
            >
              <option value="BEP20 Transfer" className="bg-slate-900">BEP20 Transfer</option>
              <option value="Exchange Withdrawal" className="bg-slate-900">Exchange Withdrawal (Binance/TrustWallet)</option>
              <option value="BTC Mainnet" className="bg-slate-900">BTC Mainnet</option>
            </select>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">AMOUNT (USDT)</label>
            <input
              type="number"
              required
              min="10"
              value={amountInr}
              onChange={(e) => setAmountInr(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">TRANSACTION REFERENCE / TX HASH</label>
            <input
              type="text"
              required
              value={txHash}
              onChange={(e) => setTxHash(e.target.value)}
              placeholder="0x..."
              className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">PAYMENT PROOF (Screenshot / PDF)</label>
            <label className="flex items-center justify-center gap-2 p-4 rounded-xl border border-dashed border-white/20 bg-white/[0.02] hover:bg-white/[0.05] cursor-pointer text-xs text-slate-300">
              <Upload className="w-4 h-4 text-indigo-400" />
              <span>{proof ? proof.name : 'Click to upload payment screenshot'}</span>
              <input type="file" className="hidden" accept="image/*,.pdf" onChange={(e) => setProof(e.target.files?.[0] || null)} />
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm disabled:opacity-50"
          >
            {loading ? 'Submitting...' : 'SUBMIT FUND REQUEST'}
          </button>
        </form>

        <div className="lg:col-span-5 glass-card rounded-2xl p-6 space-y-4">
          <h3 className="text-sm font-bold text-white">Payment Details ({method})</h3>
          {activeAddress && (
            <div className="flex flex-col items-center gap-3 p-4 rounded-2xl bg-black/40 border border-white/10">
              <div className="bg-white p-3 rounded-xl">
                <QRCodeSVG value={activeAddress} size={140} />
              </div>
              <div className="w-full flex items-center justify-between gap-2 bg-white/5 px-3 py-2 rounded-xl border border-white/10">
                <code className="text-[11px] text-slate-200 truncate">{activeAddress}</code>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(activeAddress);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1500);
                  }}
                  className="text-slate-400 hover:text-white"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>
          )}
          <p className="text-xs text-slate-400 leading-relaxed">
            Send the exact crypto equivalent to the address above, paste your Transaction Hash, and upload a screenshot.
            An Admin will verify and credit your Fund Wallet.
          </p>
        </div>
      </div>
    </Layout>
  );
};
