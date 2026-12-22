import React, { useEffect, useState } from 'react';
import { AlertCircle, Award, CheckCircle2, Clock, Gift, LineChart, Share2, Trophy, User } from 'lucide-react';
import api from '../lib/api';
import { Layout } from '../components/Layout';

const rankBadgeColors: Record<string, string> = {
  Silver: 'bg-slate-300 text-slate-900',
  Gold: 'bg-amber-400 text-slate-900',
  Platinum: 'bg-slate-200 text-slate-900',
  Diamond: 'bg-teal-400 text-slate-900',
  'Crown Diamond': 'bg-fuchsia-500 text-white',
  'Crown Ambassador': 'bg-orange-500 text-white',
  'Double Crown Ambassador': 'bg-indigo-500 text-white',
  'President Ambassador': 'bg-rose-500 text-white',
};

const businessLabel = (target: number) => {
  if (target >= 10000000) return `${target / 10000000} CR`;
  return `${target / 100000} Lakh`;
};

export const RankAchievement: React.FC = () => {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    api.get('/ranks').then((res) => setData(res.data));
  }, []);

  if (!data) {
    return (
      <Layout title="Dashboard">
        <div className="py-10 text-center text-sm text-slate-400">Loading ranks...</div>
      </Layout>
    );
  }

  const { legs, ranks } = data;
  const achievedRanks = ranks.filter((r: any) => r.achieved);
  const currentRank = achievedRanks.length > 0 ? achievedRanks[achievedRanks.length - 1].name : 'None';
  const nextRank = ranks.find((r: any) => !r.achieved) || ranks[ranks.length - 1];
  const legLeaders = legs.breakdown || [];

  const legCards = [
    {
      title: 'Leg 1 (40%)',
      sub: 'Primary Leg',
      leaderId: legLeaders[0]?.uid || 'N/A',
      leaderLabel: 'Primary Leg Leader',
      business: Number(legs.leg1 || 0),
      required: Number(nextRank?.req_leg1 || 40000),
      accentBorder: 'border-l-4 border-l-blue-500 border-blue-500/40',
      circleBg: 'bg-blue-600',
      textColor: 'text-[#4f6ef7]',
      barColor: 'bg-[#3b66f5]',
    },
    {
      title: 'Leg 2 (40%)',
      sub: 'Secondary Leg',
      leaderId: legLeaders[1]?.uid || 'N/A',
      leaderLabel: 'Secondary Leg Leader',
      business: Number(legs.leg2 || 0),
      required: Number(nextRank?.req_leg2 || 40000),
      accentBorder: 'border-l-4 border-l-emerald-500 border-emerald-500/40',
      circleBg: 'bg-emerald-500',
      textColor: 'text-emerald-400',
      barColor: 'bg-emerald-500',
    },
    {
      title: 'Leg 3 (20%)',
      sub: 'Multiple Legs',
      leaderId: 'Multiple Legs',
      leaderLabel: `${Math.max(0, legLeaders.length - 2)} Additional Legs`,
      business: Number(legs.leg3_plus || 0),
      required: Number(nextRank?.req_leg3 || 20000),
      accentBorder: 'border-l-4 border-l-sky-400 border-sky-400/40',
      circleBg: 'bg-sky-500',
      textColor: 'text-sky-400',
      barColor: 'bg-sky-400',
    },
  ];

  return (
    <Layout title="Dashboard">
      <div className="space-y-6">
        {/* Top Banner */}
        <div className="glass-card rounded-2xl p-6">
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#4f6ef7]">Rank Progress Dashboard</h2>
          <p className="text-xs text-slate-400 mt-1">Track your rank progression and unlock exclusive rewards</p>
        </div>

        {/* 4 KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="glass-card rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="w-9 h-9 rounded-xl bg-blue-500/10 border border-blue-500/25 flex items-center justify-center text-[#4f6ef7]">
                <Award className="w-4 h-4" />
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold border border-blue-500/40 text-[#4f6ef7]">
                RANK
              </span>
            </div>
            <div>
              <div className="text-xs text-slate-400">Current Rank</div>
              <div className="text-2xl font-extrabold text-white mt-0.5">{currentRank}</div>
            </div>
            <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs">
              <span className="text-slate-400">Status</span>
              <span className="text-emerald-400 font-semibold">Active</span>
            </div>
          </div>

          <div className="glass-card rounded-2xl p-5 space-y-4 border-blue-500/35">
            <div className="flex items-center justify-between">
              <div className="w-9 h-9 rounded-xl bg-blue-500/10 border border-blue-500/25 flex items-center justify-center text-[#4f6ef7]">
                <LineChart className="w-4 h-4" />
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold border border-blue-500/40 text-[#4f6ef7]">
                BUSINESS
              </span>
            </div>
            <div>
              <div className="text-xs text-slate-400">Total Team Business</div>
              <div className="text-2xl font-extrabold text-[#4f6ef7] mt-0.5">
                {Number(legs.total_business).toLocaleString()} USDT
              </div>
            </div>
            <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs">
              <span className="text-slate-400">This Month</span>
              <span className="text-[#4f6ef7] font-semibold">+{Number(legs.this_month_business || 0).toLocaleString()} USDT</span>
            </div>
          </div>

          <div className="glass-card rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-center text-amber-400">
                <Clock className="w-4 h-4" />
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold border border-amber-500/40 text-amber-400">
                REWARDS
              </span>
            </div>
            <div>
              <div className="text-xs text-slate-400">Pending Rewards</div>
              <div className="text-2xl font-extrabold text-amber-400 mt-0.5">
                {Number(legs.pending_rewards || 0).toFixed(2)} USDT
              </div>
            </div>
            <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs">
              <span className="text-slate-400">Processing</span>
              <span className="text-amber-400 font-semibold">7-10 Days</span>
            </div>
          </div>

          <div className="glass-card rounded-2xl p-5 space-y-4 border-emerald-500/30">
            <div className="flex items-center justify-between">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center text-emerald-400">
                <Trophy className="w-4 h-4" />
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold border border-emerald-500/40 text-emerald-400">
                NEXT
              </span>
            </div>
            <div>
              <div className="text-xs text-slate-400">Next Rank Progress</div>
              <div className="text-2xl font-extrabold text-emerald-400 mt-0.5">
                {nextRank?.progress ?? 0}% <span className="text-sm font-semibold">Complete</span>
              </div>
            </div>
            <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs">
              <span className="text-slate-400">{nextRank?.name}</span>
              <span className="text-emerald-400 font-semibold">Target {Number(nextRank?.target || 0).toLocaleString()} USDT</span>
            </div>
          </div>
        </div>

        {/* Leg Performance Analysis (Pixel-Exact 40% / 40% / 20% Cards) */}
        <div className="glass-card rounded-2xl p-6 space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-[#4f6ef7]">
              <Share2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Leg Performance Analysis</h3>
              <p className="text-xs text-slate-400">
                Available Business for Next Rank: <span className="text-[#4f6ef7] font-semibold">{nextRank?.name}</span>
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {legCards.map((leg) => {
              const available = Math.min(leg.business, leg.required);
              const pct = leg.required > 0 ? Math.min(100, Math.round((available / leg.required) * 100)) : 0;
              const remaining = Math.max(0, leg.required - leg.business);

              return (
                <div
                  key={leg.title}
                  className={`rounded-2xl p-5 bg-white/[0.02] border ${leg.accentBorder} space-y-4`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full ${leg.circleBg} flex items-center justify-center text-white`}>
                      <User className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-white">{leg.title}</div>
                      <div className="text-xs text-slate-400">{leg.sub}</div>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-slate-300">
                      <User className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white">{leg.leaderId}</div>
                      <div className="text-[11px] text-slate-400">{leg.leaderLabel}</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="p-3 rounded-xl bg-white/[0.03] border border-white/5">
                      <div className="text-[11px] text-slate-400">Total Business</div>
                      <div className={`text-base font-extrabold mt-0.5 ${leg.textColor}`}>
                        {leg.business.toLocaleString()} USDT
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-white/[0.03] border border-white/5">
                      <div className="text-[11px] text-slate-400">Available</div>
                      <div className="text-base font-extrabold text-emerald-400 mt-0.5">
                        {available.toLocaleString()} USDT
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400">Progress</span>
                      <span className={`font-bold ${leg.textColor}`}>{pct}%</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <div className={`h-full ${leg.barColor} rounded-full`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>

                  <div className="pt-1 border-t border-white/10 space-y-1">
                    <div className="text-xs font-semibold text-white">Required: {leg.required.toLocaleString()} USDT</div>
                    {remaining > 0 ? (
                      <div className="flex items-center gap-1.5 text-[11px] text-rose-400">
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>Need {remaining.toLocaleString()} USDT more</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5 text-[11px] text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Leg Target Met</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Rank Rewards & Benefits Table (Screenshot 3) */}
        <div className="glass-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-[#4f6ef7]">
              <Gift className="w-4 h-4" />
            </div>
            <h3 className="text-base font-bold text-white">Rank Rewards &amp; Benefits</h3>
          </div>

          <div className="overflow-x-auto rounded-xl border border-white/10">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#3b66f5]/60 bg-white/[0.02]">
                  <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-[#4f6ef7]">RANK</th>
                  <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-[#4f6ef7]">BUSINESS REQUIRED</th>
                  <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-[#4f6ef7]">REWARD OPTIONS</th>
                  <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-[#4f6ef7]">STATUS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-sm">
                {ranks.map((r: any) => (
                  <tr key={r.name} className="hover:bg-white/[0.03] transition-colors">
                    <td className="px-5 py-4">
                      <span
                        className={`inline-block px-3.5 py-1 rounded-full text-xs font-bold ${
                          rankBadgeColors[r.name] || 'bg-slate-600 text-white'
                        }`}
                      >
                        {r.name}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="font-bold text-white">{businessLabel(r.target)}</div>
                      <div className="text-xs text-slate-400">Team Business</div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/[0.03] border border-white/10 text-xs text-slate-200">
                        <Gift className="w-3.5 h-3.5 text-[#4f6ef7]" />
                        <span>{r.reward}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      {r.achieved ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/35">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Achieved
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-white/[0.04] text-slate-300 border border-white/15">
                          <Clock className="w-3.5 h-3.5" /> Upcoming
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
};
