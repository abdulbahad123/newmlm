import React, { useEffect, useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronRight, GitBranch, Layers, TrendingUp, Users } from 'lucide-react';
import api from '../lib/api';
import { Layout } from '../components/Layout';
import { ZoomableTreeCanvas } from '../components/ZoomableTreeCanvas';

export const UserGenealogy: React.FC = () => {
  const [tree, setTree] = useState<any>(null);
  const [stats, setStats] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [collapsed, setCollapsed] = useState<Record<number, boolean>>({});

  useEffect(() => {
    setLoading(true);
    api
      .get('/network/genealogy')
      .then((res) => {
        setTree(res.data.tree);
        setStats(res.data.stats || {});
      })
      .finally(() => setLoading(false));
  }, []);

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
          className={`min-w-[162px] rounded-2xl border px-3.5 py-2.5 text-center transition-all ${cardCls} ${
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
            {isRoot ? 'YOU' : `L${node.level}`} • {node.uid}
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
    <Layout title="Genealogy Tree">
      <div className="space-y-5">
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
              <span>Team Business</span>
              <TrendingUp className="w-4 h-4 text-cyan-400" />
            </div>
            <div className="mt-1 text-2xl font-extrabold text-cyan-300">
              {Number(stats.total_business || 0).toLocaleString()} USDT
            </div>
          </div>
        </div>

        <ZoomableTreeCanvas
          title={tree ? `My Genealogy Tree — ${tree.username} (${tree.uid})` : 'My Genealogy Tree'}
          subtitle="Click any node to collapse/expand • Drag to pan • Use Fit / Zoom / Full View"
          minHeight={560}
          defaultFit
          headerRight={
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1 text-slate-300">
                <GitBranch className="w-3.5 h-3.5 text-blue-400" /> You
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
