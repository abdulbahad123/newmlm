import React, { useEffect, useState } from 'react';
import { Calendar, Coins, Download, Filter, LineChart, User } from 'lucide-react';
import api from '../lib/api';
import { Layout } from '../components/Layout';
import { DataTable } from '../components/DataTable';
import { useAuth } from '../context/AuthContext';

export const IncomeDetailsPage: React.FC<{ type: 'roi' | 'direct' | 'bonanza' }> = ({ type }) => {
  const [data, setData] = useState<{ total: number; logs: any[] }>({ total: 0, logs: [] });
  const titleMap = {
    roi: 'Stake Holder Reward',
    direct: 'Direct Income',
    bonanza: 'Tour Reward',
  };

  useEffect(() => {
    api.get(`/income/details/${type}`).then((res) => setData(res.data));
  }, [type]);

  return (
    <Layout title="Dashboard">
      <div className="space-y-5">
        <div className="glass-card rounded-2xl p-6 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-extrabold text-[#4f6ef7]">{titleMap[type]}</h2>
            <p className="text-xs text-slate-400 mt-1">Detailed payout history and earnings ledger</p>
          </div>
          <div className="text-right">
            <div className="text-[10px] text-slate-400 uppercase">Total Earned</div>
            <div className="text-2xl font-extrabold text-emerald-400">
              {Number(data.total).toFixed(2)} USDT
            </div>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <DataTable
            data={data.logs}
            columns={[
              { header: 'Amount', accessor: (r: any) => <span className="font-bold text-emerald-400">+{Number(r.amount).toFixed(2)} USDT</span> },
              { header: 'Source', accessor: (r: any) => <span>{r.source_user?.username || 'System'}</span> },
              { header: 'Remark', accessor: (r: any) => <span>{r.remark}</span> },
              { header: 'Date', accessor: (r: any) => <span className="text-xs text-slate-400">{new Date(r.created_at).toLocaleString()}</span> },
            ]}
          />
        </div>
      </div>
    </Layout>
  );
};

export const GeneralIncomeReport: React.FC = () => {
  const { user } = useAuth();
  const [range, setRange] = useState('overall');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [report, setReport] = useState<any>(null);

  const load = async () => {
    const params: Record<string, string> = { range };
    if (range === 'custom') {
      if (fromDate) params.from_date = fromDate;
      if (toDate) params.to_date = toDate;
    }
    const { data } = await api.get('/income/report', { params });
    setReport(data);
  };

  useEffect(() => {
    load();
  }, []);

  const handleExport = async () => {
    const res = await api.get('/income/export', { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'income-report.csv';
    a.click();
  };

  return (
    <Layout title="Dashboard">
      <div className="space-y-5">
        {/* Banner */}
        <div className="glass-card rounded-2xl p-6">
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#4f6ef7]">Income Report Analytics</h2>
          <p className="text-xs text-slate-400 mt-1">Track and monitor your income analytics in real-time</p>
        </div>

        {/* Filters */}
        <div className="glass-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <div className="w-7 h-7 rounded-lg bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-[#4f6ef7]">
              <Filter className="w-3.5 h-3.5" />
            </div>
            <span>Filters</span>
          </div>

          <div className="flex flex-wrap items-end gap-3">
            <div className="flex-1 min-w-[180px]">
              <label className="flex items-center gap-1.5 text-xs text-slate-300 mb-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#4f6ef7]" /> Date Range
              </label>
              <select
                value={range}
                onChange={(e) => setRange(e.target.value)}
                className="w-full bg-[#090b10] border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white"
              >
                <option value="overall" className="bg-slate-900">Overall</option>
                <option value="today" className="bg-slate-900">Today</option>
                <option value="yesterday" className="bg-slate-900">Yesterday</option>
                <option value="last_7_days" className="bg-slate-900">Last 7 Days</option>
                <option value="custom" className="bg-slate-900">Custom Range</option>
              </select>
            </div>

            <div className="flex-1 min-w-[160px]">
              <label className="flex items-center gap-1.5 text-xs text-slate-300 mb-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#4f6ef7]" /> From Date
              </label>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => {
                  setFromDate(e.target.value);
                  setRange('custom');
                }}
                className="w-full bg-[#090b10] border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white"
              />
            </div>

            <div className="flex-1 min-w-[160px]">
              <label className="flex items-center gap-1.5 text-xs text-slate-300 mb-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#4f6ef7]" /> To Date
              </label>
              <input
                type="date"
                value={toDate}
                onChange={(e) => {
                  setToDate(e.target.value);
                  setRange('custom');
                }}
                className="w-full bg-[#090b10] border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white"
              />
            </div>

            <button
              onClick={load}
              className="btn-electric flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-xs font-bold"
            >
              <LineChart className="w-4 h-4" /> View Report
            </button>
            <button
              onClick={handleExport}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-950/60 hover:bg-emerald-900/60 border border-emerald-500/35 text-emerald-400 text-xs font-bold"
            >
              <Download className="w-4 h-4" /> Export
            </button>
          </div>
        </div>

        {/* User Analytics For Card */}
        <div className="glass-card rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="text-xs text-slate-400 font-medium">User Analytics For</div>
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-full bg-[#3b66f5] flex items-center justify-center text-white shadow-lg shadow-blue-600/30">
                <User className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xl font-extrabold text-white">{user?.uid}</div>
                <div className="text-xs text-slate-400">{user?.email}</div>
              </div>
            </div>
          </div>

          <div className="px-4 py-2.5 rounded-xl bg-white/[0.02] border border-white/10 text-right">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">MEMBER SINCE</div>
            <div className="text-sm font-bold text-[#4f6ef7] mt-0.5">
              {user?.created_at
                ? new Date(user.created_at).toLocaleDateString('en-GB', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })
                : 'N/A'}
            </div>
          </div>
        </div>

        {report && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="glass-card rounded-2xl p-5 space-y-3">
                <div className="w-9 h-9 rounded-xl bg-blue-500/10 border border-blue-500/25 flex items-center justify-center text-[#4f6ef7]">
                  <Coins className="w-4 h-4" />
                </div>
                <div className="text-xs font-semibold text-white">Stake Holder Reward</div>
                <div className="text-2xl font-extrabold text-[#4f6ef7]">
                  {Number(report.summary.roi_total).toFixed(2)} USDT
                </div>
              </div>

              <div className="glass-card rounded-2xl p-5 space-y-3">
                <div className="w-9 h-9 rounded-xl bg-blue-500/10 border border-blue-500/25 flex items-center justify-center text-[#4f6ef7]">
                  <Coins className="w-4 h-4" />
                </div>
                <div className="text-xs font-semibold text-white">Direct Income</div>
                <div className="text-2xl font-extrabold text-[#4f6ef7]">
                  {Number(report.summary.direct_total).toFixed(2)} USDT
                </div>
              </div>

              <div className="glass-card rounded-2xl p-5 space-y-3">
                <div className="w-9 h-9 rounded-xl bg-blue-500/10 border border-blue-500/25 flex items-center justify-center text-[#4f6ef7]">
                  <Coins className="w-4 h-4" />
                </div>
                <div className="text-xs font-semibold text-white">Tour Reward</div>
                <div className="text-2xl font-extrabold text-[#4f6ef7]">
                  {Number(report.summary.bonanza_total).toFixed(2)} USDT
                </div>
              </div>
            </div>

            <div className="glass-card rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-xs text-slate-400">Total Income Summary (3 Sources)</div>
                <div className="text-2xl font-extrabold text-emerald-400 mt-0.5">
                  {Number(report.summary.grand_total).toFixed(2)} USDT
                </div>
              </div>
              <div className="flex gap-6 text-xs">
                <div>
                  <div className="text-slate-400">Average Daily</div>
                  <div className="font-bold text-white mt-0.5">{report.summary.average_daily} USDT</div>
                </div>
                <div>
                  <div className="text-slate-400">This Month</div>
                  <div className="font-bold text-[#4f6ef7] mt-0.5">{report.summary.this_month} USDT</div>
                </div>
              </div>
            </div>

            <div className="glass-card rounded-2xl p-5">
              <DataTable
                data={report.logs}
                columns={[
                  { header: 'Type', accessor: (r: any) => <span className="uppercase text-xs font-bold text-[#4f6ef7]">{r.type}</span> },
                  { header: 'Amount', accessor: (r: any) => <span className="font-bold text-emerald-400">+{Number(r.amount).toFixed(2)} USDT</span> },
                  { header: 'Remark', accessor: (r: any) => <span>{r.remark}</span> },
                  { header: 'Date', accessor: (r: any) => <span className="text-xs text-slate-400">{new Date(r.created_at).toLocaleString()}</span> },
                ]}
              />
            </div>
          </>
        )}
      </div>
    </Layout>
  );
};
