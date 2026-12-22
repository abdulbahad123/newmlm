import React, { useEffect, useState } from 'react';
import api from '../lib/api';
import { Layout } from '../components/Layout';
import { Column, DataTable } from '../components/DataTable';

const statusBadge = (status: string) => {
  const cls =
    status === 'Completed' || status === 'Active'
      ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
      : status === 'Pending'
      ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
      : 'bg-rose-500/15 text-rose-400 border-rose-500/30';
  return <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${cls}`}>{status}</span>;
};

export const HistoryPage: React.FC<{
  mode: 'add-fund' | 'fund-request' | 'transfer' | 'convert' | 'orders' | 'withdrawals';
}> = ({ mode }) => {
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const configMap: Record<
    typeof mode,
    { title: string; endpoint: string; dataKey: string; columns: Column<any>[] }
  > = {
    'add-fund': {
      title: 'Add Fund History (Web3 Crypto)',
      endpoint: '/fund/add-history',
      dataKey: 'deposits',
      columns: [
        { header: 'USDT', accessor: (r) => <span className="font-bold text-emerald-400">{Number(r.amount_usdt).toFixed(4)} USDT</span> },
        { header: 'INR CREDIT', accessor: (r) => <span>₹{Number(r.amount_inr).toLocaleString()}</span> },
        { header: 'TX HASH', accessor: (r) => <code className="text-[11px] text-slate-300">{r.tx_hash?.slice(0, 18)}...</code> },
        { header: 'STATUS', accessor: (r) => statusBadge(r.status) },
        { header: 'DATE', accessor: (r) => <span className="text-xs text-slate-400">{new Date(r.created_at).toLocaleString()}</span> },
      ],
    },
    'fund-request': {
      title: 'Fund Request History',
      endpoint: '/fund-request/history',
      dataKey: 'requests',
      columns: [
        { header: 'METHOD', accessor: (r) => <span>{r.payment_method} ({r.payment_type})</span> },
        { header: 'AMOUNT', accessor: (r) => <span className="font-bold">₹{Number(r.amount_inr).toLocaleString()}</span> },
        { header: 'TX REF', accessor: (r) => <code className="text-xs">{r.tx_hash}</code> },
        { header: 'STATUS', accessor: (r) => statusBadge(r.status) },
        { header: 'DATE', accessor: (r) => <span className="text-xs text-slate-400">{new Date(r.created_at).toLocaleString()}</span> },
      ],
    },
    transfer: {
      title: 'Transfer Fund History',
      endpoint: '/fund/transfer-history',
      dataKey: 'transfers',
      columns: [
        { header: 'FROM', accessor: (r) => <span>{r.from_user?.username || r.from_user_id}</span> },
        { header: 'TO', accessor: (r) => <span>{r.to_user?.username || r.to_user_id}</span> },
        { header: 'AMOUNT', accessor: (r) => <span className="font-bold text-indigo-300">₹{Number(r.amount).toLocaleString()}</span> },
        { header: 'REMARK', accessor: (r) => <span className="text-xs text-slate-300">{r.remark}</span> },
        { header: 'STATUS', accessor: (r) => statusBadge(r.status) },
        { header: 'DATE', accessor: (r) => <span className="text-xs text-slate-400">{new Date(r.created_at).toLocaleString()}</span> },
      ],
    },
    convert: {
      title: 'Fund Convert History',
      endpoint: '/fund/convert-history',
      dataKey: 'converts',
      columns: [
        { header: 'AMOUNT', accessor: (r) => <span className="font-bold text-emerald-400">₹{Number(r.amount).toLocaleString()}</span> },
        { header: 'REMARK', accessor: (r) => <span>{r.remark}</span> },
        { header: 'STATUS', accessor: (r) => statusBadge(r.status) },
        { header: 'DATE', accessor: (r) => <span className="text-xs text-slate-400">{new Date(r.created_at).toLocaleString()}</span> },
      ],
    },
    orders: {
      title: 'Order History (Investments)',
      endpoint: '/orders',
      dataKey: 'orders',
      columns: [
        { header: 'PACKAGE', accessor: (r) => <span className="font-semibold text-white">{r.package_name}</span> },
        { header: 'BENEFICIARY', accessor: (r) => <span>{r.beneficiary?.username} ({r.beneficiary?.uid})</span> },
        { header: 'AMOUNT', accessor: (r) => <span className="font-bold text-indigo-300">₹{Number(r.amount).toLocaleString()}</span> },
        { header: 'DAILY ROI', accessor: (r) => <span>{r.daily_roi_percent}%</span> },
        { header: 'STATUS', accessor: (r) => statusBadge(r.status) },
        { header: 'DATE', accessor: (r) => <span className="text-xs text-slate-400">{new Date(r.created_at).toLocaleString()}</span> },
      ],
    },
    withdrawals: {
      title: 'Withdrawal Report (Crypto Payouts)',
      endpoint: '/withdrawals',
      dataKey: 'withdrawals',
      columns: [
        { header: 'AMOUNT', accessor: (r) => <span className="font-bold">₹{Number(r.amount_inr).toLocaleString()}</span> },
        { header: 'FEE', accessor: (r) => <span className="text-rose-400">₹{Number(r.fee_inr).toFixed(2)}</span> },
        { header: 'USDT SENT', accessor: (r) => <span className="font-bold text-emerald-400">{Number(r.amount_usdt).toFixed(4)} USDT</span> },
        { header: 'WALLET', accessor: (r) => <code className="text-[11px]">{r.destination_address?.slice(0, 12)}...</code> },
        { header: 'TX HASH', accessor: (r) => <code className="text-[11px] text-slate-400">{r.tx_hash ? `${r.tx_hash.slice(0, 14)}...` : 'Pending'}</code> },
        { header: 'STATUS', accessor: (r) => statusBadge(r.status) },
        { header: 'DATE', accessor: (r) => <span className="text-xs text-slate-400">{new Date(r.created_at).toLocaleString()}</span> },
      ],
    },
  };

  const cfg = configMap[mode];

  useEffect(() => {
    setLoading(true);
    api.get(cfg.endpoint).then((res) => {
      setRows(res.data[cfg.dataKey] || []);
      setLoading(false);
    });
  }, [mode]);

  return (
    <Layout title={cfg.title}>
      <div className="glass-card rounded-2xl p-5">
        {loading ? (
          <div className="py-10 text-center text-sm text-slate-400">Loading records...</div>
        ) : (
          <DataTable data={rows} columns={cfg.columns} />
        )}
      </div>
    </Layout>
  );
};
