import React, { useEffect, useState } from 'react';
import { MessageSquare, Send, X } from 'lucide-react';
import api from '../lib/api';
import { Layout } from '../components/Layout';
import { DataTable } from '../components/DataTable';
import { useAuth } from '../context/AuthContext';

export const SupportCenter: React.FC = () => {
  const { user } = useAuth();
  const [data, setData] = useState<any>(null);
  const [form, setForm] = useState({
    name: `${user?.first_name || ''} ${user?.last_name || ''}`.trim(),
    email: user?.email || '',
    subject: '',
    description: '',
  });
  const [activeTicket, setActiveTicket] = useState<any>(null);
  const [replyText, setReplyText] = useState('');
  const [msg, setMsg] = useState<string | null>(null);

  const load = async () => {
    const res = await api.get('/support/tickets');
    setData(res.data);
    if (activeTicket) {
      const updated = res.data.tickets.find((t: any) => t.id === activeTicket.id);
      if (updated) setActiveTicket(updated);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await api.post('/support/tickets', form);
    setMsg(res.data.message);
    setForm({ ...form, subject: '', description: '' });
    await load();
  };

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicket || !replyText.trim()) return;
    await api.post(`/support/tickets/${activeTicket.id}/reply`, { message: replyText });
    setReplyText('');
    await load();
  };

  return (
    <Layout title="Support Center">
      <div className="space-y-5">
        {data && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {Object.entries(data.counts).map(([k, v]) => (
              <div key={k} className="glass-card rounded-2xl p-4">
                <div className="text-xs text-slate-400">{k}</div>
                <div className="text-2xl font-extrabold text-white mt-1">{String(v)}</div>
              </div>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <form onSubmit={handleCreate} className="lg:col-span-5 glass-card rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-bold text-white">Create Support Ticket</h2>
            {msg && <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs">{msg}</div>}
            <input
              type="text"
              required
              placeholder="Your Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white"
            />
            <input
              type="email"
              required
              placeholder="Email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white"
            />
            <input
              type="text"
              placeholder="Subject"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white"
            />
            <textarea
              required
              rows={4}
              placeholder="Describe your issue..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white"
            />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm">
              SUBMIT TICKET
            </button>
          </form>

          <div className="lg:col-span-7 glass-card rounded-2xl p-5">
            <h3 className="text-sm font-bold text-white mb-4">Your Support Tickets</h3>
            <DataTable
              data={data?.tickets || []}
              columns={[
                { header: 'TICKET #', accessor: (r: any) => <span className="font-mono text-xs text-indigo-300">{r.ticket_number}</span> },
                { header: 'SUBJECT', accessor: (r: any) => <span>{r.subject}</span> },
                { header: 'STATUS', accessor: (r: any) => <span className="text-xs font-semibold">{r.status}</span> },
                {
                  header: 'ACTION',
                  accessor: (r: any) => (
                    <button
                      onClick={() => setActiveTicket(r)}
                      className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-600/20 text-indigo-300 text-xs font-semibold"
                    >
                      <MessageSquare className="w-3.5 h-3.5" /> View
                    </button>
                  ),
                },
              ]}
            />
          </div>
        </div>
      </div>

      {activeTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="glass-card rounded-2xl p-6 max-w-lg w-full space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white">{activeTicket.ticket_number} • {activeTicket.subject}</h3>
                <p className="text-xs text-slate-400">Status: {activeTicket.status}</p>
              </div>
              <button onClick={() => setActiveTicket(null)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-72 overflow-y-auto space-y-2.5 p-3 rounded-xl bg-black/40 border border-white/10">
              {activeTicket.messages?.map((m: any) => (
                <div
                  key={m.id}
                  className={`p-3 rounded-xl text-xs ${
                    m.sender_role === 'admin'
                      ? 'bg-indigo-600/20 border border-indigo-500/30 ml-6'
                      : 'bg-white/5 border border-white/10 mr-6'
                  }`}
                >
                  <div className="text-[10px] font-bold uppercase text-slate-400 mb-1">
                    {m.sender_role === 'admin' ? 'Support Admin' : 'You'}
                  </div>
                  <div className="text-slate-200">{m.message}</div>
                </div>
              ))}
            </div>

            {activeTicket.status !== 'Closed' && (
              <form onSubmit={handleReply} className="flex gap-2">
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Write a reply..."
                  className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white"
                />
                <button type="submit" className="px-3.5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold flex items-center gap-1">
                  <Send className="w-3.5 h-3.5" /> Send
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </Layout>
  );
};
