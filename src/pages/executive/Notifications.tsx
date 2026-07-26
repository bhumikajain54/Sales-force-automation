import { useState } from 'react';
import { 
  Bell, Check, Trash2, IndianRupee, 
  MapPin, Settings as SetIcon, ArrowLeft 
} from 'lucide-react';
import { useNotificationStore } from '../../store/notificationStore';
import { Link } from 'react-router-dom';

export default function Notifications() {
  const { 
    notifications, 
    markAsRead, 
    markAllAsRead, 
    clearNotifications 
  } = useNotificationStore();

  const [activeFilter, setActiveFilter] = useState<'All' | 'Billing' | 'Geofence' | 'System'>('All');

  const filteredNotifs = notifications.filter(n => {
    if (activeFilter === 'All') return true;
    return n.category === activeFilter;
  });

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Billing': return <IndianRupee className="w-4 h-4 text-emerald-500" />;
      case 'Geofence': return <MapPin className="w-4 h-4 text-rose-500" />;
      case 'System': return <SetIcon className="w-4 h-4 text-indigo-500" />;
      default: return <Bell className="w-4 h-4 text-slate-400" />;
    }
  };

  const getCategoryStyles = (category: string) => {
    switch (category) {
      case 'Billing': return 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400';
      case 'Geofence': return 'bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400';
      case 'System': return 'bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400';
      default: return 'bg-slate-50 dark:bg-zinc-800 text-slate-500';
    }
  };

  return (
    <div className="space-y-4 max-w-lg mx-auto text-left pb-16">
      
      {/* Return to Dashboard */}
      <Link to="/executive" className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-zinc-200">
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Home</span>
      </Link>

      <div className="flex justify-between items-center shrink-0">
        <div className="space-y-0.5">
          <h3 className="text-base font-extrabold text-slate-800 dark:text-zinc-50">Notifications</h3>
          <p className="text-[10px] text-slate-400 dark:text-zinc-500 font-semibold uppercase tracking-wider">Alert Center Feed</p>
        </div>
        
        {/* Actions */}
        <div className="flex gap-2 text-xs">
          <button
            onClick={markAllAsRead}
            className="flex items-center gap-1 py-1.5 px-2.5 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl font-bold text-slate-600 dark:text-zinc-300 shadow-sm cursor-pointer"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Read All</span>
          </button>
          <button
            onClick={clearNotifications}
            className="flex items-center gap-1 py-1.5 px-2.5 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/10 dark:hover:bg-rose-950/20 border border-rose-100 dark:border-rose-900/40 rounded-xl font-bold text-rose-600 dark:text-rose-400 shadow-sm cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-1.5 bg-slate-100 dark:bg-zinc-850 p-1 border border-slate-200 dark:border-zinc-800 rounded-lg select-none text-[10px] font-bold tracking-wider uppercase">
        {['All', 'Billing', 'Geofence', 'System'].map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveFilter(cat as any)}
            className={`flex-1 text-center py-1.5 rounded-md transition-all ${
              activeFilter === cat 
                ? 'bg-white dark:bg-zinc-750 text-slate-800 dark:text-white shadow-sm' 
                : 'text-slate-500 hover:text-slate-700 dark:text-zinc-400 dark:hover:text-zinc-300'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Notification items */}
      <div className="space-y-2">
        {filteredNotifs.length === 0 ? (
          <div className="premium-card p-8 text-center text-slate-400 dark:text-zinc-500 bg-white dark:bg-zinc-900 border border-slate-150 dark:border-zinc-800">
            <Bell className="w-10 h-10 mx-auto opacity-45 mb-2" />
            <p className="text-xs font-bold">No active notifications found in this category.</p>
          </div>
        ) : (
          filteredNotifs.map((item) => (
            <div
              key={item.id}
              onClick={() => markAsRead(item.id)}
              className={`premium-card p-4 bg-white dark:bg-zinc-900 border transition-all cursor-pointer relative ${
                item.status === 'Unread'
                  ? 'border-l-4 border-l-indigo-600 border-slate-100 dark:border-zinc-800'
                  : 'border-slate-100 dark:border-zinc-800/60 opacity-80'
              }`}
            >
              <div className="flex gap-3">
                <div className={`p-2 rounded-xl shrink-0 h-9 w-9 flex items-center justify-center ${getCategoryStyles(item.category)}`}>
                  {getCategoryIcon(item.category)}
                </div>
                <div className="flex-1 space-y-0.5 text-left">
                  <div className="flex justify-between items-baseline gap-2">
                    <h5 className="font-extrabold text-slate-800 dark:text-zinc-150 leading-tight">
                      {item.title}
                    </h5>
                    <span className="text-[9px] text-slate-400 dark:text-zinc-500 font-semibold shrink-0">
                      {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-slate-500 dark:text-zinc-400 text-xs leading-relaxed">{item.message}</p>
                </div>
              </div>

              {/* Unread indicator dot */}
              {item.status === 'Unread' && (
                <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-indigo-600 rounded-full shrink-0" />
              )}
            </div>
          ))
        )}
      </div>

    </div>
  );
}
