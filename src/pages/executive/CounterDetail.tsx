import { useParams, Link } from 'react-router-dom';
import { 
  ArrowLeft, Store, MapPin, Phone, 
  IndianRupee, CheckCircle2, Navigation
} from 'lucide-react';
import { useSalesStore } from '../../store/store';
import { formatCurrency } from '../../utils/helpers';
import toast from 'react-hot-toast';

export default function CounterDetail() {
  const { id } = useParams<{ id: string }>();
  const { counters, employees, executiveRepId, orders, isDayStarted } = useSalesStore();

  const counter = counters.find(c => c.id === id);
  const rep = employees.find(e => e.id === executiveRepId);

  if (!counter) {
    return (
      <div className="text-center p-6 space-y-4 max-w-lg mx-auto">
        <h3 className="text-sm font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-widest">Counter Not Found</h3>
        <Link to="/executive/route" className="inline-block bg-indigo-600 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-md">
          Back to Routes
        </Link>
      </div>
    );
  }

  const todayStr = new Date().toISOString().split('T')[0];
  const isVisitedToday = counter.lastVisitDate === todayStr && counter.lastVisitedBy === executiveRepId;

  // Calculate distance
  const getDistanceStr = () => {
    if (!rep) return 'Calculating...';
    const dLat = counter.lat - rep.lat;
    const dLng = counter.lng - rep.lng;
    const distanceDegrees = Math.sqrt(dLat * dLat + dLng * dLng);
    const distanceKm = Math.round(distanceDegrees * 111.32 * 10) / 10;
    return `${distanceKm} km away`;
  };

  const handleCall = () => {
    toast.success(`Dialer initiated: Mock call to ${counter.owner} (${counter.phone})`);
  };

  const handleNavigate = () => {
    toast.success(`Mock navigation layout: Heading to ${counter.address}`);
  };

  // Previous Orders
  const counterOrders = orders.filter(o => o.counterId === counter.id).slice(0, 3);

  return (
    <div className="space-y-5 max-w-lg mx-auto text-left">
      
      {/* Navigation back */}
      <Link to="/executive/route" className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-zinc-200">
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Daily Route</span>
      </Link>

      {/* Profile Header Card */}
      <div className="premium-card p-5 bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800">
        <div className="flex justify-between items-start gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3.5 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 rounded-2xl">
              <Store className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-800 dark:text-zinc-50 leading-tight">{counter.name}</h3>
              <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">{counter.category} • ID: {counter.id}</p>
            </div>
          </div>
          {isVisitedToday && (
            <span className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 rounded-full text-[10px] font-bold border border-emerald-200/50">
              <CheckCircle2 className="w-3.5 h-3.5 fill-current" />
              <span>Visited</span>
            </span>
          )}
        </div>

        {/* Quick contact / map buttons */}
        <div className="grid grid-cols-2 gap-3 mt-5">
          <button 
            onClick={handleCall}
            className="flex items-center justify-center gap-2 py-2 px-3 bg-slate-50 hover:bg-slate-100 dark:bg-zinc-850 dark:hover:bg-zinc-800 border border-slate-200 dark:border-zinc-800 rounded-xl text-xs font-bold text-slate-700 dark:text-zinc-200 cursor-pointer"
          >
            <Phone className="w-4 h-4 text-slate-500 dark:text-zinc-400" />
            <span>Call Owner</span>
          </button>
          <button 
            onClick={handleNavigate}
            className="flex items-center justify-center gap-2 py-2 px-3 bg-slate-50 hover:bg-slate-100 dark:bg-zinc-850 dark:hover:bg-zinc-800 border border-slate-200 dark:border-zinc-800 rounded-xl text-xs font-bold text-slate-700 dark:text-zinc-200 cursor-pointer"
          >
            <Navigation className="w-4 h-4 text-slate-500 dark:text-zinc-400" />
            <span>Get Directions</span>
          </button>
        </div>
      </div>

      {/* Details layout */}
      <div className="grid grid-cols-2 gap-3">
        {/* Outstanding credit balance */}
        <div className="premium-card p-4 bg-white dark:bg-zinc-900">
          <span className="text-[10px] text-slate-400 dark:text-zinc-500 font-bold uppercase tracking-wider block">Outstanding Account</span>
          <div className="flex items-baseline gap-1 mt-1.5">
            <IndianRupee className="w-4 h-4 text-rose-500 shrink-0 self-center" />
            <span className="text-lg font-extrabold text-slate-800 dark:text-zinc-150">
              {formatCurrency(counter.id === 'ctr-0' ? 24500 : counter.id === 'ctr-2' ? 14200 : 0).replace(/[^\d,.-]/g, '')}
            </span>
          </div>
          <p className="text-[9px] text-slate-400 dark:text-zinc-500 mt-2 font-medium">Due period: 15 Days</p>
        </div>

        {/* GPS location diagnostics */}
        <div className="premium-card p-4 bg-white dark:bg-zinc-900">
          <span className="text-[10px] text-slate-400 dark:text-zinc-500 font-bold uppercase tracking-wider block">Fencing Distance</span>
          <div className="flex items-baseline gap-1.5 mt-1.5">
            <MapPin className="w-4.5 h-4.5 text-indigo-500 shrink-0 self-center" />
            <span className="text-sm font-extrabold text-slate-800 dark:text-zinc-150">{getDistanceStr()}</span>
          </div>
          <p className="text-[9px] text-slate-400 dark:text-zinc-500 mt-2 font-medium">Geofence radius: 80m allowed</p>
        </div>
      </div>

      {/* Action visit block */}
      <div className="premium-card p-5 bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 text-center">
        {isVisitedToday ? (
          <div className="space-y-3">
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              You checked in here today. You can place additional orders or update checkout details if needed.
            </p>
            <div className="flex gap-2">
              <Link 
                to={`/executive/order/${counter.id}`}
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-2.5 px-4 rounded-xl shadow-md border border-indigo-500 text-center"
              >
                Place Another Order
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-slate-800 dark:text-zinc-150">Ready to start counter audit?</h4>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              System will verify your physical GPS location to ensure you are at the outlet before unlocking order forms.
            </p>
            {isDayStarted ? (
              <Link
                to={`/executive/checkin/${counter.id}`}
                className="w-full inline-block bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-3 px-4 rounded-xl shadow-lg hover:shadow-indigo-500/20 transition-all border border-indigo-500"
              >
                Check-In & Perform Visit
              </Link>
            ) : (
              <div className="p-3 bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 rounded-xl text-xs font-semibold text-center border border-amber-200/50">
                You must "Start Day" from the Dashboard before checking in.
              </div>
            )}
          </div>
        )}
      </div>

      {/* Roster profiles */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-widest pl-1">Store Profile Details</h3>
        
        {/* Info ledger */}
        <div className="bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 rounded-2xl p-4 space-y-3 text-xs">
          <div className="flex justify-between items-center py-1.5 border-b border-slate-100 dark:border-zinc-800/80">
            <span className="text-slate-400 dark:text-zinc-500 font-bold uppercase tracking-wider text-[9px]">Contact Owner</span>
            <span className="font-bold text-slate-700 dark:text-zinc-200">{counter.owner}</span>
          </div>
          <div className="flex justify-between items-center py-1.5 border-b border-slate-100 dark:border-zinc-800/80">
            <span className="text-slate-400 dark:text-zinc-500 font-bold uppercase tracking-wider text-[9px]">Registered Phone</span>
            <span className="font-bold text-slate-700 dark:text-zinc-200">{counter.phone}</span>
          </div>
          <div className="flex justify-between items-start py-1.5 border-b border-slate-100 dark:border-zinc-800/80">
            <span className="text-slate-400 dark:text-zinc-500 font-bold uppercase tracking-wider text-[9px] shrink-0 mt-0.5">Physical Address</span>
            <span className="font-bold text-slate-700 dark:text-zinc-200 text-right truncate max-w-[200px]">{counter.address}</span>
          </div>
          <div className="flex justify-between items-center py-1.5">
            <span className="text-slate-400 dark:text-zinc-500 font-bold uppercase tracking-wider text-[9px]">Total Store Sales</span>
            <span className="font-bold text-emerald-500">{formatCurrency(counter.totalRevenue)}</span>
          </div>
        </div>
      </div>

      {/* Historical orders */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-widest pl-1">Recent Checkout Orders</h3>
        <div className="space-y-2">
          {counterOrders.length === 0 ? (
            <div className="p-4 text-center text-xs text-slate-400 dark:text-zinc-600 bg-white dark:bg-zinc-900 rounded-xl border border-slate-100 dark:border-zinc-800">
              No recent orders logged at this counter.
            </div>
          ) : (
            counterOrders.map(order => (
              <div key={order.id} className="flex justify-between items-center p-3 bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 rounded-xl text-xs">
                <div className="space-y-0.5">
                  <span className="font-bold text-slate-700 dark:text-zinc-200">{order.invoiceNumber}</span>
                  <span className="block text-[10px] text-slate-400 dark:text-zinc-500">{order.date}</span>
                </div>
                <div className="text-right">
                  <span className="font-extrabold text-slate-800 dark:text-zinc-150 block">{formatCurrency(order.totalAmount)}</span>
                  <span className={`inline-block px-1 rounded-full text-[9px] font-bold ${
                    order.status === 'Approved' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                  }`}>{order.status}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

    </div>
  );
}
