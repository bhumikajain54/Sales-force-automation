import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Calendar as CalIcon, CheckCircle2, 
  MapPin, Camera
} from 'lucide-react';
import { useSalesStore } from '../store/store';

export default function Attendance() {
  const { attendance, employees } = useSalesStore();

  const currentMonth = '2026-07';
  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    // Convert to local YYYY-MM-DD format
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    const localDateStr = `${year}-${month}-${day}`;
    return localDateStr.startsWith('2026-07') ? localDateStr : '2026-07-26';
  });
  
  // Modal for check-in photo
  const [previewPhotoUrl, setPreviewPhotoUrl] = useState<string | null>(null);

  // 1. Calculate Monthly stats
  const monthlyStats = useMemo(() => {
    const monthAtt = attendance.filter(a => a.date.startsWith(currentMonth));
    const present = monthAtt.filter(a => a.status === 'Present').length;
    const late = monthAtt.filter(a => a.status === 'Late').length;
    const leaves = monthAtt.filter(a => a.status === 'Leave').length;
    const absent = monthAtt.filter(a => a.status === 'Absent').length;

    return { present, late, leaves, absent };
  }, [attendance, currentMonth]);

  // 2. Generate Calendar Days for July 2026 (starts on Wednesday, 31 days)
  const calendarDays = useMemo(() => {
    const year = 2026;
    const monthIdx = 6; // July (0-indexed)
    const numDays = 31;
    const startDayOfWeek = 3; // Wednesday (0=Sunday, 3=Wednesday)

    const days = [];
    
    // Empty cells for alignment
    for (let i = 0; i < startDayOfWeek; i++) {
      days.push({ day: null, dateStr: '' });
    }

    for (let d = 1; d <= numDays; d++) {
      const dateStr = `${year}-${String(monthIdx + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      days.push({ day: d, dateStr });
    }

    return days;
  }, []);

  // 3. Roster for Selected Date
  const selectedDateRoster = useMemo(() => {
    const dayRecords = attendance.filter(a => a.date === selectedDate);
    
    // Left-join with employees to make sure everyone is listed
    return employees.map(emp => {
      const rec = dayRecords.find(a => a.employeeId === emp.id);
      return {
        employee: emp,
        attendanceRecord: rec || {
          status: 'Absent' as const,
          gpsVerified: false,
          photoVerified: false,
          workingHours: 0
        }
      };
    });
  }, [attendance, employees, selectedDate]);

  return (
    <div className="space-y-6 animate-fade-in font-sans">
      
      {/* Module Title */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-zinc-50">Attendance Logs</h1>
        <p className="text-sm text-slate-500 dark:text-zinc-400">Track check-in geofences, upload credentials, and review biometric authentication logs.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* CALENDAR VIEW */}
        <div className="premium-card p-5 lg:col-span-2">
          
          {/* Calendar Header */}
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-sm font-semibold text-slate-800 dark:text-zinc-200 flex items-center gap-1.5">
              <CalIcon className="w-4 h-4 text-brand-600" /> July 2026
            </h3>
            
            <div className="flex items-center gap-4 text-xs font-semibold text-slate-500">
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500" /> {monthlyStats.present} Present</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-500" /> {monthlyStats.late} Late</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-rose-500" /> {monthlyStats.absent} Absent</span>
            </div>
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-2 text-center text-xs font-semibold text-slate-400 mb-2">
            <div>Sun</div><div>Mon</div><div>Tue</div><div>Wed</div><div>Thu</div><div>Fri</div><div>Sat</div>
          </div>

          <div className="grid grid-cols-7 gap-2">
            {calendarDays.map((cell, idx) => {
              if (!cell.day) return <div key={`empty-${idx}`} className="h-14 bg-slate-50/20 dark:bg-transparent" />;
              
              const isSelected = cell.dateStr === selectedDate;
              
              // Count attendance categories for this day
              const dayRecords = attendance.filter(a => a.date === cell.dateStr);
              const presentCount = dayRecords.filter(a => a.status === 'Present').length;
              const lateCount = dayRecords.filter(a => a.status === 'Late').length;

              return (
                <button
                  key={cell.dateStr}
                  onClick={() => setSelectedDate(cell.dateStr)}
                  className={`h-14 rounded-lg border p-1 text-left flex flex-col justify-between transition-all hover:bg-slate-50 dark:hover:bg-zinc-850 ${
                    isSelected 
                      ? 'border-brand-500 bg-brand-50/10' 
                      : 'border-slate-100 dark:border-zinc-850 bg-white dark:bg-zinc-900'
                  }`}
                >
                  <span className={`text-[10px] font-bold ${isSelected ? 'text-brand-600 dark:text-brand-400' : 'text-slate-500'}`}>
                    {cell.day}
                  </span>
                  
                  {dayRecords.length > 0 && (
                    <div className="flex gap-1 text-[8px] font-bold">
                      {presentCount > 0 && <span className="bg-emerald-50 text-emerald-700 px-1 rounded">{presentCount}P</span>}
                      {lateCount > 0 && <span className="bg-amber-50 text-amber-700 px-1 rounded">{lateCount}L</span>}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* DAILY ATTENDANCE ROSTER INSPECTOR */}
        <div className="premium-card p-5 flex flex-col self-stretch">
          <div className="mb-5 pb-3 border-b border-slate-100 dark:border-zinc-800">
            <h3 className="text-sm font-semibold text-slate-800 dark:text-zinc-200">Daily Roster Inspector</h3>
            <p className="text-xs text-slate-400 mt-0.5">{selectedDate}</p>
          </div>

          <div className="flex-1 overflow-y-auto space-y-4 max-h-[55vh]">
            {selectedDateRoster.map(({ employee, attendanceRecord }) => {
              const hasCheckedIn = attendanceRecord.status !== 'Absent' && attendanceRecord.status !== 'Leave';
              
              return (
                <div 
                  key={employee.id} 
                  className="flex items-center justify-between p-3 rounded-lg border border-slate-100 dark:border-zinc-850 hover:bg-slate-50/50 dark:hover:bg-zinc-850/50 transition-colors text-xs"
                >
                  <div className="flex items-center gap-3">
                    <img src={employee.photo} alt={employee.name} className="w-8 h-8 rounded-full object-cover shrink-0" />
                    <div>
                      <span className="font-bold text-slate-800 dark:text-zinc-200 block">{employee.name}</span>
                      {hasCheckedIn ? (
                        <span className="text-[10px] text-slate-400 block font-semibold">
                          Check-in: {attendanceRecord.checkInTime} • {attendanceRecord.workingHours} hrs
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-400 block">Not Checked In</span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {/* Status Chip */}
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold shrink-0 ${
                      attendanceRecord.status === 'Present' ? 'bg-emerald-50 text-emerald-700' :
                      attendanceRecord.status === 'Late' ? 'bg-amber-50 text-amber-700' :
                      'bg-rose-50 text-rose-700'
                    }`}>
                      {attendanceRecord.status}
                    </span>

                    {/* Geofence / Camera verification badges */}
                    {hasCheckedIn && (
                      <div className="flex items-center gap-1">
                        {attendanceRecord.gpsVerified && (
                          <span title="GPS Geofence Verified">
                            <MapPin className="w-3.5 h-3.5 text-indigo-500" />
                          </span>
                        )}
                        {attendanceRecord.photoVerified && (
                          <button 
                            onClick={() => setPreviewPhotoUrl(employee.photo)}
                            className="p-0.5 rounded hover:bg-slate-100"
                            title="View Check-in Biometric Photo"
                          >
                            <Camera className="w-3.5 h-3.5 text-brand-500" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* BIOMETRIC PHOTO PREVIEW MODAL */}
      <AnimatePresence>
        {previewPhotoUrl && (
          <div className="fixed inset-0 bg-slate-900/60 dark:bg-zinc-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setPreviewPhotoUrl(null)}>
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl shadow-2xl overflow-hidden max-w-sm w-full p-4 flex flex-col items-center"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex justify-between items-center w-full mb-3">
                <span className="text-xs font-bold text-slate-800 dark:text-zinc-200">Biometric Check-in Credentials</span>
                <button onClick={() => setPreviewPhotoUrl(null)} className="text-xs text-slate-400 hover:text-slate-600">Close</button>
              </div>
              <img src={previewPhotoUrl} alt="Check-in" className="w-64 h-64 object-cover rounded-lg border border-slate-100 shadow-inner mb-4" />
              <div className="w-full text-[11px] text-slate-500 space-y-1 bg-slate-50 dark:bg-zinc-850 p-3 rounded-lg border border-slate-100 dark:border-zinc-800/40 font-medium">
                <p className="flex justify-between"><span>Verification Method:</span> <span className="font-semibold text-emerald-600 flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Face Match (98.4%)</span></p>
                <p className="flex justify-between"><span>Location Lock:</span> <span className="font-semibold text-indigo-600 flex items-center gap-1"><MapPin className="w-3 h-3" /> Geofence Confirmed</span></p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
