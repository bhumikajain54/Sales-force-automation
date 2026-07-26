import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { 
  TrendingUp, ShoppingCart, UserCheck, AlertTriangle, 
  MapPin, Battery, Zap, IndianRupee, Calendar, 
  Percent, Star, Plus, Download, RefreshCw, Layers, Store
} from 'lucide-react';

const MANAGERS = ['Rajesh Patel (VP Sales)', 'Vikramaditya Rao (Regional Director)', 'Sunita Deshmukh (North Manager)'];
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, BarChart, Bar, 
  Cell, Legend, PieChart, Pie
} from 'recharts';
import { useSalesStore } from '../store/store';
import { useNotificationStore } from '../store/notificationStore';
import { PRODUCTS_LIST } from '../mock-data';
import { formatCurrency } from '../utils/helpers';
import toast from 'react-hot-toast';

export default function Dashboard() {
  const { 
    employees, 
    counters, 
    orders, 
    attendance, 
    customers, 
    routes,
    addOrder,
    addCounter,
    addEmployee
  } = useSalesStore();

  const { notifications } = useNotificationStore();

  const [quickOrderModalOpen, setQuickOrderModalOpen] = useState(false);
  const [quickCounterModalOpen, setQuickCounterModalOpen] = useState(false);
  const [quickEmployeeModalOpen, setQuickEmployeeModalOpen] = useState(false);

  // Form states for quick actions
  const [orderForm, setOrderForm] = useState({ employeeId: '', counterId: '', productIdx: 0, qty: 1 });
  const [counterForm, setCounterForm] = useState({ name: '', owner: '', phone: '', address: '', category: 'Grocery' as const, lat: 37.77, lng: -122.41 });
  const [employeeForm, setEmployeeForm] = useState({ name: '', employeeId: '', designation: 'Field Sales Representative', manager: 'Sarah Jenkins (VP Sales)', routeId: 'rt-0' });

  // 1. Calculate KPI Metrics Dynamically
  const kpiData = useMemo(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    
    // Today's orders
    const todayOrders = orders.filter(o => o.date.startsWith(todayStr));
    const todaySales = todayOrders.reduce((sum, o) => sum + o.totalAmount, 0);
    const todayOrdersCount = todayOrders.length;
    
    // Status counts
    const online = employees.filter(e => e.currentStatus === 'Online').length;
    const idle = employees.filter(e => e.currentStatus === 'Idle').length;
    const visiting = employees.filter(e => e.currentStatus === 'Visiting').length;
    const offline = employees.filter(e => e.currentStatus === 'Offline').length;
    const workingTotal = online + idle + visiting;

    // Attendance
    const todayAtt = attendance.filter(a => a.date === todayStr);
    const presentCount = todayAtt.filter(a => a.status === 'Present' || a.status === 'Late' || a.status === 'Early Exit').length;
    const attRate = employees.length > 0 ? (presentCount / employees.length) * 100 : 0;

    // Ticket Value
    const avgTicket = todayOrdersCount > 0 ? todaySales / todayOrdersCount : 0;

    // Route Compliance & Visits
    const totalAssignedVisits = counters.length;
    const completedVisits = counters.filter(c => c.lastVisitDate && c.lastVisitDate.startsWith(todayStr)).length;
    const complianceRate = totalAssignedVisits > 0 ? (completedVisits / totalAssignedVisits) * 100 : 0;
    const skippedCounters = totalAssignedVisits - completedVisits;

    // Out of bounds / Alerts
    const gpsAlerts = notifications.filter(n => n.category === 'GPS' && n.priority === 'High').length;

    // Finance
    const outstanding = customers.reduce((sum, c) => sum + c.outstandingAmount, 0);

    // Battery / Distance Telemetry
    const activeReps = employees.filter(e => e.currentStatus !== 'Offline');
    const totalBattery = activeReps.reduce((sum, e) => sum + e.battery, 0);
    const avgBattery = activeReps.length > 0 ? Math.round(totalBattery / activeReps.length) : 100;
    
    const totalDist = activeReps.reduce((sum, e) => sum + e.distanceToday, 0);

    return {
      todaySales,
      todayOrdersCount,
      online,
      idle,
      visiting,
      offline,
      workingTotal,
      attRate,
      avgTicket,
      routesCount: routes.length,
      complianceRate,
      completedVisits,
      skippedCounters,
      gpsAlerts,
      retailersCount: counters.length,
      outstanding,
      avgBattery,
      totalDist
    };
  }, [employees, counters, orders, attendance, customers, routes, notifications]);

  // 2. Charts Data Prep
  const attendanceTrend = useMemo(() => {
    // Generate data for last 7 days
    const result = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const label = d.toLocaleDateString([], { weekday: 'short' });
      const dateStr = d.toISOString().split('T')[0];
      
      const dayAtt = attendance.filter(a => a.date === dateStr);
      const present = dayAtt.filter(a => ['Present', 'Late', 'Early Exit'].includes(a.status)).length;
      const rate = employees.length > 0 ? Math.round((present / employees.length) * 100) : 0;

      result.push({ name: label, 'Present Rate %': rate });
    }
    return result;
  }, [attendance, employees]);

  const salesTrend = useMemo(() => {
    const result = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const label = d.toLocaleDateString([], { month: 'short', day: 'numeric' });
      const dateStr = d.toISOString().split('T')[0];
      
      const dayOrders = orders.filter(o => o.date.startsWith(dateStr));
      const totalAmount = dayOrders.reduce((sum, o) => sum + o.totalAmount, 0);

      result.push({ name: label, 'Revenue (₹)': Math.round(totalAmount), 'Target (₹)': 50000 });
    }
    return result;
  }, [orders]);

  const categoryMix = useMemo(() => {
    const cats = counters.reduce((acc, curr) => {
      acc[curr.category] = (acc[curr.category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(cats).map(([name, value]) => ({ name, value }));
  }, [counters]);

  const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#3b82f6'];

  // Leaderboard Rankings
  const topSalesPerformers = useMemo(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    const map = new Map<string, { name: string; photo: string; sales: number; visits: number }>();
    
    employees.forEach(emp => {
      map.set(emp.id, { name: emp.name, photo: emp.photo, sales: 0, visits: 0 });
    });

    orders.filter(o => o.date.startsWith(todayStr)).forEach(ord => {
      const entry = map.get(ord.employeeId);
      if (entry) {
        entry.sales += ord.totalAmount;
      }
    });

    counters.filter(c => c.lastVisitDate && c.lastVisitDate.startsWith(todayStr)).forEach(ctr => {
      const entry = map.get(ctr.assignedEmployeeId);
      if (entry) {
        entry.visits += 1;
      }
    });

    return Array.from(map.values())
      .sort((a, b) => b.sales - a.sales)
      .slice(0, 5);
  }, [orders, counters, employees]);

  // Handle Quick Order Action
  const handleQuickOrderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderForm.employeeId || !orderForm.counterId) {
      toast.error('Please assign an employee and retail counter.');
      return;
    }

    const counterObj = counters.find(c => c.id === orderForm.counterId);
    const prod = PRODUCTS_LIST[orderForm.productIdx];
    const total = prod.price * orderForm.qty;

    addOrder({
      customerName: counterObj?.name || 'Retailer',
      counterId: orderForm.counterId,
      employeeId: orderForm.employeeId,
      items: [{
        id: `qi-${Date.now()}`,
        productName: prod.name,
        quantity: orderForm.qty,
        price: prod.price
      }],
      totalAmount: parseFloat(total.toFixed(2)),
      status: 'Pending',
      notes: 'Quick order drafted from portal action.'
    });

    setQuickOrderModalOpen(false);
    toast.success(`Mock order created successfully ($${total.toFixed(2)})`);
  };

  // Handle Quick Counter Action
  const handleQuickCounterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!counterForm.name || !counterForm.address) {
      toast.error('Counter name and address are required.');
      return;
    }

    addCounter({
      name: counterForm.name,
      owner: counterForm.owner || 'N/A',
      phone: counterForm.phone || 'N/A',
      address: counterForm.address,
      category: counterForm.category,
      assignedEmployeeId: '',
      lat: counterForm.lat + (Math.random() - 0.5) * 0.005,
      lng: counterForm.lng + (Math.random() - 0.5) * 0.005,
    });

    setQuickCounterModalOpen(false);
    toast.success(`Retail outlet ${counterForm.name} registered.`);
  };

  // Handle Quick Employee Action
  const handleQuickEmployeeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!employeeForm.name || !employeeForm.employeeId) {
      toast.error('Representative name and ID are required.');
      return;
    }

    addEmployee({
      name: employeeForm.name,
      photo: 'https://images.unsplash.com/photo-1566492031773-4f4e44671857?w=150&auto=format&fit=crop&q=80',
      employeeId: employeeForm.employeeId,
      designation: employeeForm.designation,
      manager: employeeForm.manager,
      phone: '+91 98765 00000',
      email: `${employeeForm.name.toLowerCase().replace(/\s+/g, '')}@bharatsales.com`,
      currentStatus: 'Offline',
      routeId: employeeForm.routeId,
      assignedCounters: []
    });

    setQuickEmployeeModalOpen(false);
    toast.success(`Executive ${employeeForm.name} onboarded.`);
  };

  // KPI card configuration object
  const kpis = [
    { title: "Today's Revenue", value: formatCurrency(kpiData.todaySales), icon: IndianRupee, color: "text-emerald-500 bg-emerald-50 dark:bg-emerald-950/20", trend: "+12.4% vs yesterday" },
    { title: "Orders Generated", value: kpiData.todayOrdersCount, icon: ShoppingCart, color: "text-brand-500 bg-brand-50 dark:bg-brand-950/20", trend: "Live checkout" },
    { title: "Sales Executive Active", value: kpiData.workingTotal, icon: Zap, color: "text-amber-500 bg-amber-50 dark:bg-amber-950/20", trend: `${kpiData.online} online, ${kpiData.idle} idle` },
    { title: "Staff Checked Out", value: kpiData.offline, icon: UserCheck, color: "text-slate-400 bg-slate-50 dark:bg-zinc-800/40", trend: "Checked out / Offline" },
    
    { title: "Attendance Rate", value: `${kpiData.attRate.toFixed(0)}%`, icon: Calendar, color: "text-indigo-500 bg-indigo-50 dark:bg-indigo-950/20", trend: "Today check-in" },
    { title: "Average Order Ticket", value: formatCurrency(kpiData.avgTicket), icon: Star, color: "text-violet-500 bg-violet-50 dark:bg-violet-950/20", trend: "Calculated average" },
    { title: "Covered Counter Visits", value: kpiData.completedVisits, icon: MapPin, color: "text-teal-500 bg-teal-50 dark:bg-teal-950/20", trend: `${kpiData.skippedCounters} remaining` },
    { title: "Route Compliance", value: `${kpiData.complianceRate.toFixed(0)}%`, icon: Percent, color: "text-blue-500 bg-blue-50 dark:bg-blue-950/20", trend: "Sequence adherence" },

    { title: "Unassigned Routes", value: kpiData.routesCount, icon: Layers, color: "text-indigo-500 bg-indigo-50 dark:bg-indigo-950/20", trend: "Route profiles active" },
    { title: "High priority alerts", value: kpiData.gpsAlerts, icon: AlertTriangle, color: kpiData.gpsAlerts > 0 ? "text-rose-500 bg-rose-50 dark:bg-rose-950/20" : "text-slate-400 bg-slate-50 dark:bg-zinc-800/40", trend: "GPS fence breaches" },
    { title: "Total Registered Stores", value: kpiData.retailersCount, icon: Store, color: "text-sky-500 bg-sky-50 dark:bg-sky-950/20", trend: "Retail footprint" },
    { title: "Outstanding Receivables", value: formatCurrency(kpiData.outstanding), icon: IndianRupee, color: "text-red-500 bg-rose-50 dark:bg-rose-950/20", trend: "Credit accounts alert" },

    { title: "Fleet Battery Avg", value: `${kpiData.avgBattery}%`, icon: Battery, color: kpiData.avgBattery < 30 ? "text-red-500 bg-rose-50" : "text-emerald-500 bg-emerald-50 dark:bg-emerald-950/20", trend: "Real-time battery" },
    { title: "Fleet Travel Distance", value: `${kpiData.totalDist.toFixed(1)} km`, icon: MapPin, color: "text-zinc-500 bg-slate-50 dark:bg-zinc-800/40", trend: "Aggregate travel today" },
    { title: "Pending Approvals", value: orders.filter(o => o.status === 'Pending').length, icon: ShoppingCart, color: "text-emerald-500 bg-emerald-50 dark:bg-emerald-950/20", trend: "Needs admin check" },
    { title: "Coverage Density", value: "High", icon: Zap, color: "text-brand-500 bg-brand-50 dark:bg-brand-950/20", trend: "Delhi NCR Area" }
  ];

  return (
    <div className="space-y-6 animate-fade-in focus:outline-none">
      
      {/* Page Title & Primary Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-zinc-50">Enterprise Overview</h1>
          <p className="text-sm text-slate-500 dark:text-zinc-400">Monitor live counter visits, billing order status, and GPS diagnostics.</p>
        </div>

        <div className="flex items-center gap-2.5">
          <button 
            onClick={() => {
              toast.success("Syncing telemetry database...");
            }}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-100 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-lg shadow-sm transition-all"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Sync Data
          </button>
          <button 
            onClick={() => {
              toast.success("Excel report generated successfully (Mock)");
            }}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-100 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-lg shadow-sm transition-all"
          >
            <Download className="w-3.5 h-3.5" /> Export Excel
          </button>
        </div>
      </div>

      {/* 16 KPI Cards High Density Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <motion.div 
              key={kpi.title}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: idx * 0.02 }}
              className="premium-card p-4 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-slate-400 dark:text-zinc-500 truncate">{kpi.title}</span>
                <span className={`w-8 h-8 rounded-lg flex items-center justify-center ${kpi.color}`}>
                  <Icon className="w-4 h-4 shrink-0" />
                </span>
              </div>
              <div>
                <p className="text-xl font-bold text-slate-800 dark:text-zinc-100 tracking-tight">{kpi.value}</p>
                <p className="text-[10px] text-slate-400 dark:text-zinc-500 mt-1 flex items-center gap-1 truncate font-medium">
                  {kpi.trend}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Real-time Charts section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Sales / Target Trend */}
        <div className="lg:col-span-2 premium-card p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-800 dark:text-zinc-200">Revenue Performance</h3>
              <p className="text-xs text-slate-400 dark:text-zinc-500">Live sales booking vs daily regional target (₹50,000)</p>
            </div>
            <TrendingUp className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="h-64 flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesTrend}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" className="dark:hidden" />
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" className="hidden dark:block" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.95)', border: 'none', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  labelStyle={{ fontWeight: 'bold', fontSize: '11px', color: '#1e293b' }}
                />
                <Legend verticalAlign="top" height={36} iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '11px' }} />
                <Area type="monotone" dataKey="Revenue (₹)" stroke="#6366f1" strokeWidth={2.5} fillOpacity={1} fill="url(#colorSales)" />
                <Area type="monotone" dataKey="Target (₹)" stroke="#94a3b8" strokeWidth={1} strokeDasharray="5 5" fill="none" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Counter Types Pie Mix */}
        <div className="premium-card p-5 flex flex-col">
          <h3 className="text-sm font-semibold text-slate-800 dark:text-zinc-200 mb-1">Retailer Segment Mix</h3>
          <p className="text-xs text-slate-400 dark:text-zinc-500 mb-6">Distribution of register retail categories</p>
          <div className="h-64 flex-1 flex items-center justify-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryMix}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {categoryMix.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36} iconType="rect" wrapperStyle={{ fontSize: '10px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Attendance & Leaders Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Attendance trend */}
        <div className="premium-card p-5 flex flex-col lg:col-span-1">
          <h3 className="text-sm font-semibold text-slate-800 dark:text-zinc-200 mb-1">Attendance Trend</h3>
          <p className="text-xs text-slate-400 dark:text-zinc-500 mb-6">Percentage of staff present daily</p>
          <div className="h-64 flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={attendanceTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" className="dark:hidden" />
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" className="hidden dark:block" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} domain={[0, 100]} />
                <Tooltip />
                <Bar dataKey="Present Rate %" fill="#10b981" radius={[4, 4, 0, 0]}>
                  {attendanceTrend.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry['Present Rate %'] > 85 ? '#10b981' : '#f59e0b'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Performers Leaderboard */}
        <div className="premium-card p-5">
          <h3 className="text-sm font-semibold text-slate-800 dark:text-zinc-200 mb-1">Today's Leaderboard</h3>
          <p className="text-xs text-slate-400 dark:text-zinc-500 mb-6">Top performing field representatives by sales bookings</p>
          <div className="space-y-4">
            {topSalesPerformers.map((perf, index) => (
              <div key={perf.name} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <img src={perf.photo} alt={perf.name} className="w-9 h-9 rounded-full object-cover border border-slate-100 dark:border-zinc-800" />
                    <span className="absolute -top-1 -left-1 w-4 h-4 rounded-full bg-slate-800 text-white text-[9px] font-bold flex items-center justify-center border border-white">
                      {index + 1}
                    </span>
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-slate-800 dark:text-zinc-200">{perf.name}</h4>
                    <p className="text-[10px] text-slate-400 dark:text-zinc-500">{perf.visits} counters checked in</p>
                  </div>
                </div>
                <span className="text-xs font-bold text-slate-700 dark:text-zinc-200 bg-slate-50 dark:bg-zinc-800 px-2 py-1 rounded-md">
                  {formatCurrency(perf.sales)}
                </span>
              </div>
            ))}
            {topSalesPerformers.length === 0 && (
              <p className="text-xs text-center text-slate-400 dark:text-zinc-500 py-6">No sales generated yet today.</p>
            )}
          </div>
        </div>

        {/* Live Quick Actions & Simulation Shortcuts */}
        <div className="premium-card p-5 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-800 dark:text-zinc-200 mb-1">Quick Admin Actions</h3>
            <p className="text-xs text-slate-400 dark:text-zinc-500 mb-6">Direct shortcuts to add records or place mock orders.</p>
            
            <div className="grid grid-cols-1 gap-3">
              <button 
                onClick={() => setQuickOrderModalOpen(true)}
                className="w-full flex items-center justify-between p-3 rounded-lg border border-slate-200 dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-850 transition-colors text-left"
              >
                <div className="flex items-center gap-2">
                  <ShoppingCart className="w-4 h-4 text-brand-600 dark:text-brand-400" />
                  <span className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Place Mock Order</span>
                </div>
                <Plus className="w-4 h-4 text-slate-400" />
              </button>
              
              <button 
                onClick={() => setQuickCounterModalOpen(true)}
                className="w-full flex items-center justify-between p-3 rounded-lg border border-slate-200 dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-850 transition-colors text-left"
              >
                <div className="flex items-center gap-2">
                  <Store className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Add Retail Store</span>
                </div>
                <Plus className="w-4 h-4 text-slate-400" />
              </button>

              <button 
                onClick={() => setQuickEmployeeModalOpen(true)}
                className="w-full flex items-center justify-between p-3 rounded-lg border border-slate-200 dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-850 transition-colors text-left"
              >
                <div className="flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  <span className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Onboard Sales Rep</span>
                </div>
                <Plus className="w-4 h-4 text-slate-400" />
              </button>
            </div>
          </div>
          <div className="mt-6 pt-4 border-t border-slate-100 dark:border-zinc-800 text-[10px] text-slate-400 dark:text-zinc-500 font-medium">
            🛡️ Bharat SFA Admin Core Security Active
          </div>
        </div>
      </div>

      {/* QUICK ACTIONS MODALS MOCKUPS */}
      
      {/* 1. Quick Order Modal */}
      {quickOrderModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 dark:bg-zinc-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form onSubmit={handleQuickOrderSubmit} className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl shadow-2xl p-6 w-full max-w-md animate-scale-up">
            <h3 className="font-bold text-base text-slate-800 dark:text-zinc-200 mb-4">Place Mock Order</h3>
            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-xs text-slate-500 dark:text-zinc-400 mb-1 font-semibold">Select Sales Representative</label>
                <select 
                  required
                  value={orderForm.employeeId}
                  onChange={e => setOrderForm({...orderForm, employeeId: e.target.value})}
                  className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-zinc-800 bg-transparent rounded-lg focus:outline-none dark:bg-zinc-900"
                >
                  <option value="">Choose Employee...</option>
                  {employees.map(emp => (
                    <option key={emp.id} value={emp.id}>{emp.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-500 dark:text-zinc-400 mb-1 font-semibold">Select Store Outlet</label>
                <select
                  required
                  value={orderForm.counterId}
                  onChange={e => setOrderForm({...orderForm, counterId: e.target.value})}
                  className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-zinc-800 bg-transparent rounded-lg focus:outline-none dark:bg-zinc-900"
                >
                  <option value="">Choose Store...</option>
                  {counters.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs text-slate-500 dark:text-zinc-400 mb-1 font-semibold">Select Product</label>
                  <select
                    value={orderForm.productIdx}
                    onChange={e => setOrderForm({...orderForm, productIdx: Number(e.target.value)})}
                    className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-zinc-800 bg-transparent rounded-lg focus:outline-none dark:bg-zinc-900"
                  >
                    {PRODUCTS_LIST.map((prod, idx) => (
                      <option key={prod.name} value={idx}>{prod.name} (₹{prod.price})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-500 dark:text-zinc-400 mb-1 font-semibold">Quantity</label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={orderForm.qty}
                    onChange={e => setOrderForm({...orderForm, qty: Number(e.target.value)})}
                    className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-zinc-800 bg-transparent rounded-lg focus:outline-none dark:bg-zinc-900"
                  />
                </div>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 text-xs font-semibold">
              <button type="button" onClick={() => setQuickOrderModalOpen(false)} className="px-4 py-2 border border-slate-200 dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-800 rounded-lg text-slate-500">Cancel</button>
              <button type="submit" className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg shadow-md">Create Order</button>
            </div>
          </form>
        </div>
      )}

      {/* 2. Quick Counter Modal */}
      {quickCounterModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 dark:bg-zinc-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form onSubmit={handleQuickCounterSubmit} className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl shadow-2xl p-6 w-full max-w-md animate-scale-up">
            <h3 className="font-bold text-base text-slate-800 dark:text-zinc-200 mb-4">Register Retail Outlet</h3>
            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-xs text-slate-500 dark:text-zinc-400 mb-1 font-semibold">Store / Counter Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Costco Center SOMA"
                  value={counterForm.name}
                  onChange={e => setCounterForm({...counterForm, name: e.target.value})}
                  className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-zinc-800 bg-transparent rounded-lg focus:outline-none dark:bg-zinc-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-500 dark:text-zinc-400 mb-1 font-semibold">Owner Name</label>
                  <input
                    type="text"
                    placeholder="Owner"
                    value={counterForm.owner}
                    onChange={e => setCounterForm({...counterForm, owner: e.target.value})}
                    className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-zinc-800 bg-transparent rounded-lg focus:outline-none dark:bg-zinc-900"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 dark:text-zinc-400 mb-1 font-semibold">Category</label>
                  <select
                    value={counterForm.category}
                    onChange={e => setCounterForm({...counterForm, category: e.target.value as any})}
                    className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-zinc-800 bg-transparent rounded-lg focus:outline-none dark:bg-zinc-900"
                  >
                    <option value="Supermarket">Supermarket</option>
                    <option value="Grocery">Grocery Store</option>
                    <option value="Pharmacy">Pharmacy</option>
                    <option value="Wholesale">Wholesale Club</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-500 dark:text-zinc-400 mb-1 font-semibold">Store Address</label>
                <input
                  type="text"
                  required
                  placeholder="450 10th St, San Francisco, CA"
                  value={counterForm.address}
                  onChange={e => setCounterForm({...counterForm, address: e.target.value})}
                  className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-zinc-800 bg-transparent rounded-lg focus:outline-none dark:bg-zinc-900"
                />
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 text-xs font-semibold">
              <button type="button" onClick={() => setQuickCounterModalOpen(false)} className="px-4 py-2 border border-slate-200 dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-800 rounded-lg text-slate-500">Cancel</button>
              <button type="submit" className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg shadow-md">Add Store</button>
            </div>
          </form>
        </div>
      )}

      {/* 3. Quick Employee Modal */}
      {quickEmployeeModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 dark:bg-zinc-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form onSubmit={handleQuickEmployeeSubmit} className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl shadow-2xl p-6 w-full max-w-md animate-scale-up">
            <h3 className="font-bold text-base text-slate-800 dark:text-zinc-200 mb-4">Onboard Sales Representative</h3>
            <div className="space-y-4 mb-6">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-500 dark:text-zinc-400 mb-1 font-semibold">Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. John Doe"
                    value={employeeForm.name}
                    onChange={e => setEmployeeForm({...employeeForm, name: e.target.value})}
                    className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-zinc-800 bg-transparent rounded-lg focus:outline-none dark:bg-zinc-900"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 dark:text-zinc-400 mb-1 font-semibold">Employee ID</label>
                  <input
                    type="text"
                    required
                    placeholder="EMP1024"
                    value={employeeForm.employeeId}
                    onChange={e => setEmployeeForm({...employeeForm, employeeId: e.target.value})}
                    className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-zinc-800 bg-transparent rounded-lg focus:outline-none dark:bg-zinc-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-500 dark:text-zinc-400 mb-1 font-semibold">Designation</label>
                <select
                  value={employeeForm.designation}
                  onChange={e => setEmployeeForm({...employeeForm, designation: e.target.value})}
                  className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-zinc-800 bg-transparent rounded-lg focus:outline-none dark:bg-zinc-900"
                >
                  <option value="Field Sales Representative">Field Sales Representative</option>
                  <option value="Senior Sales Executive">Senior Sales Executive</option>
                  <option value="Key Account Specialist">Key Account Specialist</option>
                  <option value="Territory Sales Manager">Territory Sales Manager</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-500 dark:text-zinc-400 mb-1 font-semibold">Supervisor</label>
                  <select
                    value={employeeForm.manager}
                    onChange={e => setEmployeeForm({...employeeForm, manager: e.target.value})}
                    className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-zinc-800 bg-transparent rounded-lg focus:outline-none dark:bg-zinc-900"
                  >
                    {MANAGERS.map(m => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-500 dark:text-zinc-400 mb-1 font-semibold">Assign Route</label>
                  <select
                    value={employeeForm.routeId}
                    onChange={e => setEmployeeForm({...employeeForm, routeId: e.target.value})}
                    className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-zinc-800 bg-transparent rounded-lg focus:outline-none dark:bg-zinc-900"
                  >
                    {routes.map(r => (
                      <option key={r.id} value={r.id}>{r.name}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 text-xs font-semibold">
              <button type="button" onClick={() => setQuickEmployeeModalOpen(false)} className="px-4 py-2 border border-slate-200 dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-800 rounded-lg text-slate-500">Cancel</button>
              <button type="submit" className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg shadow-md">Onboard Rep</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
