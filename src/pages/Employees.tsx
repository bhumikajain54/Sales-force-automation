import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, Eye, Phone, Mail, X, Shield, ArrowUpDown
} from 'lucide-react';
import { useSalesStore } from '../store/store';
import { formatCurrency } from '../utils/helpers';
import toast from 'react-hot-toast';

type ActiveTab = 'profile' | 'attendance' | 'orders' | 'salary' | 'route';

export default function Employees() {
  const { employees, orders, attendance, routes, salaries, counters, updateEmployee } = useSalesStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [designationFilter, setDesignationFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  
  // Selection/Detail states
  const [selectedEmpId, setSelectedEmpId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>('profile');

  // Sorting state
  const [sortField, setSortField] = useState<'name' | 'employeeId' | 'currentStatus' | 'distanceToday'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Sort handler
  const handleSort = (field: typeof sortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  // 1. Process Employee Roster (Filter & Sort)
  const sortedEmployees = useMemo(() => {
    return employees.filter(emp => {
      const matchesSearch = 
        emp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        emp.employeeId.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesDesignation = designationFilter === 'All' || emp.designation === designationFilter;
      const matchesStatus = statusFilter === 'All' || emp.currentStatus === statusFilter;

      return matchesSearch && matchesDesignation && matchesStatus;
    }).sort((a, b) => {
      let comparison = 0;
      if (sortField === 'name') {
        comparison = a.name.localeCompare(b.name);
      } else if (sortField === 'employeeId') {
        comparison = a.employeeId.localeCompare(b.employeeId);
      } else if (sortField === 'currentStatus') {
        comparison = a.currentStatus.localeCompare(b.currentStatus);
      } else if (sortField === 'distanceToday') {
        comparison = a.distanceToday - b.distanceToday;
      }

      return sortOrder === 'asc' ? comparison : -comparison;
    });
  }, [employees, searchQuery, designationFilter, statusFilter, sortField, sortOrder]);

  const selectedEmp = employees.find(e => e.id === selectedEmpId);

  // Tab Data Selectors
  const empOrders = useMemo(() => {
    if (!selectedEmpId) return [];
    return orders.filter(o => o.employeeId === selectedEmpId);
  }, [orders, selectedEmpId]);

  const empAttendance = useMemo(() => {
    if (!selectedEmpId) return [];
    return attendance.filter(a => a.employeeId === selectedEmpId).sort((a, b) => b.date.localeCompare(a.date));
  }, [attendance, selectedEmpId]);

  const empSalary = useMemo(() => {
    if (!selectedEmpId) return [];
    return salaries.filter(s => s.employeeId === selectedEmpId);
  }, [salaries, selectedEmpId]);

  const empRoute = useMemo(() => {
    if (!selectedEmp || !selectedEmp.routeId) return null;
    return routes.find(r => r.id === selectedEmp.routeId);
  }, [routes, selectedEmp]);

  return (
    <div className="space-y-6 animate-fade-in font-sans">
      
      {/* Module Title */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-zinc-50">Sales Force Directory</h1>
        <p className="text-sm text-slate-500 dark:text-zinc-400">Onboard, inspect performance, salaries, and real-time trackers for employees.</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 items-start">
        
        {/* ROSTER TABLE COMPONENT */}
        <div className={`premium-card p-5 w-full transition-all duration-300 ${selectedEmpId ? 'lg:w-[55%]' : 'w-full'}`}>
          
          {/* Filters Bar */}
          <div className="flex flex-col sm:flex-row gap-3 mb-5 justify-between">
            <div className="relative flex-1">
              <span className="absolute inset-y-0 left-3 flex items-center text-slate-400">
                <Search className="w-4 h-4" />
              </span>
              <input
                type="text"
                placeholder="Search by name, ID..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-850 hover:bg-slate-100 dark:hover:bg-zinc-800 focus:outline-none focus:ring-1 focus:ring-brand-500 rounded-lg text-slate-700 dark:text-zinc-200 font-medium"
              />
            </div>

            <div className="flex gap-2">
              <select
                value={designationFilter}
                onChange={e => setDesignationFilter(e.target.value)}
                className="px-3 py-2 text-xs border border-slate-200 dark:border-zinc-800 bg-transparent rounded-lg focus:outline-none dark:bg-zinc-900 font-medium text-slate-500 dark:text-zinc-400"
              >
                <option value="All">All Designations</option>
                <option value="Field Sales Representative">Field Representative</option>
                <option value="Senior Sales Executive">Senior Executive</option>
                <option value="Key Account Specialist">Account Specialist</option>
                <option value="Territory Sales Manager">Territory Manager</option>
              </select>

              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
                className="px-3 py-2 text-xs border border-slate-200 dark:border-zinc-800 bg-transparent rounded-lg focus:outline-none dark:bg-zinc-900 font-medium text-slate-500 dark:text-zinc-400"
              >
                <option value="All">All Statuses</option>
                <option value="Online">Online</option>
                <option value="Idle">Idle</option>
                <option value="Visiting">Visiting</option>
                <option value="Offline">Offline</option>
              </select>
            </div>
          </div>

          {/* Roster Data Table */}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs text-slate-500 dark:text-zinc-400">
              <thead>
                <tr className="border-b border-slate-100 dark:border-zinc-800 text-slate-400 dark:text-zinc-500 font-semibold">
                  <th className="py-3 px-3 cursor-pointer select-none" onClick={() => handleSort('name')}>
                    <span className="flex items-center gap-1">Representative <ArrowUpDown className="w-3 h-3" /></span>
                  </th>
                  <th className="py-3 px-3 cursor-pointer select-none" onClick={() => handleSort('employeeId')}>
                    <span className="flex items-center gap-1">ID <ArrowUpDown className="w-3 h-3" /></span>
                  </th>
                  <th className="py-3 px-3 cursor-pointer select-none" onClick={() => handleSort('currentStatus')}>
                    <span className="flex items-center gap-1">Telemetry <ArrowUpDown className="w-3 h-3" /></span>
                  </th>
                  <th className="py-3 px-3 cursor-pointer select-none" onClick={() => handleSort('distanceToday')}>
                    <span className="flex items-center gap-1">Distance <ArrowUpDown className="w-3 h-3" /></span>
                  </th>
                  <th className="py-3 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-zinc-850">
                {sortedEmployees.map(emp => {
                  const isSelected = emp.id === selectedEmpId;
                  const isOffline = emp.currentStatus === 'Offline';
                  return (
                    <tr 
                      key={emp.id}
                      className={`hover:bg-slate-50/50 dark:hover:bg-zinc-850 transition-colors cursor-pointer ${
                        isSelected ? 'bg-brand-50/20 dark:bg-brand-950/10 font-medium' : ''
                      }`}
                      onClick={() => {
                        setSelectedEmpId(emp.id);
                        setActiveTab('profile');
                      }}
                    >
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-3">
                          <img src={emp.photo} alt={emp.name} className="w-9 h-9 rounded-full object-cover border border-slate-100 dark:border-zinc-800" />
                          <div>
                            <span className="font-semibold text-slate-800 dark:text-zinc-200 block">{emp.name}</span>
                            <span className="text-[10px] text-slate-400 dark:text-zinc-500 block truncate max-w-[120px]">{emp.designation}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3 font-semibold text-slate-700 dark:text-zinc-300">{emp.employeeId}</td>
                      <td className="py-3 px-3">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          emp.currentStatus === 'Online' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400' :
                          emp.currentStatus === 'Idle' ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400' :
                          emp.currentStatus === 'Visiting' ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/20 dark:text-indigo-400 animate-pulse' :
                          'bg-slate-100 text-slate-600 dark:bg-zinc-800 dark:text-zinc-400'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${
                            emp.currentStatus === 'Online' ? 'bg-emerald-500' :
                            emp.currentStatus === 'Idle' ? 'bg-amber-500' :
                            emp.currentStatus === 'Visiting' ? 'bg-indigo-500' :
                            'bg-slate-400'
                          }`} />
                          {emp.currentStatus}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-medium text-slate-600 dark:text-zinc-300">
                        {isOffline ? '0 km' : `${emp.distanceToday} km`}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedEmpId(emp.id);
                            setActiveTab('profile');
                          }}
                          className="p-1 text-slate-400 hover:text-brand-600 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}

                {sortedEmployees.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-400 dark:text-zinc-600">
                      No representatives match these filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* DETAILS INSPECTOR PANEL */}
        <AnimatePresence>
          {selectedEmp && (
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="w-full lg:w-[43%] premium-card p-5 sticky top-20 flex flex-col self-stretch"
            >
              
              {/* Header profile summary */}
              <div className="flex justify-between items-start mb-6">
                <div className="flex items-center gap-3">
                  <img src={selectedEmp.photo} alt={selectedEmp.name} className="w-12 h-12 rounded-full object-cover border border-brand-100 shadow-md" />
                  <div>
                    <h3 className="text-sm font-bold text-slate-800 dark:text-zinc-100">{selectedEmp.name}</h3>
                    <p className="text-[10px] text-slate-400 dark:text-zinc-500 font-semibold">{selectedEmp.employeeId} • {selectedEmp.manager}</p>
                  </div>
                </div>
                
                <button 
                  onClick={() => setSelectedEmpId(null)}
                  className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Tabs Navigation */}
              <div className="flex border-b border-slate-100 dark:border-zinc-800 mb-5 overflow-x-auto select-none">
                {(['profile', 'attendance', 'orders', 'route', 'salary'] as const).map(tab => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-3 py-2 text-[10px] font-bold uppercase tracking-wider border-b-2 transition-all shrink-0 ${
                      activeTab === tab 
                        ? 'border-brand-600 text-brand-600 dark:border-brand-400 dark:text-brand-400' 
                        : 'border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-zinc-300'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {/* Tab Contents */}
              <div className="flex-1 overflow-y-auto max-h-[50vh]">
                
                {/* 1. Profile Tab */}
                {activeTab === 'profile' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-xs">
                      <div>
                        <span className="text-slate-400 block mb-0.5">Mobile Phone</span>
                        <a href={`tel:${selectedEmp.phone}`} className="font-semibold text-slate-800 dark:text-zinc-200 hover:underline flex items-center gap-1">
                          <Phone className="w-3.5 h-3.5 text-slate-400" /> {selectedEmp.phone}
                        </a>
                      </div>
                      <div>
                        <span className="text-slate-400 block mb-0.5">Corporate Email</span>
                        <a href={`mailto:${selectedEmp.email}`} className="font-semibold text-slate-800 dark:text-zinc-200 hover:underline flex items-center gap-1 truncate">
                          <Mail className="w-3.5 h-3.5 text-slate-400" /> {selectedEmp.email}
                        </a>
                      </div>
                      <div>
                        <span className="text-slate-400 block mb-0.5">Line Manager</span>
                        <span className="font-semibold text-slate-800 dark:text-zinc-200 flex items-center gap-1">
                          <Shield className="w-3.5 h-3.5 text-slate-400" /> {selectedEmp.manager}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block mb-0.5">Device Diagnostics</span>
                        <span className="font-semibold text-slate-800 dark:text-zinc-200">
                          {selectedEmp.battery}% Battery ({selectedEmp.internet})
                        </span>
                      </div>
                    </div>

                    <div className="mt-5 p-4 bg-slate-50 dark:bg-zinc-850/50 rounded-xl border border-slate-100 dark:border-zinc-800/40">
                      <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500 mb-2">Workspace Controls</h4>
                      <p className="text-[11px] text-slate-500 dark:text-zinc-400 mb-4">You can update representative privileges or status directly below.</p>
                      
                      <div className="flex gap-2">
                        <button 
                          onClick={() => {
                            updateEmployee(selectedEmp.id, { currentStatus: 'Offline' });
                            toast.success("Forced employee checkout (Offline)");
                          }}
                          disabled={selectedEmp.currentStatus === 'Offline'}
                          className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 disabled:opacity-50 disabled:cursor-not-allowed border border-rose-200 rounded-lg text-[10px] font-bold text-rose-600 transition-colors"
                        >
                          Force Check-out
                        </button>
                        <button 
                          onClick={() => {
                            updateEmployee(selectedEmp.id, { currentStatus: 'Idle' });
                            toast.success("Telemetry updated: IDLE");
                          }}
                          disabled={selectedEmp.currentStatus === 'Offline' || selectedEmp.currentStatus === 'Idle'}
                          className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 disabled:opacity-50 disabled:cursor-not-allowed border border-amber-200 rounded-lg text-[10px] font-bold text-amber-600 transition-colors"
                        >
                          Set Status Idle
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* 2. Attendance Tab */}
                {activeTab === 'attendance' && (
                  <div className="space-y-3">
                    {empAttendance.map(att => (
                      <div key={att.id} className="flex justify-between items-center p-3 rounded-lg border border-slate-100 dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-850/50 transition-colors text-xs">
                        <div className="flex items-center gap-3">
                          <span className={`w-2 h-2 rounded-full ${
                            att.status === 'Present' ? 'bg-emerald-500' :
                            att.status === 'Late' ? 'bg-amber-500' : 'bg-rose-500'
                          }`} />
                          <div>
                            <span className="font-semibold text-slate-800 dark:text-zinc-200">{att.date}</span>
                            <span className="text-[10px] text-slate-400 dark:text-zinc-500 block">
                              Check In: {att.checkInTime || '--'} | Check Out: {att.checkOutTime || 'Active'}
                            </span>
                          </div>
                        </div>
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                          att.status === 'Present' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400' :
                          att.status === 'Late' ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400' :
                          'bg-rose-50 text-rose-700 dark:bg-rose-950/20 dark:text-rose-400'
                        }`}>
                          {att.status}
                        </span>
                      </div>
                    ))}
                    {empAttendance.length === 0 && (
                      <p className="text-xs text-center text-slate-400 dark:text-zinc-600 py-6">No attendance records found.</p>
                    )}
                  </div>
                )}

                {/* 3. Orders Tab */}
                {activeTab === 'orders' && (
                  <div className="space-y-3">
                    {empOrders.map(ord => (
                      <div key={ord.id} className="flex justify-between items-center p-3 rounded-lg border border-slate-100 dark:border-zinc-800 text-xs">
                        <div>
                          <span className="font-semibold text-slate-800 dark:text-zinc-200 block">{ord.customerName}</span>
                          <span className="text-[10px] text-slate-400 dark:text-zinc-500">
                            {ord.invoiceNumber} • {new Date(ord.date).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="font-bold text-slate-700 dark:text-zinc-300 block">{formatCurrency(ord.totalAmount)}</span>
                          <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${
                            ord.status === 'Approved' || ord.status === 'Delivered' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                          }`}>
                            {ord.status}
                          </span>
                        </div>
                      </div>
                    ))}
                    {empOrders.length === 0 && (
                      <p className="text-xs text-center text-slate-400 dark:text-zinc-600 py-6">No orders generated yet.</p>
                    )}
                  </div>
                )}

                {/* 4. Routes Builder Tab */}
                {activeTab === 'route' && (
                  <div className="space-y-4">
                    {empRoute ? (
                      <>
                        <div className="p-3.5 bg-slate-50 dark:bg-zinc-850 rounded-xl border border-slate-150 dark:border-zinc-800">
                          <h4 className="text-xs font-bold text-slate-800 dark:text-zinc-200">{empRoute.name}</h4>
                          <p className="text-[10px] text-slate-400 mt-0.5">{empRoute.distanceKm} km total length • {empRoute.durationMins} mins travel estimate</p>
                        </div>

                        <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500 pt-2">Counters Sequence</h4>
                        <div className="space-y-2">
                          {empRoute.counterIds.map((cId, index) => {
                            const ctr = counters.find(c => c.id === cId);
                            if (!ctr) return null;
                            return (
                              <div key={cId} className="flex items-center gap-3 p-2.5 bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-850 rounded-lg text-xs">
                                <span className="w-5 h-5 rounded-full bg-slate-800 text-white flex items-center justify-center font-bold text-[9px] shrink-0">
                                  {index + 1}
                                </span>
                                <div className="min-w-0">
                                  <span className="font-semibold text-slate-800 dark:text-zinc-200 block truncate">{ctr.name}</span>
                                  <span className="text-[10px] text-slate-400 block truncate">{ctr.address}</span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </>
                    ) : (
                      <p className="text-xs text-center text-slate-400 dark:text-zinc-600 py-6">No route coordinates assigned to this employee.</p>
                    )}
                  </div>
                )}

                {/* 5. Salary Tab */}
                {activeTab === 'salary' && (
                  <div className="space-y-3">
                    {empSalary.map(sal => (
                      <div key={sal.id} className="p-3.5 bg-slate-50 dark:bg-zinc-850/30 border border-slate-150 dark:border-zinc-800 rounded-xl text-xs space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-slate-800 dark:text-zinc-200">Month: {sal.month}</span>
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                            sal.payStatus === 'Paid' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                          }`}>
                            {sal.payStatus}
                          </span>
                        </div>
                        <div className="h-px bg-slate-100 dark:bg-zinc-800 my-1" />
                        <div className="grid grid-cols-2 gap-2 text-[11px]">
                          <div className="flex justify-between"><span className="text-slate-400">Base Salary:</span> <span className="font-semibold">{formatCurrency(sal.baseSalary)}</span></div>
                          <div className="flex justify-between"><span className="text-slate-400">Travel Allow:</span> <span className="font-semibold">{formatCurrency(sal.travelAllowance)}</span></div>
                          <div className="flex justify-between"><span className="text-slate-400">Bonus Incentives:</span> <span className="font-semibold text-emerald-600">+{formatCurrency(sal.bonus)}</span></div>
                          <div className="flex justify-between"><span className="text-slate-400">Penalties:</span> <span className="font-semibold text-rose-600">-{formatCurrency(sal.penalty)}</span></div>
                        </div>
                        <div className="h-px bg-slate-100 dark:bg-zinc-800 my-1" />
                        <div className="flex justify-between font-bold text-slate-700 dark:text-zinc-200">
                          <span>Total Pay:</span>
                          <span>{formatCurrency(sal.baseSalary + sal.travelAllowance + sal.bonus - sal.penalty)}</span>
                        </div>
                      </div>
                    ))}
                    {empSalary.length === 0 && (
                      <p className="text-xs text-center text-slate-400 dark:text-zinc-600 py-6">No payroll records computed.</p>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
