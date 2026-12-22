import React, { useEffect, useState } from 'react';
import { CheckCircle2, Coins, RefreshCw, ShieldCheck, Wallet, X } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import api from '../lib/api';
import { Layout } from '../components/Layout';
import { CryptoWalletDrawer, SandboxWallet } from '../components/CryptoWalletDrawer';
import { useAuth } from '../context/AuthContext';

declare global {
  interface Window {
    ethereum?: any;
  }
}

function encodeErc20Transfer(toAddress: string, amountUsdt: number, decimals = 18): string {
  const selector = 'a9059cbb'; // transfer(address,uint256)
  const paddedTo = toAddress.toLowerCase().replace(/^0x/, '').padStart(64, '0');
  const rawUnits = BigInt(Math.round(amountUsdt * 10 ** 6)) * BigInt(10 ** (decimals - 6));
  const paddedAmount = rawUnits.toString(16).padStart(64, '0');
  return '0x' + selector + paddedTo + paddedAmount;
}

export const AddFund: React.FC = () => {
  const { refreshUser } = useAuth();
  const [modeInfo, setModeInfo] = useState<any>({ crypto_mode: 'sandbox', usdt_rate: 85 });
  const [wallets, setWallets] = useState<SandboxWallet[]>([]);
  const [mmAccount, setMmAccount] = useState<string | null>(null);
  const [gatewayPayment, setGatewayPayment] = useState<any>(null);
  const [gatewayNetwork, setGatewayNetwork] = useState<'BEP20' | 'ERC20' | 'TRC20'>('BEP20');
  const [amountUsdt, setAmountUsdt] = useState('10');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [confirmModal, setConfirmModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ message: string; tx_hash: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    const [mRes, wRes] = await Promise.all([api.get('/crypto/mode'), api.get('/crypto/wallets')]);
    setModeInfo(mRes.data);
    setWallets(wRes.data.wallets || []);
  };

  useEffect(() => {
    loadData();
  }, []);

  const mode = modeInfo.crypto_mode || 'sandbox';
  const usdtRate = modeInfo.usdt_rate || 85;
  const connected = wallets.find((w) => w.is_connected) || wallets[0];
  const numericUsdt = Number(amountUsdt) || 0;
  const inrPreview = (numericUsdt * usdtRate).toFixed(2);

  const connectMetaMask = async () => {
    setError(null);
    if (!window.ethereum) {
      setError('MetaMask not detected. Install MetaMask or switch to Sandbox / NOWPayments mode in Admin Settings.');
      return;
    }
    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      setMmAccount(accounts[0]);
      try {
        await window.ethereum.request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: modeInfo.bsc_chain_id || '0x38' }],
        });
      } catch {
        // user may need to add BSC chain manually
      }
    } catch (err: any) {
      setError(err.message || 'MetaMask connection rejected.');
    }
  };

  const handleSandboxConfirm = async () => {
    if (!connected) return;
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.post('/crypto/deposit', {
        wallet_id: connected.id,
        amount_usdt: numericUsdt,
      });
      setResult({ message: data.message, tx_hash: data.deposit.tx_hash });
      setConfirmModal(false);
      await loadData();
      await refreshUser();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Transaction failed.');
      setConfirmModal(false);
    } finally {
      setLoading(false);
    }
  };

  const handleMetaMaskDeposit = async () => {
    if (!mmAccount) {
      await connectMetaMask();
      return;
    }
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const calldata = encodeErc20Transfer(modeInfo.company_usdt_address, numericUsdt, 18);
      const txHash = await window.ethereum.request({
        method: 'eth_sendTransaction',
        params: [
          {
            from: mmAccount,
            to: modeInfo.usdt_contract,
            data: calldata,
          },
        ],
      });

      // Wait briefly for block confirmation then verify on backend
      const { data } = await api.post('/crypto/metamask/verify', {
        tx_hash: txHash,
        amount_usdt: numericUsdt,
        wallet_address: mmAccount,
      });
      setResult({ message: data.message, tx_hash: txHash });
      await refreshUser();
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'MetaMask deposit failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateGatewayPayment = async () => {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const { data } = await api.post('/crypto/gateway/create', {
        amount_usdt: numericUsdt,
        network: gatewayNetwork,
      });
      setGatewayPayment(data.payment);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create gateway payment.');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckGatewayStatus = async () => {
    if (!gatewayPayment?.payment_id) return;
    setLoading(true);
    try {
      const { data } = await api.get(`/crypto/gateway/status/${gatewayPayment.payment_id}`);
      if (data.deposit?.status === 'Completed') {
        setResult({
          message: `Payment Confirmed! ₹${data.deposit.amount_inr} credited to Fund Wallet.`,
          tx_hash: String(gatewayPayment.payment_id),
        });
        setGatewayPayment(null);
        await refreshUser();
      } else {
        setError(`Current Gateway Status: ${data.gateway_status || 'waiting'} — complete transfer and check again.`);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout title="Add Fund (Web3 Crypto)">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 glass-card rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white">Crypto Deposit (BEP20 USDT)</h2>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border border-blue-500/40 bg-blue-500/15 text-blue-300">
                  {mode.replace('_', ' ')}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                {mode === 'sandbox' && connected ? connected.network : 'BEP20 • ERC20 (Ethereum) • TRC20 (TRON)'} • Tether USD (USDT)
              </p>
            </div>

            {mode === 'sandbox' ? (
              <button
                onClick={() => setDrawerOpen(true)}
                className="btn-electric flex items-center gap-2 px-3.5 py-2 rounded-xl text-white text-xs font-semibold"
              >
                <Wallet className="w-4 h-4" />
                {connected ? 'Switch / Faucet Wallet' : 'Connect Wallet'}
              </button>
            ) : mode === 'metamask_bep20' ? (
              <button
                onClick={connectMetaMask}
                className="btn-electric flex items-center gap-2 px-3.5 py-2 rounded-xl text-white text-xs font-semibold"
              >
                <Wallet className="w-4 h-4" />
                {mmAccount ? `${mmAccount.slice(0, 6)}...${mmAccount.slice(-4)}` : 'Connect MetaMask'}
              </button>
            ) : null}
          </div>

          {mode === 'sandbox' && connected && (
            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-semibold text-emerald-300 uppercase">Connected Sandbox Wallet</div>
                <div className="text-xs font-mono text-white mt-0.5 break-all">{connected.address}</div>
              </div>
              <div className="text-right shrink-0">
                <div className="text-[10px] text-slate-400">Live Test USDT</div>
                <div className="text-base font-extrabold text-emerald-400">
                  {Number(connected.usdt_balance).toFixed(2)} USDT
                </div>
              </div>
            </div>
          )}

          {error && <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs">{error}</div>}

          {result && (
            <div className="p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/30 space-y-1">
              <div className="flex items-center gap-2 text-emerald-300 text-xs font-bold">
                <CheckCircle2 className="w-4 h-4" /> {result.message}
              </div>
              <div className="text-[11px] text-slate-300 font-mono break-all">TxHash / Ref: {result.tx_hash}</div>
            </div>
          )}

          {!gatewayPayment ? (
            <>
              <div className="space-y-2">
                <label className="block text-xs font-medium text-slate-300">
                  Enter Amount In USDT (Min: 0.001 USDT • Max: 5000 USDT)
                </label>
                <input
                  type="number"
                  step="0.001"
                  min="0.001"
                  max="5000"
                  value={amountUsdt}
                  onChange={(e) => setAmountUsdt(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-base font-bold text-white focus:outline-none focus:border-blue-500"
                />
                <div className="flex justify-between text-xs text-slate-400">
                  <span>Conversion Rate: 1 USDT = ₹{usdtRate}</span>
                  <span className="text-[#4f6ef7] font-semibold">You Receive: ₹{inrPreview} in Fund Wallet</span>
                </div>
              </div>

              {mode === 'sandbox' && (
                <button
                  disabled={!connected || numericUsdt < 0.001 || numericUsdt > 5000}
                  onClick={() => setConfirmModal(true)}
                  className="btn-electric w-full py-3 rounded-xl text-white font-bold text-sm disabled:opacity-40"
                >
                  DEPOSIT {numericUsdt} TEST USDT
                </button>
              )}

              {mode === 'metamask_bep20' && (
                <button
                  disabled={loading || numericUsdt < 0.001}
                  onClick={handleMetaMaskDeposit}
                  className="btn-electric w-full py-3 rounded-xl text-white font-bold text-sm disabled:opacity-40"
                >
                  {loading ? 'Processing On-Chain...' : mmAccount ? `SEND ${numericUsdt} USDT VIA METAMASK` : 'CONNECT METAMASK TO PAY'}
                </button>
              )}

              {(mode === 'nowpayments_sandbox' || mode === 'nowpayments_live') && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs text-slate-300 mb-1.5">Select Crypto Network</label>
                    <div className="grid grid-cols-3 gap-2">
                      {(['BEP20', 'ERC20', 'TRC20'] as const).map((net) => (
                        <button
                          type="button"
                          key={net}
                          onClick={() => setGatewayNetwork(net)}
                          className={`py-2 rounded-xl text-xs font-bold border ${
                            gatewayNetwork === net
                              ? 'bg-blue-600/25 border-blue-500 text-white'
                              : 'bg-white/5 border-white/10 text-slate-400'
                          }`}
                        >
                          {net}
                        </button>
                      ))}
                    </div>
                  </div>
                  <button
                    disabled={loading || numericUsdt < 1}
                    onClick={handleCreateGatewayPayment}
                    className="btn-electric w-full py-3 rounded-xl text-white font-bold text-sm disabled:opacity-40"
                  >
                    {loading ? 'Creating Payment Address...' : `GENERATE ${gatewayNetwork} ADDRESS (${numericUsdt} USDT)`}
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="p-5 rounded-2xl bg-black/40 border border-blue-500/30 space-y-4 text-center">
              <div className="text-sm font-bold text-white">
                Send exactly <span className="text-emerald-400">{gatewayPayment.pay_amount} USDT (BEP20)</span>
              </div>
              <div className="bg-white p-3 rounded-xl inline-block">
                <QRCodeSVG value={gatewayPayment.pay_address} size={150} />
              </div>
              <div className="p-3 rounded-xl bg-white/5 border border-white/10 font-mono text-xs text-slate-200 break-all">
                {gatewayPayment.pay_address}
              </div>
              <div className="flex gap-3 justify-center">
                <button
                  onClick={handleCheckGatewayStatus}
                  disabled={loading}
                  className="btn-electric flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-xs font-bold"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Check Payment Status
                </button>
                <button
                  onClick={() => setGatewayPayment(null)}
                  className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-slate-300"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 glass-card rounded-2xl p-6 space-y-4">
          <h3 className="text-sm font-bold text-white">Transaction Info</h3>
          <div className="space-y-3 text-xs">
            {[
              ['Active Mode', mode.toUpperCase()],
              ['Network', 'BNB Smart Chain (BEP20)'],
              ['Token', 'Tether USD (USDT)'],
              ['Gas Fee', '~ $0.01 - $0.05 (BNB)'],
              ['Credit Destination', 'Fund Wallet (INR Equivalent)'],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between p-3 rounded-xl bg-white/[0.03] border border-white/5">
                <span className="text-slate-400">{k}</span>
                <span className="text-white font-semibold">{v}</span>
              </div>
            ))}
          </div>

          <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-200 flex gap-2">
            <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <span>
              Admins can switch between <strong>Built-in Sandbox</strong>, <strong>Real MetaMask BEP20</strong>, and{' '}
              <strong>NOWPayments (Sandbox / Live Key)</strong> anytime in <strong>Admin → System Settings</strong>.
            </span>
          </div>
        </div>
      </div>

      {confirmModal && connected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="glass-card rounded-3xl p-6 max-w-sm w-full space-y-5 border border-blue-500/30">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Coins className="w-5 h-5 text-amber-400" />
                <h3 className="text-sm font-bold text-white">Confirm Sandbox Transaction</h3>
              </div>
              <button onClick={() => setConfirmModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">From Wallet</span>
                <span className="font-mono text-slate-200">
                  {connected.address.slice(0, 10)}...{connected.address.slice(-6)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Amount</span>
                <span className="font-bold text-white">{numericUsdt} USDT</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-white/10">
                <span className="text-slate-400">Fund Wallet Credit</span>
                <span className="font-bold text-emerald-400">₹{inrPreview}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setConfirmModal(false)}
                className="py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-semibold"
              >
                Reject
              </button>
              <button
                disabled={loading}
                onClick={handleSandboxConfirm}
                className="py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
              >
                {loading ? 'Signing...' : 'Confirm & Pay'}
              </button>
            </div>
          </div>
        </div>
      )}

      <CryptoWalletDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} onWalletUpdated={loadData} />
    </Layout>
  );
};
