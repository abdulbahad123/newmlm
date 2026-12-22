import React, { useEffect, useState } from 'react';
import { Filter, X } from 'lucide-react';
import api from '../lib/api';
import { Layout } from '../components/Layout';
import { DataTable } from '../components/DataTable';

export const NetworkPage: React.FC<{ mode: 'direct' | 'team' }> = ({ mode }) => {
  const [members, setMembers] = useState<any[]>([]);
  const [status, setStatus] = useState('All');
  const [level, setLevel] = useState('All');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [showAllDates, setShowAllDates] = useState(true);
  const [filterByJoin, setFilterByJoin] = useState(true);
  const [loading, setLoading] = useState(true);

  const load = async (overrideReset = false) => {
    setLoading(true);
    const params: Record<string, string> = { status: overrideReset ? 'All' : status };
    if (mode === 'team' && !overrideReset && level !== 'All') params.level = level;
    if (!overrideReset && !showAllDates) {
      if (fromDate) params.from_date = fromDate;
      if (toDate) params.to_date = toDate;
    }

    const endpoint = mode === 'direct' ? '/network/direct' : '/network/team';
    const { data } = await api.get(endpoint, { params });
    setMembers(data.members || []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, [mode]);

  const handleReset = () => {
    setStatus('All');
    setLevel('All');
    setFromDate('');
    setToDate('');
    setShowAllDates(true);
    load(true);
  };

  return (
    <Layout title="Dashboard">
      <div className="space-y-5">
        {/* Banner Card */}
        <div className="glass-card rounded-2xl p-6 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white">
              {mode === 'direct' ? 'My Direct Referral' : 'Downline Network'}
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              {mode === 'direct'
                ? 'View and manage your directly referred team members'
                : 'View and filter your multi-level generation team'}
            </p>
          </div>
          <div className="px-4 py-2.5 rounded-xl bg-white/[0.03] border border-white/10 text-right shrink-0">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">TOTAL USERS</div>
            <div className="text-lg font-extrabold text-[#4f6ef7]">{members.length}</div>
          </div>
        </div>

        {/* Filter Options */}
        <div className="glass-card rounded-2xl p-5 space-y-3">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">FILTER OPTIONS</div>
          <div className="flex flex-wrap items-end gap-3">
            <div className="flex-1 min-w-[160px]">
              <label className="block text-xs text-slate-300 mb-1.5">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full bg-[#090b10] border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white"
              >
                <option value="All" className="bg-slate-900">All Status</option>
                <option value="Active" className="bg-slate-900">Active</option>
                <option value="Inactive" className="bg-slate-900">Inactive</option>
              </select>
            </div>

            {mode === 'team' && (
              <div className="flex-1 min-w-[150px]">
                <label className="block text-xs text-slate-300 mb-1.5">Level</label>
                <select
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                  className="w-full bg-[#090b10] border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white"
                >
                  <option value="All" className="bg-slate-900">All Levels</option>
                  {Array.from({ length: 10 }, (_, i) => i + 1).map((lvl) => (
                    <option key={lvl} value={String(lvl)} className="bg-slate-900">
                      Level {lvl}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="flex-1 min-w-[150px]">
              <label className="block text-xs text-slate-300 mb-1.5">From Date</label>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => {
                  setFromDate(e.target.value);
                  setShowAllDates(false);
                }}
                className="w-full bg-[#090b10] border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white"
              />
            </div>

            <div className="flex-1 min-w-[150px]">
              <label className="block text-xs text-slate-300 mb-1.5">To Date</label>
              <input
                type="date"
                value={toDate}
                onChange={(e) => {
                  setToDate(e.target.value);
                  setShowAllDates(false);
                }}
                className="w-full bg-[#090b10] border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white"
              />
            </div>

            <button
              onClick={() => load()}
              className="btn-electric flex items-center gap-2 px-6 py-2.5 rounded-xl text-white text-xs font-bold"
            >
              <Filter className="w-3.5 h-3.5" /> Apply
            </button>
            <button
              onClick={handleReset}
              className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-slate-300"
              title="Reset filters"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-5 pt-1 text-xs text-slate-300">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={showAllDates}
                onChange={(e) => setShowAllDates(e.target.checked)}
                className="rounded border-white/20"
              />
              <span>Show All Dates</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={filterByJoin}
                onChange={(e) => setFilterByJoin(e.target.checked)}
                className="rounded border-white/20"
              />
              <span>Filter by Join Date</span>
            </label>
          </div>
        </div>

        {/* Users Table */}
        <div className="glass-card rounded-2xl p-5 space-y-4">
          <div className="border-b border-white/10 pb-3">
            <h3 className="text-sm font-bold text-white">
              {mode === 'direct' ? 'Direct Users' : 'Downline Users'}
            </h3>
            <p className="text-xs text-slate-400">
              Total: {members.length} users | Showing {members.length} entries
            </p>
          </div>

          {loading ? (
            <div className="py-10 text-center text-sm text-slate-400">Loading network...</div>
          ) : (
            <DataTable
              data={members}
              columns={[
                { header: '#', accessor: (_r, idx) => <span className="text-slate-400">{idx + 1}</span> },
                {
                  header: 'User Info',
                  accessor: (r: any) => (
                    <div>
                      <div className="font-semibold text-white">{r.first_name} {r.last_name}</div>
                      <div className="text-[11px] text-slate-400">{r.email}</div>
                    </div>
                  ),
                },
                { header: 'Username', accessor: (r: any) => <span className="font-mono text-xs">{r.username}</span> },
                { header: 'Mobile', accessor: (r: any) => <span className="text-xs text-slate-300">{r.mobile || 'N/A'}</span> },
                ...(mode === 'team'
                  ? [{ header: 'Level', accessor: (r: any) => <span className="px-2 py-0.5 rounded-md bg-blue-500/20 text-[#4f6ef7] text-xs font-bold">L{r.level}</span> }]
                  : []),
                { header: 'Join Date', accessor: (r: any) => <span className="text-xs text-slate-300">{new Date(r.created_at).toLocaleDateString()}</span> },
                {
                  header: 'Activation Date',
                  accessor: (r: any) => (
                    <span className="text-xs text-slate-400">
                      {r.activated_at ? new Date(r.activated_at).toLocaleDateString() : '—'}
                    </span>
                  ),
                },
                {
                  header: 'Status',
                  accessor: (r: any) => (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                        r.status === 'Active'
                          ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                          : 'bg-slate-500/20 text-slate-300 border-white/10'
                      }`}
                    >
                      {r.status}
                    </span>
                  ),
                },
                { header: 'Package', accessor: (r: any) => <span className="font-semibold">₹{Number(r.package_value).toLocaleString()}</span> },
                { header: 'Team Business', accessor: (r: any) => <span className="text-emerald-400 font-semibold">₹{Number(r.team_business || 0).toLocaleString()}</span> },
              ]}
            />
          )}
        </div>
      </div>
    </Layout>
  );
};
