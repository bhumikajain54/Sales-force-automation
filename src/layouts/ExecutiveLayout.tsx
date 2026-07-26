import React, { useEffect } from 'react';
import { NavLink, useLocation, useNavigate, Link } from 'react-router-dom';
import { 
  LayoutDashboard, Map, Calendar, Award, User, 
  Wifi, WifiOff, Bell, Sun, Moon, Compass, Battery
} from 'lucide-react';
import { useThemeStore } from '../store/themeStore';
import { useNotificationStore } from '../store/notificationStore';
import { useSalesStore } from '../store/store';

interface NavItem {
  name: string;
  path: string;
  icon: React.ComponentType<any>;
}

const NAV_ITEMS: NavItem[] = [
  { name: 'Home', path: '/executive', icon: LayoutDashboard },
  { name: 'My Route', path: '/executive/route', icon: Map },
  { name: 'Attendance', path: '/executive/attendance', icon: Calendar },
  { name: 'Performance', path: '/executive/performance', icon: Award },
  { name: 'Profile', path: '/executive/profile', icon: User },
];

export default function ExecutiveLayout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useThemeStore();
  const getUnreadCount = useNotificationStore(state => state.getUnreadCount);
  
  const { 
    executiveRepId, 
    employees, 
    activeCheckInCounterId, 
    offlineMode, 
    toggleOfflineMode,
    isDayStarted
  } = useSalesStore();

  // Auth Guard
  useEffect(() => {
    if (!executiveRepId) {
      navigate('/login');
    }
  }, [executiveRepId, navigate]);

  const activeRep = employees.find(e => e.id === executiveRepId);

  // Determine current page title
  const getPageTitle = () => {
    const currentPath = location.pathname;
    if (currentPath === '/executive') return 'Executive Dashboard';
    if (currentPath === '/executive/route') return 'Assigned Routes';
    if (currentPath.startsWith('/executive/counters/')) return 'Outlet Profile';
    if (currentPath.startsWith('/executive/checkin/')) return 'Check-In Verification';
    if (currentPath.startsWith('/executive/order/')) return 'New Order Check-Out';
    if (currentPath.startsWith('/executive/no-order/')) return 'No-Order Disruption Log';
    if (currentPath === '/executive/attendance') return 'My Attendance';
    if (currentPath === '/executive/performance') return 'Performance Badges';
    if (currentPath === '/executive/profile') return 'My Profile';
    if (currentPath === '/executive/notifications') return 'Notification Center';
    return 'Executive Portal';
  };

  if (!executiveRepId) return null;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-zinc-950 transition-colors duration-200">
      {/* Sticky Header */}
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md border-b border-slate-100 dark:border-zinc-800/80 px-4 py-3 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-2.5">
          <Link to="/executive" className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
            <Compass className="w-4.5 h-4.5 animate-spin-slow" />
          </Link>
          <div>
            <h1 className="text-sm font-bold text-slate-800 dark:text-zinc-100 tracking-tight leading-none">BHARAT FIELD</h1>
            <span className="text-[10px] font-semibold text-slate-400 dark:text-zinc-500 tracking-wider uppercase">{getPageTitle()}</span>
          </div>
        </div>

        {/* Diagnostic signals & action buttons */}
        <div className="flex items-center gap-3">
          {/* Offline/Online toggle */}
          <button 
            onClick={toggleOfflineMode}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold shadow-sm transition-all border ${
              offlineMode 
                ? 'bg-rose-50 border-rose-200 text-rose-600 dark:bg-rose-950/20 dark:border-rose-900/40 dark:text-rose-400' 
                : 'bg-emerald-50 border-emerald-200 text-emerald-600 dark:bg-emerald-950/20 dark:border-emerald-900/40 dark:text-emerald-400'
            }`}
            title="Click to simulate network toggles"
          >
            {offlineMode ? (
              <>
                <WifiOff className="w-3 h-3" />
                <span>OFFLINE</span>
              </>
            ) : (
              <>
                <Wifi className="w-3 h-3 animate-pulse" />
                <span>ONLINE</span>
              </>
            )}
          </button>

          {/* Battery Status */}
          <div className="hidden sm:flex items-center gap-1.5 px-2 py-1 bg-slate-50 dark:bg-zinc-800/50 rounded-lg border border-slate-100 dark:border-zinc-800 text-[10px] font-semibold text-slate-500 dark:text-zinc-400">
            <Battery className="w-3.5 h-3.5 text-slate-400 dark:text-zinc-500" />
            <span>{activeRep?.battery || 82}%</span>
          </div>

          {/* Notification Inbox */}
          <Link to="/executive/notifications" className="relative p-1.5 rounded-lg text-slate-500 hover:bg-slate-50 dark:text-zinc-400 dark:hover:bg-zinc-800/80 transition-colors">
            <Bell className="w-5 h-5" />
            {getUnreadCount() > 0 && (
              <span className="absolute top-0.5 right-0.5 w-4 h-4 bg-rose-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center border border-white dark:border-zinc-900 shadow-sm animate-bounce">
                {getUnreadCount()}
              </span>
            )}
          </Link>

          {/* Theme toggler */}
          <button 
            onClick={toggleTheme}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-50 dark:text-zinc-400 dark:hover:bg-zinc-800/80 transition-colors"
          >
            {theme === 'dark' ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Main Layout Body */}
      <div className="flex-1 flex flex-col md:flex-row">
        {/* Desktop Left Sidebar Navigation */}
        <aside className="hidden md:flex flex-col w-64 bg-white dark:bg-zinc-900 border-r border-slate-100 dark:border-zinc-800/80 p-4">
          <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-zinc-800/40 rounded-xl mb-6">
            <img 
              src={activeRep?.photo || "https://images.unsplash.com/photo-1566492031773-4f4e44671857?w=150&auto=format&fit=crop&q=80"}
              alt="Rep Profile"
              className="w-10 h-10 rounded-full object-cover border border-slate-200 dark:border-zinc-700"
            />
            <div className="overflow-hidden">
              <h4 className="text-xs font-bold text-slate-800 dark:text-zinc-100 truncate">{activeRep?.name}</h4>
              <span className="text-[9px] text-slate-400 dark:text-zinc-500 truncate block font-medium">ID: {activeRep?.id}</span>
            </div>
          </div>

          <nav className="flex-1 space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/executive'}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all group ${
                      isActive 
                        ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/30 dark:text-indigo-400 border-l-4 border-indigo-600' 
                        : 'text-slate-500 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-zinc-200 hover:bg-slate-50 dark:hover:bg-zinc-850/50'
                    }`
                  }
                >
                  <Icon className="w-5 h-5 shrink-0" />
                  <span>{item.name}</span>
                </NavLink>
              );
            })}
          </nav>
        </aside>

        {/* Scrollable Workspace Panel */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 pb-24 md:pb-6">
          {children}
        </main>
      </div>

      {/* Floating active visit manager button */}
      {isDayStarted && activeCheckInCounterId && location.pathname !== `/executive/checkin/${activeCheckInCounterId}` && (
        <div className="fixed bottom-18 md:bottom-6 right-4 z-40">
          <Link
            to={`/executive/order/${activeCheckInCounterId}`}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-3 px-4 rounded-full shadow-lg hover:shadow-emerald-600/30 transition-all border border-emerald-500 animate-pulse-slow"
          >
            <span>Active Check-In: Finish Visit</span>
          </Link>
        </div>
      )}

      {/* Mobile Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md border-t border-slate-100 dark:border-zinc-800/80 px-2 py-1 flex items-center justify-around shadow-lg">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition-all ${
                isActive 
                  ? 'text-indigo-600 dark:text-indigo-400' 
                  : 'text-slate-400 dark:text-zinc-500 hover:text-slate-700 dark:hover:text-zinc-300'
              }`}
            >
              <Icon className="w-5.5 h-5.5 shrink-0" />
              <span className="text-[9px] font-bold tracking-tight">{item.name}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
