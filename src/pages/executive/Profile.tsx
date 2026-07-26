import { useNavigate } from 'react-router-dom';
import { 
  Mail, Phone, Heart, 
  LogOut, Lock, Sun, Moon, ArrowRight
} from 'lucide-react';
import { useSalesStore } from '../../store/store';
import { useThemeStore } from '../../store/themeStore';
import toast from 'react-hot-toast';

export default function Profile() {
  const navigate = useNavigate();
  const { executiveRepId, employees, executiveLogout } = useSalesStore();
  const { theme, toggleTheme } = useThemeStore();

  const rep = employees.find(e => e.id === executiveRepId);

  const handleLogoutClick = () => {
    executiveLogout();
    toast.success('Logged out successfully.');
    navigate('/login');
  };

  const handleChangePassword = () => {
    toast.success('Mock change-password flow loaded. Security prompt sent!');
  };

  if (!rep) return null;

  return (
    <div className="space-y-5 max-w-lg mx-auto text-left pb-16">
      
      <div className="flex justify-between items-center shrink-0">
        <div className="space-y-0.5">
          <h3 className="text-base font-extrabold text-slate-800 dark:text-zinc-50">My Profile</h3>
          <p className="text-[10px] text-slate-400 dark:text-zinc-500 font-semibold uppercase tracking-wider">Account Credentials</p>
        </div>
      </div>

      {/* Main Avatar Card */}
      <div className="premium-card p-5 bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 flex items-center gap-4">
        <img 
          src={rep.photo || "https://images.unsplash.com/photo-1566492031773-4f4e44671857?w=150&auto=format&fit=crop&q=80"}
          alt="Rep Profile"
          className="w-16 h-16 rounded-full object-cover border border-slate-200 dark:border-zinc-700 shadow-md shrink-0"
        />
        <div className="space-y-1 overflow-hidden">
          <h3 className="text-base font-extrabold text-slate-800 dark:text-zinc-150 leading-none truncate">{rep.name}</h3>
          <p className="text-xs text-indigo-600 dark:text-indigo-400 font-bold tracking-tight">{rep.designation}</p>
          <span className="text-[10px] text-slate-400 dark:text-zinc-500 font-semibold uppercase tracking-wider block">ID: {rep.id}</span>
        </div>
      </div>

      {/* Contact Details */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-widest pl-1">Personal Registry</h3>
        
        <div className="bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 rounded-2xl p-4 space-y-3 text-xs shadow-sm">
          <div className="flex items-center gap-3 py-1.5 border-b border-slate-100 dark:border-zinc-800/80">
            <Mail className="w-4 h-4 text-slate-400 dark:text-zinc-500 shrink-0" />
            <div className="overflow-hidden">
              <span className="text-[9px] text-slate-400 dark:text-zinc-500 font-bold uppercase tracking-wider block">Registered Email</span>
              <span className="font-bold text-slate-700 dark:text-zinc-200 truncate block">{rep.email}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 py-1.5 border-b border-slate-100 dark:border-zinc-800/80">
            <Phone className="w-4 h-4 text-slate-400 dark:text-zinc-500 shrink-0" />
            <div>
              <span className="text-[9px] text-slate-400 dark:text-zinc-500 font-bold uppercase tracking-wider block">Work Mobile</span>
              <span className="font-bold text-slate-700 dark:text-zinc-200">{rep.phone}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 py-1.5">
            <Heart className="w-4 h-4 text-rose-500 shrink-0" />
            <div>
              <span className="text-[9px] text-slate-400 dark:text-zinc-500 font-bold uppercase tracking-wider block">Emergency Guardian</span>
              <span className="font-bold text-slate-700 dark:text-zinc-200">Wife • +1 (555) 987-6543</span>
            </div>
          </div>
        </div>
      </div>

      {/* Reporting Lines */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-widest pl-1">Reporting Structure</h3>
        
        <div className="bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 rounded-2xl p-4 space-y-3 text-xs shadow-sm">
          <div className="flex justify-between items-center py-1">
            <span className="text-slate-400 dark:text-zinc-500 font-bold uppercase tracking-wider text-[9px]">Supervisor</span>
            <span className="font-bold text-slate-700 dark:text-zinc-200">{rep.manager}</span>
          </div>
          <div className="flex justify-between items-center py-1">
            <span className="text-slate-400 dark:text-zinc-500 font-bold uppercase tracking-wider text-[9px]">Branch Office</span>
            <span className="font-bold text-slate-700 dark:text-zinc-200">San Francisco Branch Hub</span>
          </div>
        </div>
      </div>

      {/* Settings Options */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-widest pl-1">Device & Portal Controls</h3>
        
        <div className="bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 rounded-2xl p-2.5 space-y-1 shadow-sm">
          
          <button
            onClick={toggleTheme}
            className="w-full flex items-center justify-between p-2.5 hover:bg-slate-50 dark:hover:bg-zinc-850/50 rounded-xl text-xs font-bold text-slate-700 dark:text-zinc-300 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-slate-400" />}
              <span>Toggle Color Theme</span>
            </div>
            <span className="text-[10px] text-slate-400 font-semibold">{theme === 'dark' ? 'Dark Mode' : 'Light Mode'}</span>
          </button>

          <button
            onClick={handleChangePassword}
            className="w-full flex items-center justify-between p-2.5 hover:bg-slate-50 dark:hover:bg-zinc-850/50 rounded-xl text-xs font-bold text-slate-700 dark:text-zinc-300 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <Lock className="w-4 h-4 text-slate-400" />
              <span>Change Security PIN</span>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400" />
          </button>

          <button
            onClick={handleLogoutClick}
            className="w-full flex items-center justify-between p-2.5 hover:bg-rose-50/50 dark:hover:bg-rose-950/10 rounded-xl text-xs font-bold text-rose-500 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <LogOut className="w-4 h-4" />
              <span>Secure Log Out</span>
            </div>
            <ArrowRight className="w-4 h-4" />
          </button>

        </div>
      </div>

    </div>
  );
}
