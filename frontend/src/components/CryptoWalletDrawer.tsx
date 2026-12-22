import React, { useEffect, useState } from 'react';
import { Check, Copy, Coins, Plus, RefreshCw, ShieldCheck, Trash2, Wallet, X } from 'lucide-react';
import api from '../lib/api';

export interface SandboxWallet {
  id: number;
  label: string;
  address: string;
  network: string;
  usdt_balance: string;
  bnb_balance: string;
  is_connected: boolean;
  is_sandbox: boolean;
}

interface Props {
  open: boolean;
  onClose: () => void;
  onWalletUpdated?: () => void;
}

export const CryptoWalletDrawer: React.FC<Props> = ({ open, onClose, onWalletUpdated }) => {
  const [wallets, setWallets] = useState<SandboxWallet[]>([]);
  const [usdtRate, setUsdtRate] = useState(85);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [copiedAddr, setCopiedAddr] = useState<string | null>(null);

  const loadWallets = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/crypto/wallets');
      setWallets(data.wallets || []);
      setUsdtRate(data.usdt_rate || 85);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) loadWallets();
  }, [open]);

  if (!open) return null;

  const handleFaucet = async (walletId: number) => {
    setMsg(null);
    const { data } = await api.post('/crypto/wallets/faucet', { wallet_id: walletId });
    setMsg(data.message);
    await loadWallets();
    onWalletUpdated?.();
  };

  const handleConnect = async (walletId: number) => {
    setMsg(null);
    const { data } = await api.post('/crypto/wallets/connect', { wallet_id: walletId });
    setMsg(data.message);
    await loadWallets();
    onWalletUpdated?.();
  };

  const handleCreate = async () => {
    setMsg(null);
    const nextNum = wallets.reduce((max, w) => Math.max(max, w.id), 0) + 1;
    const { data } = await api.post('/crypto/wallets', {
      label: `BEP20 Test Wallet #${nextNum}`,
    });
    setMsg(data.message);
    await loadWallets();
    onWalletUpdated?.();
  };

  const handleDelete = async (walletId: number) => {
    setMsg(null);
    try {
      const { data } = await api.delete(`/crypto/wallets/${walletId}`);
      setMsg(data.message);
      await loadWallets();
      onWalletUpdated?.();
    } catch (err: any) {
      setMsg(err.response?.data?.message || 'Unable to remove wallet.');
    }
  };

  const copyAddress = (addr: string) => {
    navigator.clipboard.writeText(addr);
    setCopiedAddr(addr);
    setTimeout(() => setCopiedAddr(null), 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-md bg-[#0b0c12] border-l border-white/10 h-full overflow-y-auto p-6 flex flex-col gap-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Crypto Wallet Sandbox</h2>
              <p className="text-[11px] text-amber-400 font-medium">TEST MODE • BNB Smart Chain (BEP20)</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-white/10 text-slate-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-3.5 rounded-xl bg-indigo-500/10 border border-indigo-500/25 text-xs text-indigo-200 leading-relaxed flex gap-2.5">
          <ShieldCheck className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
          <span>
            Web3 Crypto Testnet Sandbox. Mint free Test USDT &amp; Test BNB to test real-time BEP20 deposits and
            crypto withdrawals without spending real funds. (1 USDT = ₹{usdtRate})
          </span>
        </div>

        {msg && (
          <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs">
            {msg}
          </div>
        )}

        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Your Test Wallets</span>
          <div className="flex gap-2">
            <button
              onClick={loadWallets}
              className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300"
              title="Refresh"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={handleCreate}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium"
            >
              <Plus className="w-3.5 h-3.5" /> New Wallet
            </button>
          </div>
        </div>

        <div className="space-y-3">
          {wallets.map((w) => (
            <div
              key={w.id}
              className={`p-4 rounded-2xl border transition-all ${
                w.is_connected
                  ? 'bg-emerald-500/10 border-emerald-500/40'
                  : 'bg-white/[0.03] border-white/10'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-white">{w.label}</span>
                <div className="flex items-center gap-2">
                  {w.is_connected ? (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      Connected
                    </span>
                  ) : (
                    <button
                      onClick={() => handleConnect(w.id)}
                      className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-600 hover:bg-indigo-500 text-white"
                    >
                      Connect
                    </button>
                  )}
                  {wallets.length > 1 && (
                    <button
                      onClick={() => handleDelete(w.id)}
                      className="p-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 text-rose-400 border border-rose-500/30"
                      title="Remove test wallet"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 bg-black/40 px-3 py-2 rounded-lg border border-white/5 mb-3">
                <code className="text-[11px] text-slate-300 truncate">{w.address}</code>
                <button
                  onClick={() => copyAddress(w.address)}
                  className="text-slate-400 hover:text-white shrink-0"
                >
                  {copiedAddr === w.address ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2 mb-3">
                <div className="p-2.5 rounded-xl bg-black/30 border border-white/5">
                  <div className="text-[10px] text-slate-400">Test USDT (BEP20)</div>
                  <div className="text-sm font-bold text-emerald-400">{Number(w.usdt_balance).toFixed(2)} USDT</div>
                </div>
                <div className="p-2.5 rounded-xl bg-black/30 border border-white/5">
                  <div className="text-[10px] text-slate-400">Test BNB (Gas)</div>
                  <div className="text-sm font-bold text-amber-400">{Number(w.bnb_balance).toFixed(4)} BNB</div>
                </div>
              </div>

              <button
                onClick={() => handleFaucet(w.id)}
                className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-xs font-semibold transition-colors"
              >
                <Coins className="w-3.5 h-3.5" /> Faucet: Mint +1,000 Test USDT
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
