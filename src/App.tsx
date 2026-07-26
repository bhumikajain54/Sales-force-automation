import { useEffect, lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Outlet, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useSalesStore } from './store/store';

// Layouts
import MasterLayout from './layouts/MasterLayout';
import ExecutiveLayout from './layouts/ExecutiveLayout.tsx';

// Sleek Loading Spinner with Dark Mode and Container/Full Page modes
const LoadingSpinner = ({ fullPage = false }: { fullPage?: boolean }) => (
  <div className={`flex flex-col items-center justify-center transition-colors duration-200 ${
    fullPage 
      ? 'min-h-screen bg-slate-50 dark:bg-zinc-950' 
      : 'h-[60vh] w-full rounded-2xl border border-slate-100 dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/50 backdrop-blur-sm'
  }`}>
    <div className="relative flex items-center justify-center">
      <div className="w-12 h-12 rounded-full border-4 border-indigo-500/20 border-t-indigo-600 animate-spin" />
      <div className="absolute w-4 h-4 rounded-full bg-indigo-50/10 animate-ping" />
    </div>
    <span className="text-[11px] font-bold text-slate-400 dark:text-zinc-500 tracking-wider uppercase mt-4 animate-pulse">
      Loading content...
    </span>
  </div>
);

// Admin Pages (Lazy Loaded)
const Dashboard = lazy(() => import('./pages/Dashboard.tsx'));
const LiveGPS = lazy(() => import('./pages/LiveGPS.tsx'));
const Employees = lazy(() => import('./pages/Employees.tsx'));
const Counters = lazy(() => import('./pages/Counters.tsx'));
const Orders = lazy(() => import('./pages/Orders.tsx'));
const Customers = lazy(() => import('./pages/Customers.tsx'));
const Attendance = lazy(() => import('./pages/Attendance.tsx'));
const RoutesBuilder = lazy(() => import('./pages/Routes.tsx'));
const Reports = lazy(() => import('./pages/Reports.tsx'));
const Analytics = lazy(() => import('./pages/Analytics.tsx'));
const Salary = lazy(() => import('./pages/Salary.tsx'));
const Notifications = lazy(() => import('./pages/Notifications.tsx'));
const Settings = lazy(() => import('./pages/Settings.tsx'));

// Executive Pages (Lazy Loaded)
const ExecutiveLogin = lazy(() => import('./pages/executive/Login.tsx'));
const ExecutiveRegister = lazy(() => import('./pages/executive/Register.tsx'));
const ExecutiveDashboard = lazy(() => import('./pages/executive/Dashboard.tsx'));
const ExecutiveRoute = lazy(() => import('./pages/executive/Route.tsx'));
const ExecutiveCounterDetail = lazy(() => import('./pages/executive/CounterDetail.tsx'));
const ExecutiveCheckIn = lazy(() => import('./pages/executive/CheckIn.tsx'));
const ExecutiveOrderForm = lazy(() => import('./pages/executive/OrderForm.tsx'));
const ExecutiveNoOrder = lazy(() => import('./pages/executive/NoOrder.tsx'));
const ExecutiveAttendance = lazy(() => import('./pages/executive/Attendance.tsx'));
const ExecutivePerformance = lazy(() => import('./pages/executive/Performance.tsx'));
const ExecutiveProfile = lazy(() => import('./pages/executive/Profile.tsx'));
const ExecutiveNotifications = lazy(() => import('./pages/executive/Notifications.tsx'));

// Layout Wrappers
const AdminLayoutWrapper = () => {
  const isAdminLoggedIn = useSalesStore(state => state.isAdminLoggedIn);
  return isAdminLoggedIn ? (
    <MasterLayout>
      <Suspense fallback={<LoadingSpinner />}>
        <Outlet />
      </Suspense>
    </MasterLayout>
  ) : (
    <Navigate to="/login?admin=true" replace />
  );
};

const ExecutiveLayoutWrapper = () => (
  <ExecutiveLayout>
    <Suspense fallback={<LoadingSpinner />}>
      <Outlet />
    </Suspense>
  </ExecutiveLayout>
);

export default function App() {
  const initializeDatabase = useSalesStore(state => state.initializeDatabase);

  // Initialize the mock database on mount
  useEffect(() => {
    initializeDatabase();
  }, [initializeDatabase]);

  return (
    <BrowserRouter>
      {/* Dynamic Toast Alerts Container */}
      <Toaster 
        position="top-right" 
        toastOptions={{
          className: 'bg-white dark:bg-zinc-900 text-slate-800 dark:text-zinc-100 border border-slate-100 dark:border-zinc-800 rounded-xl shadow-xl font-medium text-sm',
          duration: 3000,
        }} 
      />

      <Suspense fallback={<LoadingSpinner fullPage />}>
        <Routes>
          {/* Admin Portal Layout Wrapper */}
          <Route element={<AdminLayoutWrapper />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/gps" element={<LiveGPS />} />
            <Route path="/employees" element={<Employees />} />
            <Route path="/counters" element={<Counters />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/customers" element={<Customers />} />
            <Route path="/attendance" element={<Attendance />} />
            <Route path="/routes" element={<RoutesBuilder />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/salary" element={<Salary />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/settings" element={<Settings />} />
          </Route>

          {/* Executive Portal Layout Wrapper */}
          <Route path="/login" element={<ExecutiveLogin />} />
          <Route path="/register" element={<ExecutiveRegister />} />
          <Route element={<ExecutiveLayoutWrapper />}>
            <Route path="/executive" element={<ExecutiveDashboard />} />
            <Route path="/executive/route" element={<ExecutiveRoute />} />
            <Route path="/executive/counters/:id" element={<ExecutiveCounterDetail />} />
            <Route path="/executive/checkin/:id" element={<ExecutiveCheckIn />} />
            <Route path="/executive/order/:id" element={<ExecutiveOrderForm />} />
            <Route path="/executive/no-order/:id" element={<ExecutiveNoOrder />} />
            <Route path="/executive/attendance" element={<ExecutiveAttendance />} />
            <Route path="/executive/performance" element={<ExecutivePerformance />} />
            <Route path="/executive/profile" element={<ExecutiveProfile />} />
            <Route path="/executive/notifications" element={<ExecutiveNotifications />} />
          </Route>

          {/* Global Page Fallback */}
          <Route path="*" element={
            <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-6">
              <span className="text-4xl mb-4">🚧</span>
              <h2 className="text-xl font-bold text-slate-700 dark:text-zinc-300">Page under construction</h2>
              <p className="text-sm text-slate-500 dark:text-zinc-500 mt-1">This module is currently being finalized.</p>
            </div>
          } />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
