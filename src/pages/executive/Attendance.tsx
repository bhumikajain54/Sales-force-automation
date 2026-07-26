import { useMemo } from 'react';
import { 
  Clock, MapPin, Camera
} from 'lucide-react';
import { useSalesStore } from '../../store/store';

export default function Attendance() {
  const { attendance, executiveRepId } = useSalesStore();
  const currentMonth = '2026-07';

  // Filter attendance for the logged-in rep
  const repAttendance = useMemo(() => {
    return attendance.filter(a => a.employeeId === executiveRepId && a.date.startsWith(currentMonth));
  }, [attendance, executiveRepId]);

  // Aggregate metrics
  const totalDays = repAttendance.length;
  const presentDays = repAttendance.filter(a => a.status === 'Present').length;
  const lateDays = repAttendance.filter(a => {
    if (!a.checkInTime) return false;
    const [hrs, mins] = a.checkInTime.split(':').map(Number);
    // Late if check in is after 09:15
    return (hrs === 9 && mins > 15) || hrs > 9;
  }).length;

  // Render dummy calendar days (July 2026 starting on Wednesday)
  const calendarDays = useMemo(() => {
    const list = [];
    const daysInMonth = 31;
    const startOffset = 3; // Wednesday offset

    // Prepend empty offsets
    for (let i = 0; i < startOffset; i++) {
      list.push(null);
    }

    // Add days
    for (let d = 1; d <= daysInMonth; d++) {
      const dayStr = d < 10 ? `0${d}` : `${d}`;
      const dateStr = `${currentMonth}-${dayStr}`;
      const attRecord = repAttendance.find(a => a.date === dateStr);

      list.push({
        dayNum: d,
        dateStr,
        attRecord
      });
    }

    return list;
  }, [repAttendance]);

  return (
    <div className="space-y-5 max-w-lg mx-auto text-left pb-16">
      
      <div className="flex justify-between items-center shrink-0">
        <div className="space-y-0.5">
          <h3 className="text-base font-extrabold text-slate-800 dark:text-zinc-50">My Attendance</h3>
          <p className="text-[10px] text-slate-400 dark:text-zinc-500 font-semibold uppercase tracking-wider">Shift Logs & Compliance</p>
        </div>
      </div>

      {/* Aggregate Cards */}
      <div className="grid grid-cols-2 gap-3">
        <div className="premium-card p-4 bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800">
          <span className="text-[10px] text-slate-400 dark:text-zinc-500 font-bold uppercase tracking-wider block">Month Coverage</span>
          <div className="flex items-baseline gap-1 mt-1.5">
            <span className="text-xl font-extrabold text-slate-800 dark:text-zinc-150">{presentDays} / {totalDays}</span>
            <span className="text-[10px] font-bold text-slate-400 dark:text-zinc-500">Days</span>
          </div>
          <p className="text-[9px] text-emerald-500 font-bold mt-2">100% Present rate</p>
        </div>

        <div className="premium-card p-4 bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800">
          <span className="text-[10px] text-slate-400 dark:text-zinc-500 font-bold uppercase tracking-wider block">Late Check-Ins</span>
          <div className="flex items-baseline gap-1 mt-1.5">
            <span className={`text-xl font-extrabold ${lateDays > 0 ? 'text-rose-500' : 'text-slate-800 dark:text-zinc-150'}`}>{lateDays}</span>
            <span className="text-[10px] font-bold text-slate-400 dark:text-zinc-500">Alerts</span>
          </div>
          <p className="text-[9px] text-slate-400 dark:text-zinc-500 mt-2 font-medium">Grace threshold: 09:15 AM</p>
        </div>
      </div>

      {/* Calendar Grid card */}
      <div className="premium-card p-4 bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800">
        <div className="flex justify-between items-center mb-4">
          <h4 className="text-xs font-bold text-slate-700 dark:text-zinc-200">July 2026</h4>
          <span className="text-[10px] text-slate-400 dark:text-zinc-500 font-bold uppercase tracking-wider">Present: {presentDays} days</span>
        </div>

        {/* Week Days Headers */}
        <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-slate-400 dark:text-zinc-500 mb-1 select-none">
          <span>S</span><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span>
        </div>

        {/* Days Roster */}
        <div className="grid grid-cols-7 gap-1.5">
          {calendarDays.map((day, idx) => {
            if (!day) return <div key={`empty-${idx}`} />;
            
            const hasRecord = !!day.attRecord;
            const isLate = day.attRecord?.checkInTime && (() => {
              const [hrs, mins] = day.attRecord.checkInTime.split(':').map(Number);
              return (hrs === 9 && mins > 15) || hrs > 9;
            })();

            let styleClasses = 'bg-slate-50 dark:bg-zinc-850/50 text-slate-500';
            if (hasRecord) {
              styleClasses = isLate
                ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300 font-bold shadow-sm'
                : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 font-bold shadow-sm';
            }

            return (
              <div 
                key={day.dateStr}
                className={`aspect-square rounded-lg flex items-center justify-center text-xs transition-all ${styleClasses}`}
                title={day.attRecord ? `Checked in at ${day.attRecord.checkInTime}` : 'Rest Day'}
              >
                <span>{day.dayNum}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Shifts Detail Timeline */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-widest pl-1">Daily Log Checkpoints</h3>
        <div className="space-y-2">
          {repAttendance.map(record => {
            const isLate = (() => {
              if (!record.checkInTime) return false;
              const [hrs, mins] = record.checkInTime.split(':').map(Number);
              return (hrs === 9 && mins > 15) || hrs > 9;
            })();

            return (
              <div key={record.id} className="premium-card p-4 bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 text-xs">
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <span className="font-extrabold text-slate-800 dark:text-zinc-150 block">{record.date}</span>
                    <div className="flex gap-4 text-slate-500 dark:text-zinc-400 font-semibold">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-slate-400" />
                        In: {record.checkInTime || '--:--'}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-slate-400" />
                        Out: {record.checkOutTime || '--:--'}
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex flex-col items-end gap-1.5">
                    <span className={`inline-block px-1.5 py-0.5 rounded-full text-[9px] font-bold ${
                      isLate ? 'bg-amber-50 text-amber-600' : 'bg-emerald-50 text-emerald-600'
                    }`}>
                      {isLate ? 'Late Arrival' : 'On-Time'}
                    </span>
                    <div className="flex items-center gap-1.5 text-slate-400 dark:text-zinc-500">
                      {record.gpsVerified && (
                        <span title="GPS Geofence Verified">
                          <MapPin className="w-3.5 h-3.5 text-indigo-500" />
                        </span>
                      )}
                      {record.photoVerified && (
                        <span title="Camera Verified">
                          <Camera className="w-3.5 h-3.5 text-sky-500" />
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}
