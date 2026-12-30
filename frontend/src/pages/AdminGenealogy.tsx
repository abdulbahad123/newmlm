import React, { useCallback, useEffect, useState } from 'react';
import { GitBranch, Search, Users, Layers, TrendingUp, CheckCircle2, ChevronDown, ChevronRight } from 'lucide-react';
import api from '../lib/api';
import { Layout } from '../components/Layout';
import { ZoomableTreeCanvas } from '../components/ZoomableTreeCanvas';

export const AdminGenealogy: React.FC = () => {
  const [tree, setTree] = useState<any>(null);
  const [stats, setStats] = useState<any>({});
  const [usersList, setUsersList] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [collapsed, setCollapsed] = useState<Record<number, boolean>>({});

  const loadGenealogy = useCallback(async (params?: { user_id?: number; search?: string }) => {
    setLoading(true);
    try {
      const res = await api.get('/admin/genealogy', { params });
      setTree(res.data.tree);
      setStats(res.data.stats || {});
      setUsersList(res.data.users_list || []);
      setCollapsed({});
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadGenealogy();
  }, [loadGenealogy]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    loadGenealogy({ search: search.trim() });
  };

  const toggleNode = (id: number) => {
    setCollapsed((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const renderNode = (node: any): React.ReactNode => {
    const isRoot = node.level === 0;
    const hasChildren = node.children && node.children.length > 0;
    const isCollapsed = !!collapsed[node.id];

    const cardCls = isRoot
      ? 'border-blue-500 bg-blue-600/20 shadow-lg shadow-blue-600/20'
      : node.status === 'Active'
      ? 'border-emerald-500/45 bg-emerald-500/10'
      : 'border-white/15 bg-white/[0.04]';

    return (
      <div key={node.id} className="flex flex-col items-center">
        <div
          onClick={() => hasChildren && toggleNode(node.id)}
          className={`group relative min-w-[162px] rounded-2xl border px-3.5 py-2.5 text-center transition-all ${cardCls} ${
            hasChildren ? 'cursor-pointer hover:scale-[1.02]' : 'cursor-default'
          }`}
        >
          <div className="flex items-center justify-center gap-1.5">
            <span
              className={`h-2 w-2 rounded-full ${
                isRoot ? 'bg-blue-400' : node.status === 'Active' ? 'bg-emerald-400' : 'bg-slate-500'
              }`}
            />
            <span className="text-xs font-bold text-white">{node.username}</span>
            {hasChildren && (
              <span className="text-slate-400">
                {isCollapsed ? <ChevronRight className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
              </span>
            )}
          </div>
          <div className="mt-0.5 text-[10px] text-slate-400">
            {isRoot ? 'ROOT' : `L${node.level}`} • {node.uid}
          </div>
          <div className="mt-1 text-xs font-bold text-emerald-300">
            {Number(node.package_value || 0).toLocaleString()} USDT
          </div>
          <div className="mt-0.5 text-[10px] text-slate-400">{node.direct_count ?? 0} direct</div>
        </div>

        {hasChildren && !isCollapsed && (
          <>
            <div className="h-5 w-px bg-white/20" />
            <div className="relative flex items-start justify-center gap-4 pt-4">
              {node.children.length > 1 && (
                <div className="absolute top-0 left-8 right-8 h-px bg-white/20" />
              )}
              {node.children.map((child: any) => (
                <div key={child.id} className="relative flex flex-col items-center">
                  <div className="absolute -top-4 h-4 w-px bg-white/20" />
                  {renderNode(child)}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    );
  };

  return (
    <Layout title="Admin Genealogy Tree">
      <div className="space-y-5">
        {/* Search & User Selector */}
        <div className="glass-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
          <form onSubmit={handleSearch} className="flex flex-1 min-w-[240px] max-w-md items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search UID, username, or email (e.g. user1234567)"
                className="w-full rounded-xl border border-white/10 bg-white/5 pl-9 pr-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-blue-600 hover:bg-blue-500 px-4 py-2 text-xs font-bold text-white transition"
            >
              View Tree
            </button>
          </form>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400">Quick Select:</span>
            <select
              value={tree?.id || ''}
              onChange={(e) => loadGenealogy({ user_id: Number(e.target.value) })}
              className="rounded-xl border border-white/10 bg-[#121624] px-3 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
            >
              {usersList.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.username} ({u.uid})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="glass-card rounded-2xl p-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Total Downlines</span>
              <Users className="w-4 h-4 text-blue-400" />
            </div>
            <div className="mt-1 text-2xl font-extrabold text-white">{stats.total_downlines ?? 0}</div>
          </div>
          <div className="glass-card rounded-2xl p-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Active Members</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="mt-1 text-2xl font-extrabold text-emerald-400">{stats.active_count ?? 0}</div>
          </div>
          <div className="glass-card rounded-2xl p-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Tree Depth / Directs</span>
              <Layers className="w-4 h-4 text-amber-400" />
            </div>
            <div className="mt-1 text-2xl font-extrabold text-white">
              L{stats.levels_deep ?? 0} <span className="text-sm text-slate-400">({stats.direct_count ?? 0} direct)</span>
            </div>
          </div>
          <div className="glass-card rounded-2xl p-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Subtree Business</span>
              <TrendingUp className="w-4 h-4 text-cyan-400" />
            </div>
            <div className="mt-1 text-2xl font-extrabold text-cyan-300">
              {Number(stats.total_business || 0).toLocaleString()} USDT
            </div>
          </div>
        </div>

        {/* Full Zoomable Genealogy Tree */}
        <ZoomableTreeCanvas
          title={tree ? `Genealogy Tree — ${tree.username} (${tree.uid})` : 'Genealogy Tree'}
          subtitle="Click any node to collapse/expand • Drag to pan • Use Fit / Zoom / Full View"
          minHeight={560}
          defaultFit
          headerRight={
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1 text-slate-300">
                <GitBranch className="w-3.5 h-3.5 text-blue-400" /> Root
              </span>
              <span className="flex items-center gap-1 text-slate-300">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" /> Active
              </span>
              <span className="flex items-center gap-1 text-slate-300">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-500" /> Inactive
              </span>
            </div>
          }
        >
          {loading ? (
            <div className="py-16 text-center text-sm text-slate-400">Loading genealogy tree...</div>
          ) : tree ? (
            <div className="flex justify-center py-2">{renderNode(tree)}</div>
          ) : (
            <div className="py-16 text-center text-sm text-slate-400">No genealogy data found.</div>
          )}
        </ZoomableTreeCanvas>
      </div>
    </Layout>
  );
};
