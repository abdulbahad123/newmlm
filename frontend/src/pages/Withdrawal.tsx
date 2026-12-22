import React, { useEffect, useState } from 'react';
import { ArrowDownToLine, CheckCircle2, Wallet } from 'lucide-react';
import api from '../lib/api';
import { Layout } from '../components/Layout';
import { useAuth } from '../context/AuthContext';

export const Withdrawal: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const [summary, setSummary] = useState<any>(null);
  const [amount, setAmount] = useState('');
  const [network, setNetwork] = useState('BNB Smart Chain (BEP20)');
  const [address, setAddress] = useState(user?.wallet_address || '');
  const [instantTest, setInstantTest] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);
  const [txHash, setTxHash] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/dashboard/summary').then((res) => {
      setSummary(res.data);
      if (!address && res.data.user?.wallet_address) {
        setAddress(res.data.user.wallet_address);
      }
    });
  }, []);

  const feePercent = summary?.settings?.withdrawal_fee_percent ?? 5;
  const minWithdraw = summary?.settings?.min_withdrawal_inr ?? 10;
  const usdtRate = summary?.settings?.usdt_rate ?? 85;
  const numericAmount = Number(amount) || 0;
  const feeInr = numericAmount * (feePercent / 100);
  const netInr = Math.max(0, numericAmount - feeInr);
  const netUsdt = netInr / usdtRate;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    setTxHash(null);
    setErr(null);
    setLoading(true);
    try {
      const { data } = await api.post('/withdraw', {
        amount_inr: numericAmount,
        network,
        destination_address: address,
        instant_test_payout: instantTest,
      });
      setMsg(data.message);
      setTxHash(data.withdrawal?.tx_hash || null);
      setAmount('');
      await refreshUser();
    } catch (e: any) {
      setErr(e.response?.data?.message || 'Withdrawal failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout title="Crypto Withdrawal">
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="glass-card rounded-2xl p-5">
            <div className="text-[11px] font-semibold uppercase text-slate-400">AVAILABLE BALANCE</div>
            <div className="text-2xl font-extrabold text-emerald-400 mt-1">
              {Number(user?.main_wallet || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </div>
          </div>
          <div className="glass-card rounded-2xl p-5">
            <div className="text-[11px] font-semibold uppercase text-slate-400">MINIMUM WITHDRAWAL</div>
            <div className="text-2xl font-extrabold text-white mt-1">{Number(minWithdraw).toFixed(2)}</div>
          </div>
          <div className="glass-card rounded-2xl p-5">
            <div className="text-[11px] font-semibold uppercase text-slate-400">PROCESSING FEE</div>
            <div className="text-2xl font-extrabold text-amber-400 mt-1">{feePercent}%</div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <form onSubmit={handleSubmit} className="lg:col-span-7 glass-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white">Withdraw to Crypto Wallet (BEP20 USDT)</h2>
              <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                BEP20 USDT
              </span>
            </div>

            {msg && (
              <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs space-y-1">
                <div className="flex items-center gap-1.5 font-bold">
                  <CheckCircle2 className="w-4 h-4" /> {msg}
                </div>
                {txHash && <div className="font-mono text-[11px] break-all text-slate-300">TxHash: {txHash}</div>}
              </div>
            )}
            {err && <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs">{err}</div>}

            <div>
              <label className="block text-xs text-slate-400 mb-1">Source Wallet</label>
              <input
                readOnly
                value={`Main Wallet (${Number(user?.main_wallet || 0).toFixed(2)})`}
                className="w-full bg-white/[0.03] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-slate-300"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Crypto Network</label>
              <select
                value={network}
                onChange={(e) => setNetwork(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="BNB Smart Chain (BEP20)" className="bg-slate-900">BNB Smart Chain (BEP20)</option>
                <option value="Ethereum (ERC20)" className="bg-slate-900">Ethereum (ERC20)</option>
                <option value="TRON (TRC20)" className="bg-slate-900">TRON (TRC20)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Destination Crypto Wallet Address ({network.includes('TRC20') ? 'T...' : '0x...'})
              </label>
              <div className="relative">
                <Wallet className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="0x..."
                  className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm font-mono text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Withdrawal Amount (USDT)</label>
              <input
                type="number"
                required
                min={minWithdraw}
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="p-4 rounded-xl bg-black/40 border border-white/10 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Fee Deducted ({feePercent}%)</span>
                <span className="text-rose-400">-{feeInr.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">You&apos;ll Receive (INR)</span>
                <span className="font-bold text-white">{netInr.toFixed(2)}</span>
              </div>
              <div className="flex justify-between pt-1.5 border-t border-white/10">
                <span className="text-slate-400">Crypto Payout (1 USDT = {usdtRate} USDT)</span>
                <span className="font-extrabold text-emerald-400">{netUsdt.toFixed(4)} USDT</span>
              </div>
            </div>

            <label className="flex items-center gap-2.5 text-xs text-amber-300 cursor-pointer">
              <input
                type="checkbox"
                checked={instantTest}
                onChange={(e) => setInstantTest(e.target.checked)}
                className="rounded border-white/20 bg-white/5 text-amber-500"
              />
              <span>Instant Test Mode Payout (Auto-settle USDT to connected Sandbox Wallet)</span>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white font-bold text-sm disabled:opacity-50"
            >
              <ArrowDownToLine className="w-4 h-4" /> {loading ? 'Processing...' : 'REQUEST WITHDRAWAL'}
            </button>
          </form>

          <div className="lg:col-span-5 glass-card rounded-2xl p-6 space-y-3">
            <h3 className="text-sm font-bold text-white">Withdrawal Guidelines</h3>
            <ul className="space-y-2 text-xs text-slate-300 list-disc list-inside">
              <li>Minimum withdrawal is {minWithdraw}.</li>
              <li>A {feePercent}% network &amp; processing fee applies to all payouts.</li>
              <li>Payouts are sent in <strong>USDT (BEP20)</strong> to your specified `0x...` address.</li>
              <li>In Sandbox Test Mode, payouts settle immediately and credit your Test Crypto Wallet USDT balance.</li>
              <li>Unchecking Instant Test Mode queues the payout for Admin review &amp; manual TxHash settlement.</li>
            </ul>
          </div>
        </div>
      </div>
    </Layout>
  );
};
