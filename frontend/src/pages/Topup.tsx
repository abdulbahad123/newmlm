import React, { useEffect, useState } from 'react';
import { TrendingUp } from 'lucide-react';
import api from '../lib/api';
import { Layout } from '../components/Layout';
import { useAuth } from '../context/AuthContext';

export const Topup: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const [packages, setPackages] = useState<any[]>([]);
  const [selectedPkg, setSelectedPkg] = useState<number | null>(null);
  const [beneficiary, setBeneficiary] = useState(user?.username || '');
  const [amount, setAmount] = useState('100');
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/packages').then((res) => {
      setPackages(res.data.packages || []);
      if (res.data.packages?.[1]) {
        setSelectedPkg(res.data.packages[1].id);
        setAmount(String(res.data.packages[1].min_amount));
      }
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPkg) return;
    setMsg(null);
    setErr(null);
    setLoading(true);
    try {
      const { data } = await api.post('/topup', {
        beneficiary_username: beneficiary,
        package_id: selectedPkg,
        amount: Number(amount),
      });
      setMsg(data.message);
      await refreshUser();
    } catch (e: any) {
      setErr(e.response?.data?.message || 'Topup failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout title="Invest / Topup">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 glass-card rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-white">Activate Investment Package</h2>
              <p className="text-xs text-slate-400">Uses Fund Wallet • Credits Daily ROI &amp; Sponsor Bonus</p>
            </div>
            <div className="text-right">
              <div className="text-[10px] text-slate-400">Fund Wallet</div>
              <div className="text-sm font-bold text-emerald-400">₹{Number(user?.fund_wallet || 0).toLocaleString()}</div>
            </div>
          </div>

          {msg && <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs">{msg}</div>}
          {err && <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs">{err}</div>}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs text-slate-400 mb-1">Beneficiary Username or UID</label>
              <input
                type="text"
                required
                value={beneficiary}
                onChange={(e) => setBeneficiary(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-2">Select Package Range</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {packages.map((pkg) => (
                  <button
                    type="button"
                    key={pkg.id}
                    onClick={() => {
                      setSelectedPkg(pkg.id);
                      setAmount(String(pkg.min_amount));
                    }}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      selectedPkg === pkg.id
                        ? 'bg-indigo-600/20 border-indigo-500 text-white'
                        : 'bg-white/[0.03] border-white/10 text-slate-300'
                    }`}
                  >
                    <div className="text-xs font-bold">{pkg.name}</div>
                    <div className="text-[11px] text-indigo-300 mt-0.5">
                      ₹{Number(pkg.min_amount).toLocaleString()} – ₹{Number(pkg.max_amount).toLocaleString()}
                    </div>
                    <div className="text-[10px] text-slate-400 mt-1">
                      Daily ROI: {pkg.daily_roi_percent}% • Cap: {pkg.capping_multiplier}x
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Investment Amount (₹)</label>
              <input
                type="number"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white font-semibold text-sm disabled:opacity-50"
            >
              <TrendingUp className="w-4 h-4" /> {loading ? 'Activating...' : 'ACTIVATE TOPUP'}
            </button>
          </form>
        </div>

        <div className="lg:col-span-5 glass-card rounded-2xl p-6 space-y-4">
          <h3 className="text-sm font-bold text-white">Investment Journey &amp; Tips</h3>
          <ol className="space-y-3 text-xs text-slate-300 list-decimal list-inside">
            <li>Deposit USDT (BEP20) into your Fund Wallet via Web3 Sandbox or Manual Request.</li>
            <li>Choose a package tier and enter the beneficiary username (yours or a downline member).</li>
            <li>Capping limit increases automatically based on package multiplier (2x–3x).</li>
            <li>Direct Sponsor Bonus is credited immediately to the sponsor&apos;s Main Wallet.</li>
          </ol>
        </div>
      </div>
    </Layout>
  );
};
