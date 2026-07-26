import { useMemo } from 'react';
import { 
  BarChart3, Percent 
} from 'lucide-react';
import { 
  ResponsiveContainer, AreaChart, Area, 
  XAxis, YAxis, CartesianGrid, Tooltip, 
  BarChart, Bar, Cell 
} from 'recharts';
import { useSalesStore } from '../store/store';
import { formatCurrency } from '../utils/helpers';

export default function Analytics() {
  const { orders, counters } = useSalesStore();

  // 1. Funnel data: Total assigned counters vs Checked In today vs Orders placed today
  const conversionFunnel = useMemo(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    const totalAssigned = counters.length;
    const checkedIn = counters.filter(c => c.lastVisitDate && c.lastVisitDate.startsWith(todayStr)).length;
    
    const todayOrders = orders.filter(o => o.date.startsWith(todayStr));
    const ordered = new Set(todayOrders.map(o => o.counterId)).size;

    return [
      { name: '1. Registered Outlets', Volume: totalAssigned },
      { name: '2. Checked In Today', Volume: checkedIn },
      { name: '3. Orders Secured', Volume: ordered }
    ];
  }, [counters, orders]);

  // 2. Best selling products list
  const bestSellers = useMemo(() => {
    const map = new Map<string, { name: string; qty: number; revenue: number }>();
    
    orders.forEach(ord => {
      ord.items.forEach(item => {
        const entry = map.get(item.productName) || { name: item.productName, qty: 0, revenue: 0 };
        entry.qty += item.quantity;
        entry.revenue += item.quantity * item.price;
        map.set(item.productName, entry);
      });
    });

    return Array.from(map.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);
  }, [orders]);

  const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#3b82f6', '#ec4899'];

  return (
    <div className="space-y-6 animate-fade-in font-sans">
      
      {/* Module Title */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-zinc-50">Analytics Board</h1>
        <p className="text-sm text-slate-500 dark:text-zinc-400">Track regional conversion ratios, product demand metrics, and field performance indexes.</p>
      </div>

      {/* Analytics widgets grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Conversion Funnel Area Chart */}
        <div className="lg:col-span-2 premium-card p-5 flex flex-col">
          <h3 className="text-sm font-semibold text-slate-800 dark:text-zinc-200 mb-6 flex items-center gap-1.5">
            <Percent className="w-4 h-4 text-emerald-500" /> Visit Conversion Funnel (Today)
          </h3>

          <div className="h-72 flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={conversionFunnel}>
                <defs>
                  <linearGradient id="colorFunnel" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" className="dark:hidden" />
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" className="hidden dark:block" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                <Tooltip />
                <Area type="monotone" dataKey="Volume" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#colorFunnel)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Best sellers list */}
        <div className="premium-card p-5">
          <h3 className="text-sm font-semibold text-slate-800 dark:text-zinc-200 mb-1">Product Demand</h3>
          <p className="text-xs text-slate-400 dark:text-zinc-500 mb-6">Top performing product stock items by total billing revenue</p>
          
          <div className="space-y-4">
            {bestSellers.map((item, index) => (
              <div key={item.name} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded bg-slate-100 dark:bg-zinc-800 text-[10px] font-bold flex items-center justify-center text-slate-500">
                    #{index + 1}
                  </span>
                  <div>
                    <h4 className="text-xs font-semibold text-slate-800 dark:text-zinc-250 truncate max-w-[150px]">{item.name}</h4>
                    <p className="text-[10px] text-slate-400">{item.qty} units dispatched</p>
                  </div>
                </div>
                <span className="text-xs font-bold text-slate-700 dark:text-zinc-300">
                  {formatCurrency(item.revenue)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Product Stock demand chart */}
      <div className="premium-card p-5">
        <h3 className="text-sm font-semibold text-slate-800 dark:text-zinc-200 mb-6 flex items-center gap-1.5">
          <BarChart3 className="w-4 h-4 text-brand-600" /> Stock Revenue Breakdown
        </h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={bestSellers}>
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={9} tickLine={false} />
              <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
              <Tooltip />
              <Bar dataKey="revenue" fill="#6366f1" radius={[4, 4, 0, 0]}>
                {bestSellers.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
