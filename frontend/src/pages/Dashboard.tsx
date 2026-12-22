import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeftRight,
  ArrowRight,
  Award,
  Calendar,
  Check,
  ChevronRight,
  Copy,
  Link2,
  Mail,
  PlusCircle,
  QrCode,
  Share2,
  Sparkles,
  TrendingUp,
  UserPlus,
  Users,
  Wallet,
  X,
  Zap,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import api from '../lib/api';
import { Layout } from '../components/Layout';
import { DataTable } from '../components/DataTable';

export const Dashboard: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState<string | null>(null);
  const [qrOpen, setQrOpen] = useState(false);
  const [collapsedNodes, setCollapsedNodes] = useState<Record<number, boolean>>({});

  const toggleNode = (id: number) => {
    setCollapsedNodes((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  useEffect(() => {
    api.get('/dashboard/summary').then((res) => {
      setData(res.data);
      setLoading(false);
    });
  }, []);

  const copyText = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 1500);
  };

  if (loading || !data) {
    return (
      <Layout title="Dashboard">
        <div className="p-12 text-center text-slate-400 text-base">Loading dashboard...</div>
      </Layout>
    );
  }

  const { user, kpis, network, capping, recent_earnings, settings, network_tree } = data;
  const referralUrl = `${window.location.origin}/register?ref=${user.uid}`;
  const totalWallets = Number(user.main_wallet) + Number(user.fund_wallet);

  const cappingColor =
    capping.percent >= 85
      ? 'from-rose-500 to-red-600'
      : capping.percent >= 60
      ? 'from-amber-400 to-orange-500'
      : 'from-emerald-400 to-green-500';

  return (
    <Layout title="Dashboard" announcement={settings?.announcement}>
      <div className="space-y-6">
        {/* Row 1: Profile Card (8 cols) + Stacked Quick Actions (4 cols) */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          {/* Profile Card */}
          <div className="xl:col-span-8 glass-card rounded-3xl p-6 sm:p-7 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-xl font-extrabold uppercase shadow-lg shadow-blue-600/30 border-2 border-white/20">
                  {user.first_name?.[0]}
                </div>
                <div className="space-y-1.5">
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                    {user.first_name} {user.last_name}
                  </h2>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="px-3 py-1 rounded-full bg-white/[0.06] border border-white/15 text-xs font-semibold text-slate-300">
                      UID: <span className="text-[#4f6ef7]">{user.uid}</span>
                    </span>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                        user.status === 'Active'
                          ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/35'
                          : 'bg-slate-500/20 text-slate-300 border-white/15'
                      }`}
                    >
                      • {user.status}
                    </span>
                  </div>
                </div>
              </div>

              <div className="px-5 py-3.5 rounded-2xl bg-white/[0.04] border border-white/10 text-center">
                <div className="text-2xl font-extrabold text-white">
                  {Number(user.package_value).toLocaleString()} USDT
                </div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mt-0.5">
                  PACKAGE VALUE
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-sm">
              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <Mail className="w-4 h-4 text-[#4f6ef7] shrink-0" />
                  <div className="truncate">
                    <div className="text-xs text-slate-400">Email Address</div>
                    <div className="text-sm font-medium text-white truncate">{user.email}</div>
                  </div>
                </div>
                <button
                  onClick={() => copyText('email', user.email)}
                  className="p-2 rounded-lg hover:bg-white/10 text-slate-300 shrink-0"
                >
                  {copied === 'email' ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>

              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <Wallet className="w-4 h-4 text-amber-400 shrink-0" />
                  <div className="truncate">
                    <div className="text-xs text-slate-400">Wallet Address</div>
                    <div className="text-sm font-mono text-white truncate">
                      {user.wallet_address || 'Not connected'}
                    </div>
                  </div>
                </div>
                {user.wallet_address && (
                  <button
                    onClick={() => copyText('wallet', user.wallet_address)}
                    className="p-2 rounded-lg hover:bg-white/10 text-slate-300 shrink-0"
                  >
                    {copied === 'wallet' ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  </button>
                )}
              </div>

              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center gap-3">
                <Calendar className="w-4 h-4 text-sky-400 shrink-0" />
                <div>
                  <div className="text-xs text-slate-400">Member Since</div>
                  <div className="text-sm font-medium text-white">
                    {new Date(user.created_at).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center gap-3">
                <UserPlus className="w-4 h-4 text-purple-400 shrink-0" />
                <div>
                  <div className="text-xs text-slate-400">Sponsored By</div>
                  <div className="text-sm font-medium text-white">
                    {user.sponsor ? `${user.sponsor.username} (${user.sponsor.uid})` : 'N/A'}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions (Stacked Full-Width Rows) */}
          <div className="xl:col-span-4 glass-card rounded-3xl p-6 flex flex-col justify-between space-y-4">
            <div className="flex items-center gap-2 text-base font-bold text-white">
              <Zap className="w-4 h-4 text-[#4f6ef7]" />
              <span>Quick Actions</span>
            </div>

            <div className="space-y-3 flex-1 flex flex-col justify-center">
              <Link
                to="/user/fund/add"
                className="flex items-center justify-between px-4 py-4 rounded-2xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/10 transition-colors"
              >
                <span className="flex items-center gap-3.5 text-sm font-semibold text-white">
                  <PlusCircle className="w-5 h-5 text-[#4f6ef7]" />
                  Add Funds
                </span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </Link>

              <Link
                to="/user/fund/transfer"
                className="flex items-center justify-between px-4 py-4 rounded-2xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/10 transition-colors"
              >
                <span className="flex items-center gap-3.5 text-sm font-semibold text-white">
                  <ArrowLeftRight className="w-5 h-5 text-emerald-400" />
                  Transfer
                </span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </Link>

              <Link
                to="/user/topup/index"
                className="flex items-center justify-between px-4 py-4 rounded-2xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/10 transition-colors"
              >
                <span className="flex items-center gap-3.5 text-sm font-semibold text-white">
                  <Zap className="w-5 h-5 text-amber-400" />
                  Top Up
                </span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </Link>
            </div>
          </div>
        </div>

        {/* Row 2: Full-Width Referral Link Card */}
        <div className="glass-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-[#3b66f5] flex items-center justify-center text-white shadow-lg shadow-blue-600/30">
              <Share2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Referral Link</h3>
              <p className="text-xs text-slate-400">Share &amp; earn commissions</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="flex-1 flex items-center gap-3 bg-black/50 border border-white/15 rounded-2xl px-4 py-3">
              <Link2 className="w-4 h-4 text-[#4f6ef7] shrink-0" />
              <input
                readOnly
                value={referralUrl}
                className="w-full bg-transparent text-sm text-slate-200 focus:outline-none"
              />
            </div>
            <button
              onClick={() => copyText('ref', referralUrl)}
              className="btn-electric flex items-center justify-center gap-2 px-7 py-3 rounded-2xl text-white text-sm font-bold shrink-0"
            >
              {copied === 'ref' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied === 'ref' ? 'Copied!' : 'Copy'}
            </button>
          </div>

          <div className="flex items-center justify-between pt-1">
            <button
              onClick={() => setQrOpen(true)}
              className="flex items-center gap-2 text-xs text-slate-400 hover:text-white transition-colors"
            >
              <QrCode className="w-4 h-4 text-[#4f6ef7]" />
              <span>Scan QR to register</span>
            </button>
            <button
              onClick={() => setQrOpen(true)}
              className="p-2.5 rounded-xl bg-white/[0.04] hover:bg-white/10 border border-white/15 text-slate-300"
            >
              <QrCode className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 4 Income KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          {[
            {
              label: 'Stake Holder Reward',
              value: kpis.roi_income,
              sub: `Today +${Number(kpis.today_roi).toFixed(2)} USDT`,
              icon: <Sparkles className="w-5 h-5 text-[#4f6ef7]" />,
            },
            {
              label: 'Direct Income',
              value: kpis.direct_income,
              sub: `Today +${Number(kpis.today_direct).toFixed(2)} USDT`,
              icon: <Users className="w-5 h-5 text-emerald-400" />,
            },
            {
              label: 'Tour Reward',
              value: kpis.tour_reward,
              sub: `Today +${Number(kpis.today_bonanza).toFixed(2)} USDT`,
              icon: <Award className="w-5 h-5 text-amber-400" />,
            },
            {
              label: 'Total Revenue',
              value: kpis.total_revenue,
              sub: `Cap Used ${capping.percent}%`,
              icon: <TrendingUp className="w-5 h-5 text-sky-400" />,
            },
          ].map((kpi) => (
            <div key={kpi.label} className="glass-card rounded-3xl p-6 flex items-center justify-between">
              <div>
                <div className="text-sm text-slate-300 font-medium">{kpi.label}</div>
                <div className="text-2xl sm:text-3xl font-extrabold text-white mt-1.5">
                  {Number(kpi.value).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} <span className="text-base font-bold text-[#4f6ef7]">USDT</span>
                </div>
                <div className="text-xs text-emerald-400 mt-1.5 font-semibold">{kpi.sub}</div>
              </div>
              <div className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/10">{kpi.icon}</div>
            </div>
          ))}
        </div>

        {/* Digital Wallets + Network Stats + Capping Monitor */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 glass-card rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white">Digital Wallets</h3>
                <p className="text-xs text-slate-400 mt-0.5">2 Active • Total: {totalWallets.toLocaleString()} USDT</p>
              </div>
              <Wallet className="w-5 h-5 text-[#4f6ef7]" />
            </div>

            <div className="space-y-3.5">
              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-200">Main Wallet</span>
                  <Link
                    to="/user/payout"
                    className="text-xs px-3 py-1 rounded-xl bg-blue-600/20 text-blue-300 hover:bg-blue-600/30 font-semibold border border-blue-500/30"
                  >
                    Withdraw
                  </Link>
                </div>
                <div className="text-2xl font-extrabold text-white">
                  {Number(user.main_wallet).toLocaleString(undefined, { minimumFractionDigits: 2 })} USDT
                </div>
                <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-[#3b66f5] rounded-full transition-all"
                    style={{ width: `${totalWallets > 0 ? Math.min(100, (Number(user.main_wallet) / totalWallets) * 100) : 0}%` }}
                  />
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-200">Fund Wallet</span>
                  <Link
                    to="/user/fund/transfer"
                    className="text-xs px-3 py-1 rounded-xl bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 font-semibold border border-emerald-500/30"
                  >
                    Transfer
                  </Link>
                </div>
                <div className="text-2xl font-extrabold text-emerald-400">
                  {Number(user.fund_wallet).toLocaleString(undefined, { minimumFractionDigits: 2 })} USDT
                </div>
                <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 rounded-full transition-all"
                    style={{ width: `${totalWallets > 0 ? Math.min(100, (Number(user.fund_wallet) / totalWallets) * 100) : 0}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 glass-card rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">Network Stats</h3>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                Live
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10">
                <div className="text-xs text-slate-400">Direct</div>
                <div className="text-xl font-extrabold text-white mt-1">{network.direct}</div>
              </div>
              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10">
                <div className="text-xs text-slate-400">Active Direct</div>
                <div className="text-xl font-extrabold text-emerald-400 mt-1">{network.active_direct}</div>
              </div>
              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10">
                <div className="text-xs text-slate-400">Total Gen</div>
                <div className="text-xl font-extrabold text-white mt-1">{network.total_gen}</div>
              </div>
              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10">
                <div className="text-xs text-slate-400">Active Gen</div>
                <div className="text-xl font-extrabold text-emerald-400 mt-1">{network.active_gen}</div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-blue-500/10 border border-blue-500/25 flex items-center justify-between">
              <span className="text-sm text-blue-200 font-medium">Team Business</span>
              <span className="text-lg font-extrabold text-white">
                {Number(network.team_business).toLocaleString(undefined, { minimumFractionDigits: 2 })} USDT
              </span>
            </div>
          </div>

          <div className="lg:col-span-3 glass-card rounded-3xl p-6 flex flex-col justify-between space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">Capping Monitor</h3>
              <span className="text-xs font-bold text-slate-300">{capping.percent}% used</span>
            </div>

            <div className="space-y-2">
              <div className="w-full h-3.5 rounded-full bg-white/10 overflow-hidden">
                <div
                  className={`h-full bg-gradient-to-r ${cappingColor} rounded-full transition-all`}
                  style={{ width: `${capping.percent}%` }}
                />
              </div>
              <div className="flex justify-between text-xs text-slate-400">
                <span>Safe</span>
                <span>Warning</span>
                <span>Critical</span>
              </div>
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">Limit:</span>
                <span className="font-bold text-white">{Number(capping.limit).toLocaleString()} USDT</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Earned:</span>
                <span className="font-bold text-emerald-400">{Number(capping.earned).toLocaleString()} USDT</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Balance:</span>
                <span className="font-bold text-[#4f6ef7]">{Number(capping.balance).toLocaleString()} USDT</span>
              </div>
            </div>

            {capping.percent >= 80 && (
              <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-300 flex gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>Threshold approaching — 100% will throttle earnings.</span>
              </div>
            )}
          </div>
        </div>

        {/* Direct & Downline Network Tree Diagram */}
        {network_tree && (
          <div className="glass-card rounded-3xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-white">Direct &amp; Downline Network Diagram</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Interactive hierarchy: You → Direct Members (Level 1) → Downline (Levels 2–3)
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <span className="flex items-center gap-1.5 text-slate-300">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#3b66f5]" /> You
                </span>
                <span className="flex items-center gap-1.5 text-slate-300">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" /> Active
                </span>
                <span className="flex items-center gap-1.5 text-slate-300">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-500" /> Inactive
                </span>
                <Link
                  to="/team-users"
                  className="ml-2 text-[#4f6ef7] hover:text-blue-400 font-semibold flex items-center gap-1"
                >
                  Full Tree <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            <div className="overflow-x-auto pb-2">
              <div className="min-w-[680px] flex flex-col items-center">
                {(() => {
                  const renderNode = (node: any): React.ReactNode => {
                    const isRoot = node.level === 0;
                    const hasChildren = node.children && node.children.length > 0;
                    const isCollapsed = !!collapsedNodes[node.id];

                    const borderClass = isRoot
                      ? 'border-[#3b66f5] bg-blue-600/15 shadow-lg shadow-blue-600/20'
                      : node.status === 'Active'
                      ? 'border-emerald-500/45 bg-emerald-500/10'
                      : 'border-white/15 bg-white/[0.03]';

                    return (
                      <div key={node.id} className="flex flex-col items-center">
                        <button
                          type="button"
                          onClick={() => hasChildren && toggleNode(node.id)}
                          className={`px-4 py-2.5 rounded-2xl border text-center min-w-[148px] transition-all ${borderClass} ${
                            hasChildren ? 'cursor-pointer hover:scale-[1.02]' : 'cursor-default'
                          }`}
                        >
                          <div className="flex items-center justify-center gap-1.5">
                            <span
                              className={`w-2 h-2 rounded-full ${
                                isRoot ? 'bg-[#4f6ef7]' : node.status === 'Active' ? 'bg-emerald-400' : 'bg-slate-500'
                              }`}
                            />
                            <span className="text-xs font-bold text-white truncate max-w-[110px]">
                              {node.username}
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-400 mt-0.5">
                            {isRoot ? 'YOU' : `L${node.level} • ${node.uid}`}
                          </div>
                          <div className="text-xs font-extrabold text-emerald-400 mt-1">
                            {Number(node.package_value).toLocaleString()} USDT
                          </div>
                          {hasChildren && (
                            <div className="text-[10px] text-blue-300 mt-0.5">
                              {isCollapsed ? `+ ${node.children.length} hidden` : `${node.children.length} direct`}
                            </div>
                          )}
                        </button>

                        {hasChildren && !isCollapsed && (
                          <>
                            <div className="w-px h-5 bg-white/20" />
                            <div className="flex items-start justify-center gap-4 relative pt-3 border-t border-white/20">
                              {node.children.map((child: any) => (
                                <div key={child.id} className="flex flex-col items-center relative">
                                  <div className="w-px h-3 bg-white/20 -mt-3 mb-0" />
                                  {renderNode(child)}
                                </div>
                              ))}
                            </div>
                          </>
                        )}
                      </div>
                    );
                  };
                  return renderNode(network_tree);
                })()}
              </div>
            </div>
          </div>
        )}

        {/* Recent Earnings Table */}
        <div className="glass-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white">Recent Earnings</h3>
            <Link
              to="/user/income-report"
              className="flex items-center gap-1 text-sm font-semibold text-[#4f6ef7] hover:text-blue-400"
            >
              View All Transactions <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <DataTable
            data={recent_earnings}
            columns={[
              {
                header: 'AMOUNT',
                accessor: (row: any) => (
                  <span className="font-bold text-emerald-400 text-sm">+{Number(row.amount).toFixed(2)} USDT</span>
                ),
                searchValue: (row: any) => String(row.amount),
              },
              {
                header: 'REMARK',
                accessor: (row: any) => <span className="text-sm">{row.remark}</span>,
                searchValue: (row: any) => row.remark,
              },
              {
                header: 'DATE',
                accessor: (row: any) => (
                  <span className="text-xs text-slate-400">
                    {new Date(row.created_at).toLocaleString()}
                  </span>
                ),
              },
            ]}
          />
        </div>
      </div>

      {/* Referral QR Modal */}
      {qrOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="glass-card rounded-3xl p-6 max-w-xs w-full text-center space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">Scan QR to Register</h3>
              <button onClick={() => setQrOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="bg-white p-4 rounded-2xl inline-block">
              <QRCodeSVG value={referralUrl} size={180} />
            </div>
            <p className="text-xs text-slate-400 break-all">{referralUrl}</p>
          </div>
        </div>
      )}
    </Layout>
  );
};
