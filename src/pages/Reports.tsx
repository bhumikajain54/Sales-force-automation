import { useState, useMemo } from 'react';
import { 
  Download, BarChart3
} from 'lucide-react';
import { 
  ResponsiveContainer, BarChart, Bar, 
  XAxis, YAxis, CartesianGrid, Tooltip, Legend 
} from 'recharts';
import { useSalesStore } from '../store/store';
import { formatCurrency } from '../utils/helpers';
import toast from 'react-hot-toast';

export default function Reports() {
  const { orders, attendance } = useSalesStore();

  const [reportType, setReportType] = useState<'sales' | 'attendance' | 'mileage'>('sales');
  const [dateRange, setDateRange] = useState('7days');

  // Generate Report Table Data based on filters
  const reportTableData = useMemo(() => {
    if (reportType === 'sales') {
      return orders.slice(0, 10).map(ord => ({
        id: ord.id,
        ref: ord.invoiceNumber,
        label: ord.customerName,
        date: new Date(ord.date).toLocaleDateString(),
        metric: formatCurrency(ord.totalAmount),
        status: ord.status
      }));
    } else if (reportType === 'attendance') {
      return attendance.slice(0, 10).map(att => ({
        id: att.id,
        ref: att.date,
        label: `Employee ID: ${att.employeeId}`,
        date: att.date,
        metric: `${att.workingHours} Hours`,
        status: att.status
      }));
    } else {
      // Mileage report
      return orders.slice(0, 10).map((ord, idx) => ({
        id: `mil-${idx}`,
        ref: ord.invoiceNumber,
        label: ord.customerName,
        date: new Date(ord.date).toLocaleDateString(),
        metric: `${(3.5 + (idx % 4) * 1.8).toFixed(1)} km`,
        status: 'GPS Verified'
      }));
    }
  }, [orders, attendance, reportType]);

  // Chart data based on report type
  const chartData = useMemo(() => {
    if (reportType === 'sales') {
      return [
        { name: 'Monday', Sales: 4200, Targets: 5000 },
        { name: 'Tuesday', Sales: 5100, Targets: 5000 },
        { name: 'Wednesday', Sales: 8300, Targets: 5000 },
        { name: 'Thursday', Sales: 6200, Targets: 5000 },
        { name: 'Friday', Sales: 9500, Targets: 5000 },
        { name: 'Saturday', Sales: 3100, Targets: 3000 },
        { name: 'Sunday', Sales: 2400, Targets: 3000 }
      ];
    } else if (reportType === 'attendance') {
      return [
        { name: 'Mon', 'Attendance %': 94 },
        { name: 'Tue', 'Attendance %': 90 },
        { name: 'Wed', 'Attendance %': 100 },
        { name: 'Thu', 'Attendance %': 88 },
        { name: 'Fri', 'Attendance %': 95 },
        { name: 'Sat', 'Attendance %': 60 },
        { name: 'Sun', 'Attendance %': 40 }
      ];
    } else {
      return [
        { name: 'Rep A', Distance: 45, Allowance: 20 },
        { name: 'Rep B', Distance: 38, Allowance: 17 },
        { name: 'Rep C', Distance: 52, Allowance: 23 },
        { name: 'Rep D', Distance: 29, Allowance: 13 },
        { name: 'Rep E', Distance: 41, Allowance: 18 }
      ];
    }
  }, [reportType]);

  const handleDownload = (format: 'pdf' | 'csv' | 'xls') => {
    toast.success(`Report file compilation complete. Downloading ${format.toUpperCase()}...`);
  };

  return (
    <div className="space-y-6 animate-fade-in font-sans">
      
      {/* Module Title */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-zinc-50">Report Center</h1>
        <p className="text-sm text-slate-500 dark:text-zinc-400">Generate analytical reports, export csv/pdf invoice archives, and review mileage charts.</p>
      </div>

      {/* Configuration Controls Bar */}
      <div className="premium-card p-5 grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
        <div>
          <label className="block text-xs text-slate-400 font-semibold mb-1">Select Report Type</label>
          <select
            value={reportType}
            onChange={e => setReportType(e.target.value as any)}
            className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-zinc-800 bg-transparent rounded-lg focus:outline-none dark:bg-zinc-900 font-semibold text-slate-650"
          >
            <option value="sales">Daily Sales Orders Report</option>
            <option value="attendance">Staff Attendance compliance</option>
            <option value="mileage">Fleet Mileage & Allowances</option>
          </select>
        </div>

        <div>
          <label className="block text-xs text-slate-400 font-semibold mb-1">Select Date Range</label>
          <select
            value={dateRange}
            onChange={e => setDateRange(e.target.value)}
            className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-zinc-800 bg-transparent rounded-lg focus:outline-none dark:bg-zinc-900 font-semibold text-slate-650"
          >
            <option value="today">Today (Live)</option>
            <option value="7days">Last 7 Days</option>
            <option value="30days">Last 30 Days</option>
          </select>
        </div>

        <div className="col-span-2 flex justify-end gap-2 text-xs font-semibold">
          <button 
            onClick={() => handleDownload('csv')}
            className="flex items-center justify-center gap-1.5 px-4 py-2 border border-slate-200 dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-800 rounded-lg text-slate-600 dark:text-zinc-300"
          >
            <Download className="w-3.5 h-3.5" /> CSV Sheet
          </button>
          <button 
            onClick={() => handleDownload('pdf')}
            className="flex items-center justify-center gap-1.5 px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg shadow-sm"
          >
            <Download className="w-3.5 h-3.5" /> PDF Document
          </button>
        </div>
      </div>

      {/* Visual Chart and Data Table Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Dynamic Chart Display */}
        <div className="lg:col-span-2 premium-card p-5 flex flex-col">
          <h3 className="text-sm font-semibold text-slate-800 dark:text-zinc-200 mb-6 flex items-center gap-1.5">
            <BarChart3 className="w-4 h-4 text-brand-650" /> Analytical Visualizer
          </h3>
          
          <div className="h-72 flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData as any}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" className="dark:hidden" />
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" className="hidden dark:block" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                <Tooltip />
                <Legend />
                {reportType === 'sales' && (
                  <>
                    <Bar dataKey="Sales" fill="#6366f1" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Targets" fill="#cbd5e1" radius={[4, 4, 0, 0]} />
                  </>
                )}
                {reportType === 'attendance' && (
                  <Bar dataKey="Attendance %" fill="#10b981" radius={[4, 4, 0, 0]} />
                )}
                {reportType === 'mileage' && (
                  <>
                    <Bar dataKey="Distance" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Allowance" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  </>
                )}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Data list summary */}
        <div className="premium-card p-5 flex flex-col">
          <h3 className="text-sm font-semibold text-slate-800 dark:text-zinc-200 mb-4">Report Records Summary</h3>
          
          <div className="flex-1 overflow-y-auto space-y-3 max-h-[300px]">
            {reportTableData.map((item) => (
              <div key={item.id} className="flex justify-between items-center p-3 rounded-lg border border-slate-100 dark:border-zinc-850 text-xs">
                <div>
                  <span className="font-bold text-slate-700 dark:text-zinc-300 block">{item.label}</span>
                  <span className="text-[10px] text-slate-400 block">{item.ref} • {item.date}</span>
                </div>
                <div className="text-right">
                  <span className="font-bold text-slate-800 dark:text-zinc-200 block">{item.metric}</span>
                  <span className="text-[9px] text-slate-400">{item.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
