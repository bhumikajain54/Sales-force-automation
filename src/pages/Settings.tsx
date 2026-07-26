import { useState } from 'react';
import { 
  Clock, Navigation, 
  IndianRupee, CheckCircle 
} from 'lucide-react';
import { useSalesStore } from '../store/store';
import toast from 'react-hot-toast';

export default function Settings() {
  const { systemSettings, updateSettings } = useSalesStore();

  const [form, setForm] = useState({
    workingHoursStart: systemSettings.workingHoursStart,
    workingHoursEnd: systemSettings.workingHoursEnd,
    gpsUpdateInterval: systemSettings.gpsUpdateInterval,
    checkInRadius: systemSettings.checkInRadius,
    mileageRate: systemSettings.mileageRate,
    automaticAttendance: systemSettings.automaticAttendance
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(form);
    toast.success("System configurations updated successfully");
  };

  return (
    <div className="space-y-6 animate-fade-in font-sans">
      
      {/* Module Title */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-zinc-50">Portal Settings</h1>
        <p className="text-sm text-slate-500 dark:text-zinc-400">Configure geofencing radius parameters, tracking rates, and general payroll frameworks.</p>
      </div>

      {/* Settings Form Layout */}
      <form onSubmit={handleSubmit} className="premium-card p-6 max-w-2xl space-y-6 text-xs">
        
        {/* Core Rules Section */}
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-slate-800 dark:text-zinc-200 flex items-center gap-1.5 pb-2 border-b border-slate-100 dark:border-zinc-800">
            <Clock className="w-4 h-4 text-brand-650" /> Working Shift Hours
          </h3>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-400 font-semibold mb-1">Standard Check-In Start</label>
              <input
                type="time"
                value={form.workingHoursStart}
                onChange={e => setForm({...form, workingHoursStart: e.target.value})}
                className="w-full px-3 py-2 border border-slate-200 dark:border-zinc-850 bg-slate-50 dark:bg-zinc-900 rounded-lg focus:outline-none text-slate-700 dark:text-zinc-250 font-bold"
              />
            </div>
            <div>
              <label className="block text-slate-400 font-semibold mb-1">Standard Checkout End</label>
              <input
                type="time"
                value={form.workingHoursEnd}
                onChange={e => setForm({...form, workingHoursEnd: e.target.value})}
                className="w-full px-3 py-2 border border-slate-200 dark:border-zinc-850 bg-slate-50 dark:bg-zinc-900 rounded-lg focus:outline-none text-slate-700 dark:text-zinc-250 font-bold"
              />
            </div>
          </div>
        </div>

        {/* GPS Rules section */}
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-slate-800 dark:text-zinc-200 flex items-center gap-1.5 pb-2 border-b border-slate-100 dark:border-zinc-800">
            <Navigation className="w-4 h-4 text-indigo-500" /> Telemetry Config
          </h3>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-400 font-semibold mb-1">GPS Telemetry Interval (seconds)</label>
              <input
                type="number"
                min="5"
                max="300"
                value={form.gpsUpdateInterval}
                onChange={e => setForm({...form, gpsUpdateInterval: Number(e.target.value)})}
                className="w-full px-3 py-2 border border-slate-200 dark:border-zinc-850 bg-slate-50 dark:bg-zinc-900 rounded-lg focus:outline-none text-slate-700 dark:text-zinc-250 font-bold"
              />
            </div>
            <div>
              <label className="block text-slate-400 font-semibold mb-1">Geofence Check-In Radius (meters)</label>
              <input
                type="number"
                min="10"
                max="1000"
                value={form.checkInRadius}
                onChange={e => setForm({...form, checkInRadius: Number(e.target.value)})}
                className="w-full px-3 py-2 border border-slate-200 dark:border-zinc-850 bg-slate-50 dark:bg-zinc-900 rounded-lg focus:outline-none text-slate-700 dark:text-zinc-250 font-bold"
              />
            </div>
          </div>
        </div>

        {/* Financial Rules section */}
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-slate-800 dark:text-zinc-200 flex items-center gap-1.5 pb-2 border-b border-slate-100 dark:border-zinc-800">
            <IndianRupee className="w-4 h-4 text-emerald-500" /> Expense Allowances
          </h3>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-400 font-semibold mb-1">Fuel Mileage Reimbursement (INR/km)</label>
              <input
                type="number"
                step="0.5"
                min="1.0"
                max="50.0"
                value={form.mileageRate}
                onChange={e => setForm({...form, mileageRate: Number(e.target.value)})}
                className="w-full px-3 py-2 border border-slate-200 dark:border-zinc-850 bg-slate-50 dark:bg-zinc-900 rounded-lg focus:outline-none text-slate-700 dark:text-zinc-250 font-bold"
              />
            </div>
            
            <div className="flex flex-col justify-end">
              <label className="flex items-center gap-2 select-none cursor-pointer py-2">
                <input
                  type="checkbox"
                  checked={form.automaticAttendance}
                  onChange={e => setForm({...form, automaticAttendance: e.target.checked})}
                  className="rounded border-slate-200 text-brand-600 focus:ring-brand-500 w-4 h-4"
                />
                <span className="text-slate-650 font-bold">Auto Attendance on First Check-In</span>
              </label>
            </div>
          </div>
        </div>

        {/* Submit action */}
        <div className="flex justify-end pt-4 border-t border-slate-100 dark:border-zinc-800">
          <button
            type="submit"
            className="flex items-center gap-1.5 px-4 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-lg font-bold shadow-md text-xs"
          >
            <CheckCircle className="w-3.5 h-3.5" /> Save Configurations
          </button>
        </div>
      </form>
    </div>
  );
}
