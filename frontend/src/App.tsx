import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Login } from './pages/Login';
import { AdminLogin } from './pages/AdminLogin';
import { Register } from './pages/Register';
import { Dashboard } from './pages/Dashboard';
import { AddFund } from './pages/AddFund';
import { FundRequest } from './pages/FundRequest';
import { TransferFund } from './pages/TransferFund';
import { ConvertFund } from './pages/ConvertFund';
import { Topup } from './pages/Topup';
import { Withdrawal } from './pages/Withdrawal';
import { HistoryPage } from './pages/HistoryPages';
import { NetworkPage } from './pages/NetworkPages';
import { UserGenealogy } from './pages/UserGenealogy';
import { GeneralIncomeReport, IncomeDetailsPage } from './pages/IncomePages';
import { RankAchievement } from './pages/RankAchievement';
import { SupportCenter } from './pages/SupportCenter';
import {
  AdminDeposits,
  AdminOverview,
  AdminSettings,
  AdminTickets,
  AdminUsers,
  AdminWithdrawals,
} from './pages/AdminPages';
import { AdminGenealogy } from './pages/AdminGenealogy';
import { DemoModals } from './components/DemoModals';

const ProtectedRoute: React.FC<{ children: React.ReactNode; adminOnly?: boolean }> = ({
  children,
  adminOnly = false,
}) => {
  const { user, loading } = useAuth();
  if (loading) {
    return <div className="min-h-screen bg-black flex items-center justify-center text-slate-400 text-sm">Loading...</div>;
  }
  if (!user) return <Navigate to={adminOnly ? '/admin/login' : '/login'} replace />;
  if (adminOnly && user.role !== 'admin') return <Navigate to="/dashboard/user" replace />;
  return <>{children}</>;
};

const HomeRedirect: React.FC = () => {
  const { user, loading } = useAuth();
  if (loading) {
    return <div className="min-h-screen bg-black flex items-center justify-center text-slate-400 text-sm">Loading...</div>;
  }
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard/user'} replace />;
};

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <DemoModals />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/register" element={<Register />} />

          <Route path="/dashboard/user" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/direct-users" element={<ProtectedRoute><NetworkPage mode="direct" /></ProtectedRoute>} />
          <Route path="/team-users" element={<ProtectedRoute><NetworkPage mode="team" /></ProtectedRoute>} />
          <Route path="/genealogy-tree" element={<ProtectedRoute><UserGenealogy /></ProtectedRoute>} />

          <Route path="/user/fund/add" element={<ProtectedRoute><AddFund /></ProtectedRoute>} />
          <Route path="/add-fund/history" element={<ProtectedRoute><HistoryPage mode="add-fund" /></ProtectedRoute>} />
          <Route path="/user/fundrequest/add" element={<ProtectedRoute><FundRequest /></ProtectedRoute>} />
          <Route path="/fund-request/history" element={<ProtectedRoute><HistoryPage mode="fund-request" /></ProtectedRoute>} />
          <Route path="/user/fund/transfer" element={<ProtectedRoute><TransferFund /></ProtectedRoute>} />
          <Route path="/fund-transfer/history" element={<ProtectedRoute><HistoryPage mode="transfer" /></ProtectedRoute>} />
          <Route path="/user/walletinternal/transfer" element={<ProtectedRoute><ConvertFund /></ProtectedRoute>} />
          <Route path="/user/fund-convert/history" element={<ProtectedRoute><HistoryPage mode="convert" /></ProtectedRoute>} />

          <Route path="/user/topup/index" element={<ProtectedRoute><Topup /></ProtectedRoute>} />
          <Route path="/user/order/history" element={<ProtectedRoute><HistoryPage mode="orders" /></ProtectedRoute>} />

          <Route path="/user/payout" element={<ProtectedRoute><Withdrawal /></ProtectedRoute>} />
          <Route path="/user/my-withdrawals" element={<ProtectedRoute><HistoryPage mode="withdrawals" /></ProtectedRoute>} />

          <Route path="/income/details/roi" element={<ProtectedRoute><IncomeDetailsPage type="roi" /></ProtectedRoute>} />
          <Route path="/income/details/direct" element={<ProtectedRoute><IncomeDetailsPage type="direct" /></ProtectedRoute>} />
          <Route path="/income/details/bonanza" element={<ProtectedRoute><IncomeDetailsPage type="bonanza" /></ProtectedRoute>} />
          <Route path="/user/income-report" element={<ProtectedRoute><GeneralIncomeReport /></ProtectedRoute>} />

          <Route path="/user/rank-achievement" element={<ProtectedRoute><RankAchievement /></ProtectedRoute>} />
          <Route path="/user/support" element={<ProtectedRoute><SupportCenter /></ProtectedRoute>} />

          {/* Admin Panel Routes */}
          <Route path="/admin" element={<ProtectedRoute adminOnly><AdminOverview /></ProtectedRoute>} />
          <Route path="/admin/users" element={<ProtectedRoute adminOnly><AdminUsers /></ProtectedRoute>} />
          <Route path="/admin/genealogy" element={<ProtectedRoute adminOnly><AdminGenealogy /></ProtectedRoute>} />
          <Route path="/admin/deposits" element={<ProtectedRoute adminOnly><AdminDeposits /></ProtectedRoute>} />
          <Route path="/admin/withdrawals" element={<ProtectedRoute adminOnly><AdminWithdrawals /></ProtectedRoute>} />
          <Route path="/admin/tickets" element={<ProtectedRoute adminOnly><AdminTickets /></ProtectedRoute>} />
          <Route path="/admin/settings" element={<ProtectedRoute adminOnly><AdminSettings /></ProtectedRoute>} />

          <Route path="*" element={<HomeRedirect />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
