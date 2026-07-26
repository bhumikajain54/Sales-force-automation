import { 
  Award, TrendingUp, IndianRupee, Zap, Clock, ShieldCheck
} from 'lucide-react';
import { formatCurrency } from '../../utils/helpers';

interface LeaderEntry {
  name: string;
  score: number;
  revenue: number;
  coverage: string;
}

const LEADERBOARD: LeaderEntry[] = [
  { name: 'Aarav Sharma', score: 98, revenue: 154300, coverage: '100%' },
  { name: 'Priya Patel', score: 95, revenue: 124000, coverage: '98%' },
  { name: 'Sanjay Singh', score: 91, revenue: 102000, coverage: '95%' },
  { name: 'You (Representative)', score: 88, revenue: 98100, coverage: '92%' },
  { name: 'Anjali Gupta', score: 84, revenue: 84000, coverage: '88%' }
];

export default function Performance() {

  return (
    <div className="space-y-5 max-w-lg mx-auto text-left pb-16">
      
      <div className="flex justify-between items-center shrink-0">
        <div className="space-y-0.5">
          <h3 className="text-base font-extrabold text-slate-800 dark:text-zinc-50">My Performance</h3>
          <p className="text-[10px] text-slate-400 dark:text-zinc-500 font-semibold uppercase tracking-wider">Rankings & Achievements</p>
        </div>
      </div>

      {/* Main Score Card */}
      <div className="premium-card p-5 bg-gradient-to-br from-indigo-600 to-indigo-700 dark:from-indigo-950/40 dark:to-indigo-900/40 border border-indigo-500/20 text-white relative overflow-hidden flex justify-between items-center">
        <div className="space-y-1.5 z-10">
          <span className="text-[10px] text-indigo-200 dark:text-indigo-400 font-bold uppercase tracking-wider block">Performance Index</span>
          <h2 className="text-3xl font-black">88 / 100</h2>
          <p className="text-[11px] text-indigo-100 dark:text-zinc-400 font-semibold flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Top 25% of regional sales force</span>
          </p>
        </div>

        <Award className="w-20 h-20 text-indigo-500/20 absolute -right-2 -bottom-2 z-0" />
      </div>

      {/* Stats summary */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="premium-card p-3 bg-white dark:bg-zinc-900 text-center">
          <span className="block text-[9px] text-slate-400 dark:text-zinc-500 font-bold uppercase tracking-wider">Revenue</span>
          <span className="text-sm font-extrabold text-slate-800 dark:text-zinc-150 block mt-1">
            {formatCurrency(9810).replace('.00', '')}
          </span>
        </div>
        <div className="premium-card p-3 bg-white dark:bg-zinc-900 text-center">
          <span className="block text-[9px] text-slate-400 dark:text-zinc-500 font-bold uppercase tracking-wider">Coverage</span>
          <span className="text-sm font-extrabold text-slate-800 dark:text-zinc-150 block mt-1">92%</span>
        </div>
        <div className="premium-card p-3 bg-white dark:bg-zinc-900 text-center">
          <span className="block text-[9px] text-slate-400 dark:text-zinc-500 font-bold uppercase tracking-wider">Rank</span>
          <span className="text-sm font-extrabold text-slate-800 dark:text-zinc-150 block mt-1">#4 / 15</span>
        </div>
      </div>

      {/* Leaderboard */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-widest pl-1">Regional Standings</h3>
        
        <div className="bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 rounded-2xl overflow-hidden shadow-sm">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="bg-slate-50 dark:bg-zinc-850/60 border-b border-slate-100 dark:border-zinc-800 text-[10px] text-slate-400 dark:text-zinc-500 font-bold uppercase tracking-wider">
                <th className="py-2.5 px-4">Representative</th>
                <th className="py-2.5 px-3 text-center">Score</th>
                <th className="py-2.5 px-3 text-right">Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-zinc-800/80 font-medium">
              {LEADERBOARD.map((item, idx) => {
                const isUser = item.name.includes('You');
                return (
                  <tr key={item.name} className={isUser ? 'bg-indigo-50/30 dark:bg-indigo-950/10' : ''}>
                    <td className="py-3 px-4 flex items-center gap-2">
                      <span className={`w-4 h-4 rounded-full text-[9px] font-bold flex items-center justify-center ${
                        idx === 0 ? 'bg-amber-400 text-amber-950' : 
                        idx === 1 ? 'bg-slate-300 text-slate-900' :
                        idx === 2 ? 'bg-orange-400 text-orange-950' : 'bg-slate-100 text-slate-600 dark:bg-zinc-800 dark:text-zinc-400'
                      }`}>
                        {idx + 1}
                      </span>
                      <span className={isUser ? 'font-bold text-indigo-600 dark:text-indigo-400' : 'text-slate-700 dark:text-zinc-300'}>
                        {item.name}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-center text-slate-600 dark:text-zinc-300 font-bold">{item.score}</td>
                    <td className="py-3 px-3 text-right font-extrabold text-slate-800 dark:text-zinc-150">
                      {formatCurrency(item.revenue).replace('.00', '')}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Badges/Achievements */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-widest pl-1">Earned Achievements</h3>
        
        <div className="grid grid-cols-2 gap-3 text-left">
          
          <div className="premium-card p-4 bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 flex gap-3 text-xs">
            <div className="p-2 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-500 rounded-xl shrink-0 h-10 w-10 flex items-center justify-center">
              <ShieldCheck className="w-5.5 h-5.5" />
            </div>
            <div className="space-y-0.5">
              <h5 className="font-extrabold text-slate-800 dark:text-zinc-150">Compliance King</h5>
              <p className="text-[10px] text-slate-500 dark:text-zinc-400 leading-tight">100% geofence coordinates check compliance.</p>
            </div>
          </div>

          <div className="premium-card p-4 bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 flex gap-3 text-xs">
            <div className="p-2 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-500 rounded-xl shrink-0 h-10 w-10 flex items-center justify-center">
              <IndianRupee className="w-5.5 h-5.5" />
            </div>
            <div className="space-y-0.5">
              <h5 className="font-extrabold text-slate-800 dark:text-zinc-150">Order Specialist</h5>
              <p className="text-[10px] text-slate-500 dark:text-zinc-400 leading-tight">Placed ₹50,000+ total orders this month.</p>
            </div>
          </div>

          <div className="premium-card p-4 bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 flex gap-3 text-xs">
            <div className="p-2 bg-amber-50 dark:bg-amber-950/20 text-amber-500 rounded-xl shrink-0 h-10 w-10 flex items-center justify-center">
              <Clock className="w-5.5 h-5.5" />
            </div>
            <div className="space-y-0.5">
              <h5 className="font-extrabold text-slate-800 dark:text-zinc-150">Early Bird</h5>
              <p className="text-[10px] text-slate-500 dark:text-zinc-400 leading-tight">Workday start day check-ins logged before 9:00 AM.</p>
            </div>
          </div>

          <div className="premium-card p-4 bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 flex gap-3 text-xs opacity-55 grayscale">
            <div className="p-2 bg-slate-100 dark:bg-zinc-800 text-slate-400 rounded-xl shrink-0 h-10 w-10 flex items-center justify-center">
              <Zap className="w-5.5 h-5.5" />
            </div>
            <div className="space-y-0.5">
              <h5 className="font-extrabold text-slate-800 dark:text-zinc-150">Fast Runner</h5>
              <p className="text-[10px] text-slate-500 dark:text-zinc-400 leading-tight">Complete 25 counter visits in a single week.</p>
            </div>
          </div>

        </div>
      </div>

    </div>
  );
}
