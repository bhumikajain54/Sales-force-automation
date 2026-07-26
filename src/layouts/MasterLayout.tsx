import React, { useState, useEffect, useRef } from 'react';
import { NavLink, useLocation, Link, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, Users, Map, Store, ShoppingBag, 
  UserCheck, Milestone, FileBarChart, BarChart3, 
  IndianRupee, Bell, Settings, LogOut, Search, 
  Sun, Moon, Menu, X,
  Play, Pause, FastForward, Shield,
  User
} from 'lucide-react';
import { useThemeStore } from '../store/themeStore';
import { useNotificationStore } from '../store/notificationStore';
import { useSalesStore } from '../store/store';
import toast from 'react-hot-toast';

interface SidebarItem {
  name: string;
  path: string;
  icon: React.ComponentType<any>;
}

const SIDEBAR_ITEMS: SidebarItem[] = [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard },
  { name: 'Live GPS Tracker', path: '/gps', icon: Map },
  { name: 'Employees', path: '/employees', icon: Users },
  { name: 'Counter Management', path: '/counters', icon: Store },
  { name: 'Order Management', path: '/orders', icon: ShoppingBag },
  { name: 'Customers', path: '/customers', icon: Users },
  { name: 'Attendance Logs', path: '/attendance', icon: UserCheck },
  { name: 'Routes Builder', path: '/routes', icon: Milestone },
  { name: 'Report Center', path: '/reports', icon: FileBarChart },
  { name: 'Analytics Board', path: '/analytics', icon: BarChart3 },
  { name: 'Payroll & Salary', path: '/salary', icon: IndianRupee },
  { name: 'Notifications', path: '/notifications', icon: Bell },
  { name: 'Portal Settings', path: '/settings', icon: Settings },
];

export default function MasterLayout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useThemeStore();
  const { notifications, getUnreadCount, markAsRead } = useNotificationStore();
  const { 
    isSimulationActive, 
    simulationSpeed, 
    toggleSimulation, 
    setSimulationSpeed, 
    runSimulationStep,
    employees,
    adminLogout
  } = useSalesStore();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setNotifDropdownOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setProfileDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Keyboard navigation logic for sidebar (Ctrl + b to toggle sidebar, Esc to close menus)
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.ctrlKey && e.key === 'b') {
        e.preventDefault();
        setSidebarCollapsed(prev => !prev);
      }
      if (e.key === 'Escape') {
        setNotifDropdownOpen(false);
        setProfileDropdownOpen(false);
        setMobileMenuOpen(false);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const isFirstRender = useRef(true);

  // Run the simulation interval when active
  useEffect(() => {
    let timerId: any = null;
    if (isSimulationActive) {
      // Run simulation step every 2 seconds
      timerId = setInterval(() => {
        runSimulationStep();
      }, 2000);
      if (!isFirstRender.current) {
        toast.success(`Live GPS simulation active (${simulationSpeed}x)`, { id: 'sim-toast-status' });
      }
    } else {
      if (!isFirstRender.current) {
        toast('Simulation paused', { id: 'sim-toast-status', icon: '⏸️' });
      }
    }

    isFirstRender.current = false;

    return () => {
      if (timerId) clearInterval(timerId);
    };
  }, [isSimulationActive, simulationSpeed]);

  const activeRepsCount = employees.filter(e => e.currentStatus !== 'Offline').length;

  // Breadcrumbs calculation
  const getBreadcrumbs = () => {
    const path = location.pathname;
    if (path === '/') return ['Workspace', 'Dashboard'];
    const matchingItem = SIDEBAR_ITEMS.find(item => item.path === path);
    if (matchingItem) {
      return ['Workspace', matchingItem.name];
    }
    // Handle nested routes like /employees/emp-0
    const parts = path.split('/').filter(Boolean);
    return ['Workspace', ...parts.map(p => p.charAt(0).toUpperCase() + p.slice(1))];
  };

  const breadcrumbs = getBreadcrumbs();

  // Find the active sidebar item's icon for the header breadcrumbs
  const getCurrentIcon = () => {
    const path = location.pathname;
    const match = SIDEBAR_ITEMS.find(item => path === item.path || (item.path !== '/' && path.startsWith(item.path)));
    return match ? match.icon : LayoutDashboard;
  };
  const CurrentActiveIcon = getCurrentIcon();

  const handleGlobalSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery) return;

    // Direct match search
    const query = searchQuery.toLowerCase();
    
    // Check if it's an employee
    const foundEmp = employees.find(emp => emp.name.toLowerCase().includes(query) || emp.employeeId.toLowerCase().includes(query));
    if (foundEmp) {
      navigate('/employees');
      setSearchQuery('');
      toast.success(`Redirected to employee ${foundEmp.name}`);
      return;
    }

    // Otherwise redirect to search query on dashboard
    toast.error(`No matching records for "${searchQuery}"`);
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-zinc-950 font-sans transition-colors duration-200">
      
      {/* 1. Left Sidebar - Desktop */}
      <aside 
        className={`hidden md:flex flex-col bg-white dark:bg-zinc-900 border-r border-slate-200 dark:border-zinc-800 transition-all duration-300 sticky top-0 h-screen z-20 ${
          sidebarCollapsed ? 'w-20' : 'w-64'
        }`}
        aria-label="Main navigation"
      >
        {/* Brand Logo */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-slate-100 dark:border-zinc-800/80">
          <Link to="/" className="flex items-center gap-3 overflow-hidden">
            <div className="w-9 h-9 rounded-xl bg-brand-600 flex items-center justify-center shadow-lg shadow-brand-500/20 text-white shrink-0">
              <Shield className="w-5 h-5" />
            </div>
            {!sidebarCollapsed && (
              <span className="font-bold text-lg tracking-tight text-slate-800 dark:text-zinc-100 select-none animate-fade-in whitespace-nowrap">
                BHARAT <span className="text-brand-600 font-semibold">SFA</span>
              </span>
            )}
          </Link>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const isUnreadNotif = item.path === '/notifications' && getUnreadCount() > 0;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all group relative ${
                    isActive
                      ? 'bg-brand-50 text-brand-600 dark:bg-brand-950/40 dark:text-brand-400'
                      : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50 dark:text-zinc-400 dark:hover:text-zinc-100 dark:hover:bg-zinc-850'
                  }`
                }
              >
                <Icon className="w-5 h-5 shrink-0 transition-transform duration-200 group-hover:scale-105" />
                {!sidebarCollapsed && (
                  <span className="animate-fade-in whitespace-nowrap">{item.name}</span>
                )}
                
                {/* Active Indicator Line */}
                {location.pathname === item.path && (
                  <div className="absolute left-0 top-1/4 bottom-1/4 w-1 bg-brand-600 dark:bg-brand-400 rounded-r-md" />
                )}

                {/* Badge for Notifications */}
                {isUnreadNotif && (
                  <div className={`absolute right-3 w-5 h-5 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center ${sidebarCollapsed ? '-top-1 right-2' : ''}`}>
                    {getUnreadCount()}
                  </div>
                )}

                {/* Hover tooltip when collapsed */}
                {sidebarCollapsed && (
                  <div className="absolute left-20 bg-slate-800 text-white dark:bg-zinc-850 text-xs px-2.5 py-1.5 rounded shadow-md opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity whitespace-nowrap z-50">
                    {item.name}
                  </div>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Sidebar Footer Controls */}
        <div className="p-3 border-t border-slate-100 dark:border-zinc-800 space-y-1">

          
          {/* User profile section */}
          <div ref={profileRef} className="relative">
            <button
              onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
              className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-zinc-850 transition-all text-left"
            >
              <img 
                src="https://images.unsplash.com/photo-1566492031773-4f4e44671857?w=150&auto=format&fit=crop&q=80"
                alt="Administrator" 
                className="w-9 h-9 rounded-full border border-slate-200 dark:border-zinc-700 shrink-0"
              />
              {!sidebarCollapsed && (
                <div className="overflow-hidden min-w-0">
                  <p className="text-sm font-semibold text-slate-800 dark:text-zinc-200 truncate">Administrator</p>
                  <p className="text-xs text-slate-500 dark:text-zinc-400 truncate">Super Admin</p>
                </div>
              )}
            </button>

            {/* Profile Dropdown */}
            {profileDropdownOpen && !sidebarCollapsed && (
              <div className="absolute bottom-14 left-2 right-2 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl shadow-xl p-1 z-50 animate-slide-up">
                <button
                  onClick={() => { navigate('/settings'); setProfileDropdownOpen(false); }}
                  className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm text-slate-700 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-zinc-850"
                >
                  <User className="w-4 h-4" /> Account Settings
                </button>
                <div className="h-px bg-slate-100 dark:bg-zinc-800 my-1" />
                <button
                  onClick={() => {
                    adminLogout();
                    toast.success("Successfully logged out");
                    setProfileDropdownOpen(false);
                    navigate('/login?admin=true');
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20"
                >
                  <LogOut className="w-4 h-4" /> Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Mobile Drawer Navigation Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 bg-slate-900/60 dark:bg-zinc-950/80 backdrop-blur-sm z-40 md:hidden" onClick={() => setMobileMenuOpen(false)}>
          <aside className="w-64 bg-white dark:bg-zinc-900 h-full flex flex-col p-4 animate-fade-in" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100 dark:border-zinc-800">
              <div className="flex items-center gap-2">
                <Shield className="w-6 h-6 text-brand-600" />
                <span className="font-bold text-slate-800 dark:text-zinc-100">BHARAT SFA</span>
              </div>
              <button onClick={() => setMobileMenuOpen(false)} className="p-1.5 hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-lg">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto space-y-1">
              {SIDEBAR_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === '/'}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium ${
                        isActive
                          ? 'bg-brand-50 text-brand-600 dark:bg-brand-950/40 dark:text-brand-400'
                          : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50 dark:text-zinc-400 dark:hover:text-zinc-100 dark:hover:bg-zinc-850'
                      }`
                    }
                  >
                    <Icon className="w-5 h-5 shrink-0" />
                    <span>{item.name}</span>
                  </NavLink>
                );
              })}
            </nav>
            <div className="mt-auto pt-4 border-t border-slate-100 dark:border-zinc-800">
              <button 
                onClick={() => {
                  adminLogout();
                  toast.success("Successfully logged out");
                  setMobileMenuOpen(false);
                  navigate('/admin/login');
                }}
                className="w-full flex items-center gap-3 px-3 py-2.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-lg text-sm font-medium"
              >
                <LogOut className="w-5 h-5" />
                <span>Logout</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* 2. Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Top Header Navigation */}
        <header className="h-16 border-b border-slate-200 dark:border-zinc-850 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md sticky top-0 z-30 flex items-center justify-between px-6 overflow-x-auto scrollbar-none gap-4">
          
          {/* Mobile menu trigger & Breadcrumb */}
          <div className="flex items-center gap-4 shrink-0">
            <button 
              onClick={() => setMobileMenuOpen(true)}
              className="p-2 hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-500 dark:text-zinc-400 rounded-lg md:hidden shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            
            {/* Breadcrumb Trial */}
            <div className="flex items-center gap-2 text-xs font-medium text-slate-400 dark:text-zinc-500 shrink-0">
              {breadcrumbs.map((crumb, idx) => {
                const isLast = idx === breadcrumbs.length - 1;
                return (
                  <React.Fragment key={crumb}>
                    {idx > 0 && <span className="text-slate-300 dark:text-zinc-700">/</span>}
                    <span className={`flex items-center gap-1.5 ${isLast ? 'text-slate-700 dark:text-zinc-300 font-semibold' : ''}`}>
                      {isLast && CurrentActiveIcon && <CurrentActiveIcon className="w-3.5 h-3.5 text-brand-600 dark:text-brand-400" />}
                      {crumb}
                    </span>
                  </React.Fragment>
                );
              })}
            </div>
          </div>

          {/* SIMULATION AND QUICK STATUS CONTROL BAR */}
          <div className="flex items-center gap-4 shrink-0">
            <div className="flex items-center bg-slate-100 dark:bg-zinc-850 border border-slate-200 dark:border-zinc-800 rounded-lg p-1 shrink-0">
              {/* Play / Pause */}
              <button
                onClick={toggleSimulation}
                className={`px-3 py-1 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-all shrink-0 ${
                  isSimulationActive 
                    ? 'bg-emerald-500 text-white shadow-md' 
                    : 'text-slate-600 dark:text-zinc-300 hover:bg-slate-200 dark:hover:bg-zinc-800'
                }`}
                title={isSimulationActive ? "Pause GPS Tracker Simulation" : "Start GPS Tracker Simulation"}
              >
                {isSimulationActive ? (
                  <>
                    <span className="w-1.5 h-1.5 bg-white rounded-full animate-ping mr-0.5" />
                    <Pause className="w-3.5 h-3.5" />
                    <span>Simulation Active</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Run Simulation</span>
                  </>
                )}
              </button>

              {/* Speed Selector */}
              {isSimulationActive && (
                <div className="flex items-center gap-1 border-l border-slate-200 dark:border-zinc-800 ml-1.5 pl-1.5 shrink-0">
                  <FastForward className="w-3 h-3 text-slate-400" />
                  <select 
                    value={simulationSpeed}
                    onChange={(e) => setSimulationSpeed(Number(e.target.value))}
                    className="bg-transparent border-none text-[11px] font-bold text-slate-600 dark:text-zinc-300 focus:outline-none cursor-pointer pr-1"
                  >
                    <option value={1} className="dark:bg-zinc-900">1x</option>
                    <option value={2} className="dark:bg-zinc-900">2x</option>
                    <option value={5} className="dark:bg-zinc-900">5x</option>
                    <option value={10} className="dark:bg-zinc-900">10x</option>
                  </select>
                </div>
              )}
            </div>

            {/* Quick status mini stats */}
            <div className="flex items-center gap-3 text-xs bg-slate-50 dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 px-3 py-1.5 rounded-lg select-none shrink-0">
              <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-semibold">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                {activeRepsCount} <span>Online</span>
              </span>
            </div>

            {/* Search Bar - Responsive */}
            <form onSubmit={handleGlobalSearch} className="relative block shrink-0">
              <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-slate-400">
                <Search className="w-4 h-4" />
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search database..."
                className="w-48 xl:w-60 bg-slate-50 dark:bg-zinc-850 hover:bg-slate-100 dark:hover:bg-zinc-800 border border-slate-200 dark:border-zinc-800 rounded-lg pl-9 pr-4 py-1.5 text-xs text-slate-700 dark:text-zinc-200 focus:outline-none focus:ring-1 focus:ring-brand-500 focus:border-brand-500 transition-all font-medium"
              />
            </form>

            {/* Notifications Dropdown Bell */}
            <div ref={notifRef} className="relative">
              <button 
                onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
                className="p-2 hover:bg-slate-100 dark:hover:bg-zinc-850 text-slate-500 dark:text-zinc-400 rounded-lg relative transition-all"
              >
                <Bell className="w-5 h-5" />
                {getUnreadCount() > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-rose-500 border-2 border-white dark:border-zinc-900 rounded-full animate-pulse" />
                )}
              </button>

              {/* Notifications Dropdown menu */}
              {notifDropdownOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-850 rounded-xl shadow-xl z-50 overflow-hidden animate-slide-up">
                  <div className="px-4 py-3 bg-slate-50 dark:bg-zinc-850/50 border-b border-slate-100 dark:border-zinc-800 flex items-center justify-between">
                    <span className="font-semibold text-sm text-slate-700 dark:text-zinc-200">Recent Alerts</span>
                    <Link to="/notifications" onClick={() => setNotifDropdownOpen(false)} className="text-xs text-brand-600 dark:text-brand-400 hover:underline font-semibold">
                      View all
                    </Link>
                  </div>
                  <div className="max-h-60 overflow-y-auto divide-y divide-slate-100 dark:divide-zinc-850">
                    {notifications.length === 0 ? (
                      <div className="p-4 text-center text-slate-400 dark:text-zinc-500 text-xs">
                        No recent notifications
                      </div>
                    ) : (
                      notifications.slice(0, 5).map((notif) => (
                        <div 
                          key={notif.id} 
                          onClick={() => { markAsRead(notif.id); setNotifDropdownOpen(false); navigate('/notifications'); }}
                          className={`p-3 text-left hover:bg-slate-50 dark:hover:bg-zinc-850 transition-colors cursor-pointer ${
                            notif.status === 'Unread' ? 'bg-brand-50/20 dark:bg-brand-950/10' : ''
                          }`}
                        >
                          <div className="flex justify-between items-start mb-0.5">
                            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                              notif.priority === 'High' ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400' :
                              notif.priority === 'Medium' ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400' :
                              'bg-slate-100 text-slate-700 dark:bg-zinc-800 dark:text-zinc-400'
                            }`}>
                              {notif.category}
                            </span>
                            <span className="text-[10px] text-slate-400 dark:text-zinc-500">
                              {new Date(notif.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          <p className="text-xs font-semibold text-slate-700 dark:text-zinc-200 truncate">{notif.title}</p>
                          <p className="text-[11px] text-slate-500 dark:text-zinc-400 line-clamp-2">{notif.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Dark Mode Switcher */}
            <button 
              onClick={toggleTheme}
              className="p-2 hover:bg-slate-100 dark:hover:bg-zinc-850 text-slate-500 dark:text-zinc-400 rounded-lg transition-all"
              title={theme === 'light' ? "Switch to Dark Mode" : "Switch to Light Mode"}
            >
              {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </button>
          </div>
        </header>

        {/* 3. Main Dashboard Workspace Content */}
        <main className="flex-1 overflow-y-auto focus:outline-none p-4 md:p-6" tabIndex={0}>
          {children}
        </main>
      </div>
    </div>
  );
}
