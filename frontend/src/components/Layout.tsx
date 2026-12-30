import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowDownToLine,
  Award,
  BarChart3,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Coins,
  Home,
  LifeBuoy,
  LogOut,
  Menu,
  Search,
  Shield,
  TrendingUp,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { CryptoWalletDrawer } from './CryptoWalletDrawer';

interface SubItem {
  label: string;
  to: string;
}

interface AccordionGroup {
  id: string;
  section: string;
  title: string;
  icon: React.ReactNode;
  items: SubItem[];
}

export const Layout: React.FC<{
  title: string;
  announcement?: string;
  children: React.ReactNode;
}> = ({ title, announcement, children }) => {
  const { user, logout, refreshUser } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuSearch, setMenuSearch] = useState('');
  const [walletDrawerOpen, setWalletDrawerOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});
  const [nowTime, setNowTime] = useState(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  );

  useEffect(() => {
    const t = setInterval(() => {
      setNowTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    }, 15000);
    return () => clearInterval(t);
  }, []);

  const groups: AccordionGroup[] = useMemo(() => {
    if (user?.role === 'admin') {
      return [
        {
          id: 'admin',
          section: 'ADMIN',
          title: 'Admin Panel',
          icon: <Shield className="w-[18px] h-[18px] text-amber-400" />,
          items: [
            { label: 'Admin Overview', to: '/admin' },
            { label: 'Manage Users', to: '/admin/users' },
            { label: 'Genealogy Tree', to: '/admin/genealogy' },
            { label: 'Deposit Requests', to: '/admin/deposits' },
            { label: 'Crypto Withdrawals', to: '/admin/withdrawals' },
            { label: 'Support Tickets', to: '/admin/tickets' },
            { label: 'System Settings', to: '/admin/settings' },
          ],
        },
      ];
    }

    return [
      {
        id: 'network',
        section: 'NETWORK',
        title: 'My Network',
        icon: <Users className="w-[18px] h-[18px]" />,
        items: [
          { label: 'Direct Members', to: '/direct-users' },
          { label: 'Downline Network', to: '/team-users' },
          { label: 'Genealogy Tree', to: '/genealogy-tree' },
        ],
      },
      {
        id: 'deposit',
        section: 'FINANCIALS',
        title: 'Deposit Area',
        icon: <Coins className="w-[18px] h-[18px]" />,
        items: [
          { label: 'Add Fund', to: '/user/fund/add' },
          { label: 'Add Fund History', to: '/add-fund/history' },
          { label: 'Fund Request', to: '/user/fundrequest/add' },
          { label: 'Fund Request History', to: '/fund-request/history' },
          { label: 'Transfer Fund', to: '/user/fund/transfer' },
          { label: 'Transfer Fund History', to: '/fund-transfer/history' },
          { label: 'Fund Convert', to: '/user/walletinternal/transfer' },
          { label: 'Fund Convert History', to: '/user/fund-convert/history' },
        ],
      },
      {
        id: 'invest',
        section: 'FINANCIALS',
        title: 'Invest',
        icon: <TrendingUp className="w-[18px] h-[18px]" />,
        items: [
          { label: 'Topup', to: '/user/topup/index' },
          { label: 'Order History', to: '/user/order/history' },
        ],
      },
      {
        id: 'withdrawal',
        section: 'FINANCIALS',
        title: 'Withdrawal',
        icon: <ArrowDownToLine className="w-[18px] h-[18px]" />,
        items: [
          { label: 'Withdrawal', to: '/user/payout' },
          { label: 'Withdrawal Report', to: '/user/my-withdrawals' },
        ],
      },
      {
        id: 'reports',
        section: 'REPORTS',
        title: 'Income Reports',
        icon: <BarChart3 className="w-[18px] h-[18px]" />,
        items: [
          { label: 'Stake Holder Reward', to: '/income/details/roi' },
          { label: 'Direct Income', to: '/income/details/direct' },
          { label: 'Tour Reward', to: '/income/details/bonanza' },
          { label: 'General Report', to: '/user/income-report' },
        ],
      },
    ];
  }, [user?.role]);

  useEffect(() => {
    const active = groups.find((g) => g.items.some((i) => i.to === location.pathname));
    if (active) {
      setOpenGroups((prev) => ({ ...prev, [active.id]: true }));
    }
  }, [location.pathname, groups]);

  const filteredGroups = useMemo(() => {
    const q = menuSearch.trim().toLowerCase();
    if (!q) return groups;
    return groups
      .map((g) => ({
        ...g,
        items: g.items.filter(
          (i) => i.label.toLowerCase().includes(q) || g.title.toLowerCase().includes(q)
        ),
      }))
      .filter((g) => g.items.length > 0);
  }, [groups, menuSearch]);

  const toggleGroup = (id: string) => {
    setOpenGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleLogout = async () => {
    const isAdmin = user?.role === 'admin';
    await logout();
    navigate(isAdmin ? '/admin/login' : '/login');
  };

  let lastSection = '';

  const homeRoute = user?.role === 'admin' ? '/admin' : '/dashboard/user';

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-[#0a0d14]/55 backdrop-blur-2xl">
      <div className="flex items-center justify-between px-5 py-5 border-b border-white/10">
        <Link to={homeRoute} className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-white flex items-center justify-center shrink-0 font-black text-xs text-white">
            N
          </div>
          {sidebarOpen && (
            <span className="text-lg font-extrabold italic tracking-tight text-white">
              nooryak
            </span>
          )}
        </Link>
        <button
          onClick={() => setSidebarOpen((s) => !s)}
          className="hidden lg:flex w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 items-center justify-center text-slate-300"
        >
          {sidebarOpen ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </button>
        <button onClick={() => setMobileOpen(false)} className="lg:hidden p-1 text-slate-400">
          <X className="w-5 h-5" />
        </button>
      </div>

      {sidebarOpen && (
        <div className="px-4 pt-4 pb-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={menuSearch}
              onChange={(e) => setMenuSearch(e.target.value)}
              placeholder="Search menu..."
              className="w-full bg-white/[0.04] border border-white/15 rounded-xl pl-10 pr-3.5 py-2.5 text-[15px] text-white placeholder-slate-400 focus:outline-none focus:border-blue-500/70"
            />
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto px-3.5 pb-5 space-y-1.5">
        <Link
          to={homeRoute}
          onClick={() => setMobileOpen(false)}
          className={`flex items-center justify-between px-4 py-3 rounded-xl text-[15px] font-medium transition-all ${
            location.pathname === homeRoute
              ? 'bg-white/[0.06] text-white border border-white/30 shadow-inner'
              : 'text-slate-200 hover:bg-white/[0.05]'
          }`}
        >
          <span className="flex items-center gap-3.5">
            <Home className="w-[18px] h-[18px] text-white" />
            {sidebarOpen && <span>{user?.role === 'admin' ? 'Admin Dashboard' : 'Dashboard'}</span>}
          </span>
          {sidebarOpen && (
            <span className="px-2.5 py-0.5 text-[11px] font-semibold rounded-full border border-blue-500/50 text-blue-400 bg-blue-500/10">
              NEW
            </span>
          )}
        </Link>

        {filteredGroups.map((group) => {
          const showSection = sidebarOpen && group.section !== lastSection;
          lastSection = group.section;
          const isOpen = !!openGroups[group.id] || menuSearch.trim().length > 0;
          const hasActive = group.items.some((i) => i.to === location.pathname);

          return (
            <div key={group.id} className="pt-1">
              {showSection && (
                <div className="px-2 pt-4 pb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  <span className="text-blue-500 mr-1">|</span> {group.section}
                </div>
              )}

              <button
                type="button"
                onClick={() => toggleGroup(group.id)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-[15px] font-medium transition-colors ${
                  hasActive ? 'text-white bg-white/[0.06] border border-white/15' : 'text-slate-200 hover:bg-white/[0.05]'
                }`}
              >
                <span className="flex items-center gap-3.5">
                  <span className="text-slate-300">{group.icon}</span>
                  {sidebarOpen && <span>{group.title}</span>}
                </span>
                {sidebarOpen && (
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                )}
              </button>

              {sidebarOpen && isOpen && (
                <div className="mt-1 ml-2 pl-2 space-y-0.5">
                  {group.items.map((item) => {
                    const active = location.pathname === item.to;
                    return (
                      <Link
                        key={item.to}
                        to={item.to}
                        onClick={() => setMobileOpen(false)}
                        className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm transition-all ${
                          active
                            ? 'bg-white/[0.08] text-white font-semibold border border-white/15'
                            : 'text-slate-300 hover:text-white hover:bg-white/[0.04]'
                        }`}
                      >
                        <span
                          className={`w-2 h-2 rounded-full border ${
                            active ? 'border-blue-400 bg-blue-400' : 'border-slate-500'
                          }`}
                        />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}

        {user?.role !== 'admin' && (
          <>
            {sidebarOpen && (
              <div className="px-2 pt-4 pb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                <span className="text-blue-500 mr-1">|</span> SUPPORT
              </div>
            )}

            <Link
              to="/user/rank-achievement"
              onClick={() => setMobileOpen(false)}
              className={`flex items-center justify-between px-4 py-3 rounded-xl text-[15px] font-medium transition-all ${
                location.pathname === '/user/rank-achievement'
                  ? 'bg-white/[0.06] text-white border border-white/25'
                  : 'text-slate-200 hover:bg-white/[0.05]'
              }`}
            >
              <span className="flex items-center gap-3.5">
                <Award className="w-[18px] h-[18px] text-slate-300" />
                {sidebarOpen && <span>Rank Rewards</span>}
              </span>
              {sidebarOpen && (
                <span className="px-2.5 py-0.5 text-[11px] font-semibold rounded-full border border-amber-500/40 bg-amber-500/10 text-amber-400">
                  HOT
                </span>
              )}
            </Link>

            <Link
              to="/user/support"
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3.5 px-4 py-3 rounded-xl text-[15px] font-medium transition-all ${
                location.pathname === '/user/support'
                  ? 'bg-white/[0.06] text-white border border-white/25'
                  : 'text-slate-200 hover:bg-white/[0.05]'
              }`}
            >
              <LifeBuoy className="w-[18px] h-[18px] text-slate-300" />
              {sidebarOpen && <span>Support Center</span>}
            </Link>
          </>
        )}

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-[15px] font-medium text-rose-400 hover:bg-rose-500/10 transition-colors mt-2"
        >
          <LogOut className="w-[18px] h-[18px]" />
          {sidebarOpen && <span>Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="h-screen overflow-hidden bg-mesh-dark text-white flex">
      <aside
        className={`hidden lg:flex flex-col h-screen shrink-0 border-r border-white/20 transition-all duration-200 ${
          sidebarOpen ? 'w-[300px]' : 'w-20'
        }`}
      >
        <SidebarContent />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div className="w-[300px] border-r border-white/15 h-full">
            <SidebarContent />
          </div>
          <div className="flex-1 bg-black/75" onClick={() => setMobileOpen(false)} />
        </div>
      )}

      <div className="flex-1 min-w-0 h-screen overflow-y-auto flex flex-col">
        {/* Centered Floating Topbar Pill */}
        <header className="sticky top-0 z-30 px-4 sm:px-8 pt-4 pb-2 flex items-center justify-between lg:justify-center relative">
          <button
            onClick={() => setMobileOpen(true)}
            className="lg:hidden p-2.5 rounded-xl bg-white/5 border border-white/10 text-slate-300"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="glass-pill rounded-full px-5 py-2 flex items-center gap-6 sm:gap-10">
            <span className="text-sm font-semibold text-white">{title}</span>

            <div className="flex items-center gap-3.5">
              {user?.role !== 'admin' && (
                <button
                  onClick={() => setWalletDrawerOpen(true)}
                  className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/35 text-amber-300 text-xs font-semibold transition-colors"
                  title="Open Crypto Wallet Sandbox"
                >
                  <Wallet className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Test Wallet</span>
                </button>
              )}

              <span className="hidden sm:flex items-center gap-1.5 text-sm text-slate-200">
                <Clock className="w-4 h-4 text-slate-400" />
                {nowTime}
              </span>

              <div className="relative">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-blue-600 flex items-center justify-center text-xs font-bold uppercase border border-white/25">
                  {user?.first_name?.[0] || 'U'}
                </div>
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-black absolute -bottom-0.5 -right-0.5" />
              </div>
            </div>
          </div>

          <div className="lg:hidden w-9" />
        </header>

        {announcement && (
          <div className="px-4 sm:px-8 mb-2">
            <div className="rounded-2xl bg-black/50 backdrop-blur-md border border-white/10 px-4 py-2 overflow-hidden">
              <div className="animate-marquee text-xs sm:text-sm text-slate-200 font-medium">{announcement}</div>
            </div>
          </div>
        )}

        <main className="flex-1 px-4 sm:px-8 py-4 max-w-[1600px] w-full mx-auto">{children}</main>
      </div>

      <CryptoWalletDrawer
        open={walletDrawerOpen}
        onClose={() => setWalletDrawerOpen(false)}
        onWalletUpdated={refreshUser}
      />
    </div>
  );
};
