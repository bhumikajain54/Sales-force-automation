import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Play, Square, Clock, 
  Milestone, TrendingUp, ShieldAlert
} from 'lucide-react';
import { useSalesStore } from '../../store/store';
import { formatCurrency } from '../../utils/helpers';
import toast from 'react-hot-toast';

export default function Dashboard() {
  const { 
    executiveRepId, 
    employees, 
    counters, 
    orders, 
    isDayStarted, 
    dayStartTime, 
    startDay, 
    endDay,
    routes
  } = useSalesStore();

  const [simulatedAddress, setSimulatedAddress] = useState('Connaught Place Corporate Hub, New Delhi');
  const [simulatedBattery, setSimulatedBattery] = useState(94);
  const [currentTimeStr, setCurrentTimeStr] = useState('');

  const rep = employees.find(e => e.id === executiveRepId);

  // Update clock ticker
  useEffect(() => {
    const updateTime = () => {
      const date = new Date();
      setCurrentTimeStr(date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  if (!rep) return null;

  // Calculate representative metrics
  const repRoute = routes.find(r => r.employeeId === rep.id);
  const assignedCounterIds = repRoute ? repRoute.counterIds : [];
  const totalAssigned = assignedCounterIds.length;
  
  const todayStr = new Date().toISOString().split('T')[0];
  const completedVisits = counters.filter(c => 
    assignedCounterIds.includes(c.id) && 
    c.lastVisitDate === todayStr && 
    c.lastVisitedBy === rep.id
  ).length;

  const pendingVisits = totalAssigned - completedVisits;

  const repOrders = orders.filter(o => 
    o.employeeId === rep.id && 
    o.date === todayStr
  );
  
  const ordersCount = repOrders.length;
  const ordersRevenue = repOrders.reduce((acc, o) => acc + o.totalAmount, 0);

  const handleStartDayClick = () => {
    startDay(simulatedBattery, simulatedAddress);
    toast.success('Workday check-in recorded successfully!');
  };

  const handleEndDayClick = () => {
    endDay();
    toast.success('Workday ended. Logged check-out.');
  };

  return (
    <div className="space-y-6 max-w-lg mx-auto">
      
      {/* Greetings Header */}
      <div className="flex justify-between items-start">
        <div className="space-y-0.5">
          <h2 className="text-xl font-extrabold text-slate-800 dark:text-zinc-50 tracking-tight">
            Hi, {rep.name}!
          </h2>
          <p className="text-[11px] font-semibold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">
            ID: {rep.id} • {rep.designation}
          </p>
        </div>
        <div className="text-right">
          <span className="text-xs font-bold text-slate-700 dark:text-zinc-300 block">{currentTimeStr}</span>
          <span className="text-[10px] text-slate-400 dark:text-zinc-500 font-semibold">{new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</span>
        </div>
      </div>

      {/* Workday check-in card */}
      <div className="premium-card p-5 relative overflow-hidden bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800">
        {!isDayStarted ? (
          <div className="space-y-4">
            <div className="flex gap-3">
              <div className="p-3 bg-rose-50 dark:bg-rose-950/20 text-rose-500 rounded-xl h-11 w-11 flex items-center justify-center shrink-0">
                <Clock className="w-5.5 h-5.5 animate-pulse" />
              </div>
              <div className="text-left space-y-0.5">
                <h4 className="text-sm font-bold text-slate-800 dark:text-zinc-100">Workday Not Started</h4>
                <p className="text-xs text-slate-500 dark:text-zinc-400">Please start your workday to enable geofenced check-ins and order placement.</p>
              </div>
            </div>

            {/* Simulation parameters */}
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-zinc-850/50 space-y-2 border border-slate-100 dark:border-zinc-800/40">
              <h5 className="text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">Simulated Hardware Telemetry</h5>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <label className="block text-[10px] text-slate-400 dark:text-zinc-500 font-bold mb-0.5">Mock Location</label>
                  <input 
                    type="text" 
                    value={simulatedAddress} 
                    onChange={e => setSimulatedAddress(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-lg text-slate-700 dark:text-zinc-200 font-medium"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 dark:text-zinc-500 font-bold mb-0.5">Mock Battery %</label>
                  <input 
                    type="number" 
                    value={simulatedBattery} 
                    onChange={e => setSimulatedBattery(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-lg text-slate-700 dark:text-zinc-200 font-medium"
                  />
                </div>
              </div>
            </div>

            <button
              onClick={handleStartDayClick}
              className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-xl shadow-lg hover:shadow-indigo-500/20 transition-all border border-indigo-500 active:scale-[0.99] cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Start Day & Stream GPS</span>
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex gap-3">
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-500 rounded-xl h-11 w-11 flex items-center justify-center shrink-0">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                </span>
              </div>
              <div className="text-left space-y-0.5">
                <h4 className="text-sm font-bold text-slate-800 dark:text-zinc-100">Workday Active</h4>
                <p className="text-xs text-slate-500 dark:text-zinc-400">GPS location is streaming. Telemetry updates logged every 10 seconds.</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 dark:bg-zinc-850/50 rounded-xl border border-slate-100 dark:border-zinc-800/40 text-left">
              <div>
                <span className="block text-[10px] text-slate-400 dark:text-zinc-500 font-bold uppercase tracking-wider">Start Time</span>
                <span className="text-sm font-bold text-slate-800 dark:text-zinc-100">{dayStartTime}</span>
              </div>
              <div>
                <span className="block text-[10px] text-slate-400 dark:text-zinc-500 font-bold uppercase tracking-wider">GPS Signal</span>
                <span className="text-sm font-bold text-slate-800 dark:text-zinc-100">Strong (±4m)</span>
              </div>
            </div>

            <button
              onClick={handleEndDayClick}
              className="w-full flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-900 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-white font-bold py-3 px-4 rounded-xl shadow-md transition-all active:scale-[0.99] cursor-pointer"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
              <span>End Day (Log Checkout)</span>
            </button>
          </div>
        )}
      </div>

      {/* Metrics Summary Grid */}
      <div className="space-y-2 text-left">
        <h3 className="text-xs font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-widest pl-1">Today's Progress Summary</h3>
        <div className="grid grid-cols-2 gap-3">
          <div className="premium-card p-3.5 bg-white dark:bg-zinc-900">
            <span className="text-[10px] text-slate-400 dark:text-zinc-500 font-bold uppercase tracking-wider">Route Coverage</span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-xl font-extrabold text-slate-800 dark:text-zinc-150">{completedVisits} / {totalAssigned}</span>
              <span className="text-[10px] font-bold text-emerald-500">Stops</span>
            </div>
            <div className="w-full bg-slate-100 dark:bg-zinc-800 h-1.5 rounded-full mt-2.5 overflow-hidden">
              <div 
                className="bg-indigo-600 h-full rounded-full transition-all duration-500" 
                style={{ width: `${totalAssigned > 0 ? (completedVisits / totalAssigned) * 100 : 0}%` }}
              />
            </div>
          </div>

          <div className="premium-card p-3.5 bg-white dark:bg-zinc-900">
            <span className="text-[10px] text-slate-400 dark:text-zinc-500 font-bold uppercase tracking-wider">Orders Generated</span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-xl font-extrabold text-slate-800 dark:text-zinc-150">{ordersCount}</span>
              <span className="text-[10px] font-bold text-slate-400 dark:text-zinc-500">Checkouts</span>
            </div>
            <p className="text-[10px] text-indigo-500 font-semibold mt-2.5">{formatCurrency(ordersRevenue)} total value</p>
          </div>

          <div className="premium-card p-3.5 bg-white dark:bg-zinc-900">
            <span className="text-[10px] text-slate-400 dark:text-zinc-500 font-bold uppercase tracking-wider">Remaining Visits</span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-xl font-extrabold text-slate-800 dark:text-zinc-150">{pendingVisits}</span>
              <span className="text-[10px] font-bold text-amber-500">Pending</span>
            </div>
            <p className="text-[10px] text-slate-400 dark:text-zinc-500 mt-2.5">Target visit expected today</p>
          </div>

          <div className="premium-card p-3.5 bg-white dark:bg-zinc-900">
            <span className="text-[10px] text-slate-400 dark:text-zinc-500 font-bold uppercase tracking-wider">Mileage Travelled</span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-xl font-extrabold text-slate-800 dark:text-zinc-150">{isDayStarted ? '14.2' : '0.0'}</span>
              <span className="text-[10px] font-bold text-indigo-500">km</span>
            </div>
            <p className="text-[10px] text-slate-400 dark:text-zinc-500 mt-2.5">Simulated geofence transit</p>
          </div>
        </div>
      </div>

      {/* Quick Action Navigation Buttons */}
      <div className="space-y-2 text-left">
        <h3 className="text-xs font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-widest pl-1">Quick Actions</h3>
        <div className="grid grid-cols-2 gap-3">
          <Link 
            to="/executive/route"
            className="flex items-center gap-3 p-3 bg-white hover:bg-slate-50 dark:bg-zinc-900 dark:hover:bg-zinc-850/60 rounded-xl border border-slate-100 dark:border-zinc-800 transition-all text-left"
          >
            <div className="p-2 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-500 rounded-lg">
              <Milestone className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-xs font-bold text-slate-700 dark:text-zinc-200">Routes Planner</span>
              <span className="text-[10px] text-slate-400 dark:text-zinc-500">Open map itinerary</span>
            </div>
          </Link>

          <Link 
            to="/executive/attendance"
            className="flex items-center gap-3 p-3 bg-white hover:bg-slate-50 dark:bg-zinc-900 dark:hover:bg-zinc-850/60 rounded-xl border border-slate-100 dark:border-zinc-800 transition-all text-left"
          >
            <div className="p-2 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-500 rounded-lg">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-xs font-bold text-slate-700 dark:text-zinc-200">Attendance Log</span>
              <span className="text-[10px] text-slate-400 dark:text-zinc-500">Check shifts ledger</span>
            </div>
          </Link>

          <Link 
            to="/executive/performance"
            className="flex items-center gap-3 p-3 bg-white hover:bg-slate-50 dark:bg-zinc-900 dark:hover:bg-zinc-850/60 rounded-xl border border-slate-100 dark:border-zinc-800 transition-all text-left"
          >
            <div className="p-2 bg-amber-50 dark:bg-amber-950/20 text-amber-500 rounded-lg">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-xs font-bold text-slate-700 dark:text-zinc-200">My Badges</span>
              <span className="text-[10px] text-slate-400 dark:text-zinc-500">View leaderboards</span>
            </div>
          </Link>

          <button 
            onClick={() => toast.success('Mock emergency alarm sent to your Supervisor!')}
            className="flex items-center gap-3 p-3 bg-white hover:bg-slate-50 dark:bg-zinc-900 dark:hover:bg-zinc-850/60 rounded-xl border border-slate-100 dark:border-zinc-800 transition-all text-left cursor-pointer"
          >
            <div className="p-2 bg-rose-50 dark:bg-rose-950/20 text-rose-500 rounded-lg">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-xs font-bold text-slate-700 dark:text-zinc-200">Emergency SOS</span>
              <span className="text-[10px] text-slate-400 dark:text-zinc-500">Broadcast alert log</span>
            </div>
          </button>
        </div>
      </div>

    </div>
  );
}
