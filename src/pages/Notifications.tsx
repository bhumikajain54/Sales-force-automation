import { useState, useMemo } from 'react';
import { 
  CheckCircle2, Trash2, 
  MapPin, ShoppingCart, UserCheck, Settings as SetIcon 
} from 'lucide-react';
import { useNotificationStore } from '../store/notificationStore';
import toast from 'react-hot-toast';

export default function Notifications() {
  const { notifications, markAsRead, markAllAsRead, clearNotifications } = useNotificationStore();

  const [activeTab, setActiveTab] = useState<'unread' | 'all'>('unread');
  const [categoryFilter, setCategoryFilter] = useState<'All' | 'GPS' | 'Order' | 'Attendance' | 'System'>('All');

  // Filter list
  const filteredNotifications = useMemo(() => {
    return notifications.filter(notif => {
      const matchesTab = activeTab === 'all' || notif.status === 'Unread';
      const matchesCategory = categoryFilter === 'All' || notif.category === categoryFilter;
      return matchesTab && matchesCategory;
    });
  }, [notifications, activeTab, categoryFilter]);

  const handleMarkRead = (id: string) => {
    markAsRead(id);
    toast.success("Notification marked as read");
  };

  const handleMarkAllRead = () => {
    markAllAsRead();
    toast.success("All notifications marked as read");
  };

  const handleClearAll = () => {
    clearNotifications();
    toast.error("Notification inbox cleared");
  };

  return (
    <div className="space-y-6 animate-fade-in font-sans">
      
      {/* Module Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-zinc-50">Notification Logs</h1>
          <p className="text-sm text-slate-500 dark:text-zinc-400">Track geofencing breaches, billing confirmations, and biometric device registrations.</p>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold select-none">
          <button 
            onClick={handleMarkAllRead}
            className="flex items-center gap-1 px-3 py-2 border border-slate-200 dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-800 rounded-lg text-slate-600 dark:text-zinc-300"
          >
            <CheckCircle2 className="w-3.5 h-3.5" /> Mark all read
          </button>
          <button 
            onClick={handleClearAll}
            className="flex items-center gap-1 px-3 py-2 border border-rose-200 hover:bg-rose-50 text-rose-600 rounded-lg"
          >
            <Trash2 className="w-3.5 h-3.5" /> Clear Logs
          </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 items-start">
        
        {/* CATEGORY SELECTOR */}
        <div className="w-full lg:w-[25%] premium-card p-5 space-y-4 shrink-0">
          <div>
            <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500 mb-3">Status Filter</h4>
            <div className="flex flex-col gap-1 text-xs font-semibold text-slate-500">
              <button 
                onClick={() => setActiveTab('unread')}
                className={`text-left px-3 py-2 rounded-lg transition-all ${
                  activeTab === 'unread' ? 'bg-brand-50 text-brand-650 dark:bg-brand-950/20' : 'hover:bg-slate-50'
                }`}
              >
                Unread Alerts
              </button>
              <button 
                onClick={() => setActiveTab('all')}
                className={`text-left px-3 py-2 rounded-lg transition-all ${
                  activeTab === 'all' ? 'bg-brand-50 text-brand-650 dark:bg-brand-950/20' : 'hover:bg-slate-50'
                }`}
              >
                All Archive Logs
              </button>
            </div>
          </div>

          <div className="h-px bg-slate-150 dark:bg-zinc-800" />

          <div>
            <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500 mb-3">Filter by Category</h4>
            <div className="flex flex-wrap gap-1">
              {(['All', 'GPS', 'Order', 'Attendance', 'System'] as const).map(cat => (
                <button
                  key={cat}
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-2.5 py-1 text-[10px] font-bold rounded-md border transition-all ${
                    categoryFilter === cat 
                      ? 'bg-slate-800 text-white border-slate-800 dark:bg-zinc-700 dark:border-zinc-650' 
                      : 'border-slate-200 dark:border-zinc-800 text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* LOGS LIST */}
        <div className="w-full lg:w-[75%] premium-card p-5 space-y-3">
          <h3 className="text-sm font-semibold text-slate-800 dark:text-zinc-200 mb-4">Inbox Messages</h3>
          
          <div className="space-y-3">
            {filteredNotifications.map(notif => {
              const Icon = 
                notif.category === 'GPS' ? MapPin :
                notif.category === 'Order' ? ShoppingCart :
                notif.category === 'Attendance' ? UserCheck : SetIcon;

              return (
                <div 
                  key={notif.id}
                  onClick={() => notif.status === 'Unread' && handleMarkRead(notif.id)}
                  className={`p-4 rounded-xl border transition-all flex items-start justify-between gap-4 text-xs ${
                    notif.status === 'Unread' 
                      ? 'border-brand-100 bg-brand-50/5 dark:border-brand-950/20 hover:border-brand-200 cursor-pointer' 
                      : 'border-slate-100 dark:border-zinc-850 bg-white dark:bg-zinc-900/50'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                      notif.category === 'GPS' ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/20' :
                      notif.category === 'Order' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20' :
                      notif.category === 'Attendance' ? 'bg-amber-50 text-amber-600 dark:bg-amber-950/20' : 'bg-slate-100 text-slate-600'
                    }`}>
                      <Icon className="w-4 h-4" />
                    </span>
                    
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="font-bold text-slate-800 dark:text-zinc-250">{notif.title}</span>
                        <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold ${
                          notif.priority === 'High' ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-450' : 'bg-slate-100 text-slate-600'
                        }`}>
                          {notif.priority}
                        </span>
                      </div>
                      <p className="text-slate-500 dark:text-zinc-400 font-medium mb-1">{notif.message}</p>
                      <span className="text-[10px] text-slate-400 block font-semibold">
                        {new Date(notif.timestamp).toLocaleString()}
                      </span>
                    </div>
                  </div>

                  {notif.status === 'Unread' && (
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        handleMarkRead(notif.id);
                      }}
                      className="text-[10px] font-bold text-brand-600 hover:underline shrink-0"
                    >
                      Mark read
                    </button>
                  )}
                </div>
              );
            })}

            {filteredNotifications.length === 0 && (
              <div className="text-center text-slate-400 dark:text-zinc-600 py-12 text-xs">
                Inbox empty. No notifications fit these filters.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
