import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Printer, CheckCircle, X
} from 'lucide-react';
import { useSalesStore } from '../store/store';
import { formatCurrency } from '../utils/helpers';
import toast from 'react-hot-toast';

export default function Salary() {
  const { salaries, employees, processSalaryPayment } = useSalesStore();

  const [monthFilter, setMonthFilter] = useState('2026-06');
  const [selectedSalId, setSelectedSalId] = useState<string | null>(null);

  // 1. Calculate Payroll Stats
  const payrollStats = useMemo(() => {
    const activeSalaries = salaries.filter(s => s.month === monthFilter);
    const totalBase = activeSalaries.reduce((sum, s) => sum + s.baseSalary, 0);
    const totalTravel = activeSalaries.reduce((sum, s) => sum + s.travelAllowance, 0);
    const totalBonus = activeSalaries.reduce((sum, s) => sum + s.bonus, 0);
    const totalPenalty = activeSalaries.reduce((sum, s) => sum + s.penalty, 0);
    const grandTotal = totalBase + totalTravel + totalBonus - totalPenalty;

    const paidCount = activeSalaries.filter(s => s.payStatus === 'Paid').length;
    const pendingCount = activeSalaries.filter(s => s.payStatus === 'Pending').length;

    return { totalBase, totalTravel, totalBonus, totalPenalty, grandTotal, paidCount, pendingCount };
  }, [salaries, monthFilter]);

  const selectedSal = salaries.find(s => s.id === selectedSalId);

  // Selected Salary Employee
  const selectedEmp = useMemo(() => {
    if (!selectedSal) return null;
    return employees.find(e => e.id === selectedSal.employeeId);
  }, [employees, selectedSal]);

  return (
    <div className="space-y-6 animate-fade-in font-sans">
      
      {/* Module Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-zinc-50">Payroll & Salary</h1>
          <p className="text-sm text-slate-500 dark:text-zinc-400">Review employee salary disbursements, incentive calculations, and travel mileage allowances.</p>
        </div>

        <select
          value={monthFilter}
          onChange={e => setMonthFilter(e.target.value)}
          className="px-3 py-2 text-xs border border-slate-200 dark:border-zinc-800 bg-transparent rounded-lg focus:outline-none dark:bg-zinc-900 font-bold text-slate-600 dark:text-zinc-400"
        >
          <option value="2026-06">June 2026</option>
          <option value="2026-05">May 2026</option>
        </select>
      </div>

      {/* Financial Tallies Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="premium-card p-4 flex flex-col justify-between">
          <span className="text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">Payroll Grand Total</span>
          <span className="text-xl font-bold text-slate-800 dark:text-zinc-100 tracking-tight mt-1">{formatCurrency(payrollStats.grandTotal)}</span>
          <span className="text-[9px] text-slate-400 mt-2 font-medium">Base + Allowance + Bonus - Penalty</span>
        </div>

        <div className="premium-card p-4 flex flex-col justify-between">
          <span className="text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">Travel Allowances Paid</span>
          <span className="text-xl font-bold text-indigo-600 dark:text-indigo-400 tracking-tight mt-1">{formatCurrency(payrollStats.totalTravel)}</span>
          <span className="text-[9px] text-slate-400 mt-2 font-medium">Calculated at $0.45/km mileage</span>
        </div>

        <div className="premium-card p-4 flex flex-col justify-between">
          <span className="text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">Incentive Bonuses</span>
          <span className="text-xl font-bold text-emerald-600 dark:text-emerald-450 tracking-tight mt-1">+{formatCurrency(payrollStats.totalBonus)}</span>
          <span className="text-[9px] text-slate-400 mt-2 font-medium">High attendance reward tier</span>
        </div>

        <div className="premium-card p-4 flex flex-col justify-between">
          <span className="text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">Payroll Status</span>
          <span className="text-xl font-bold text-slate-700 dark:text-zinc-200 tracking-tight mt-1">
            {payrollStats.paidCount} Paid / {payrollStats.pendingCount} Pending
          </span>
          <span className="text-[9px] text-slate-400 mt-2 font-medium">Payment verification required</span>
        </div>
      </div>

      {/* Salary Roster list */}
      <div className="premium-card p-5">
        <h3 className="text-sm font-semibold text-slate-800 dark:text-zinc-200 mb-4">Salary Ledger</h3>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs text-slate-500 dark:text-zinc-400">
            <thead>
              <tr className="border-b border-slate-100 dark:border-zinc-800 text-slate-400 dark:text-zinc-500 font-semibold">
                <th className="py-3 px-3">Employee Name</th>
                <th className="py-3 px-3">Base Salary</th>
                <th className="py-3 px-3">Travel Allowance</th>
                <th className="py-3 px-3">Bonus Incentives</th>
                <th className="py-3 px-3">Penalties</th>
                <th className="py-3 px-3">Total Compensation</th>
                <th className="py-3 px-3">Payment Status</th>
                <th className="py-3 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-zinc-850">
              {salaries.filter(s => s.month === monthFilter).map(sal => {
                const emp = employees.find(e => e.id === sal.employeeId);
                const totalComp = sal.baseSalary + sal.travelAllowance + sal.bonus - sal.penalty;
                return (
                  <tr key={sal.id} className="hover:bg-slate-50/50 dark:hover:bg-zinc-850/50 transition-colors">
                    <td className="py-3.5 px-3">
                      <div className="flex items-center gap-2.5">
                        <img src={emp?.photo} alt={emp?.name} className="w-8 h-8 rounded-full object-cover shrink-0" />
                        <div>
                          <span className="font-bold text-slate-800 dark:text-zinc-250 block">{emp?.name}</span>
                          <span className="text-[9px] text-slate-400 block">{emp?.designation}</span>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 font-semibold text-slate-700 dark:text-zinc-300">{formatCurrency(sal.baseSalary)}</td>
                    <td className="py-3.5 px-3 font-semibold text-slate-700 dark:text-zinc-300">{formatCurrency(sal.travelAllowance)}</td>
                    <td className="py-3.5 px-3 font-bold text-emerald-600 dark:text-emerald-450">+{formatCurrency(sal.bonus)}</td>
                    <td className="py-3.5 px-3 font-bold text-rose-600 dark:text-rose-450">-{formatCurrency(sal.penalty)}</td>
                    <td className="py-3.5 px-3 font-bold text-slate-850 dark:text-zinc-100">{formatCurrency(totalComp)}</td>
                    <td className="py-3.5 px-3">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                        sal.payStatus === 'Paid' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400' : 'bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400'
                      }`}>
                        {sal.payStatus}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-right">
                      <button
                        onClick={() => setSelectedSalId(sal.id)}
                        className="px-2.5 py-1.5 text-[10px] font-bold border border-slate-200 dark:border-zinc-800 rounded-lg text-slate-600 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800 transition-colors"
                      >
                        Preview Slip
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* PDF PAYSLIP PREVIEW MODAL */}
      <AnimatePresence>
        {selectedSalId && selectedSal && selectedEmp && (
          <div className="fixed inset-0 bg-slate-900/60 dark:bg-zinc-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setSelectedSalId(null)}>
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl shadow-2xl p-6 w-full max-w-xl flex flex-col"
              onClick={e => e.stopPropagation()}
            >
              {/* Slip Header */}
              <div className="flex justify-between items-start pb-4 border-b border-slate-100 dark:border-zinc-800">
                <div>
                  <h3 className="font-bold text-sm text-slate-800 dark:text-zinc-150">Bharat SFA Corporate Payroll</h3>
                  <span className="text-[10px] text-slate-400">Pay slip profile for month: {selectedSal.month}</span>
                </div>
                <button onClick={() => setSelectedSalId(null)} className="p-1 text-slate-400 hover:text-slate-600 rounded-lg">
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* PDF Slip body */}
              <div className="py-5 space-y-4 text-xs">
                
                {/* Employee / Company Info */}
                <div className="grid grid-cols-2 gap-4 bg-slate-50 dark:bg-zinc-850/50 p-4 rounded-xl border border-slate-100 dark:border-zinc-800/40">
                  <div>
                    <span className="text-[10px] text-slate-400 block mb-0.5">Disbursed Company</span>
                    <span className="font-bold text-slate-800 dark:text-zinc-200 block">Bharat Sales Force SFA Pvt Ltd</span>
                    <span className="text-[10px] text-slate-400 block">New Delhi Corporate Head Office</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block mb-0.5 font-semibold">Billed Employee</span>
                    <span className="font-bold text-slate-800 dark:text-zinc-200 block">{selectedEmp.name}</span>
                    <span className="text-[10px] text-slate-400 block">{selectedEmp.designation} ({selectedEmp.employeeId})</span>
                  </div>
                </div>

                {/* Payroll line items */}
                <div className="space-y-2">
                  <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500">Compensation Elements</h4>
                  <div className="divide-y divide-slate-100 dark:divide-zinc-800 text-[11px] font-semibold text-slate-600 dark:text-zinc-400">
                    <div className="flex justify-between py-2">
                      <span>Monthly Base Salary</span>
                      <span className="text-slate-800 dark:text-zinc-200">{formatCurrency(selectedSal.baseSalary)}</span>
                    </div>
                    <div className="flex justify-between py-2">
                      <span>Mileage Mileage Allowance (GPS Logged)</span>
                      <span className="text-slate-800 dark:text-zinc-200">{formatCurrency(selectedSal.travelAllowance)}</span>
                    </div>
                    <div className="flex justify-between py-2">
                      <span>Attendance Performance Bonus</span>
                      <span className="text-emerald-600">+{formatCurrency(selectedSal.bonus)}</span>
                    </div>
                    <div className="flex justify-between py-2">
                      <span>Late Check-in Penalties</span>
                      <span className="text-rose-600">-{formatCurrency(selectedSal.penalty)}</span>
                    </div>
                  </div>
                </div>

                <div className="h-px bg-slate-200 dark:bg-zinc-800 my-2" />

                {/* Grand Total */}
                <div className="flex justify-between items-center text-sm font-bold text-slate-800 dark:text-zinc-150">
                  <span>Net Disbursed Pay (USD)</span>
                  <span>{formatCurrency(selectedSal.baseSalary + selectedSal.travelAllowance + selectedSal.bonus - selectedSal.penalty)}</span>
                </div>
              </div>

              {/* Actions footer */}
              <div className="flex justify-end gap-2 pt-4 border-t border-slate-100 dark:border-zinc-800">
                {selectedSal.payStatus === 'Pending' ? (
                  <button
                    onClick={() => {
                      processSalaryPayment(selectedSal.id);
                      setSelectedSalId(null);
                      toast.success("Disbursement approved for bank wire transfer");
                    }}
                    className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow-md"
                  >
                    <CheckCircle className="w-3.5 h-3.5" /> Approve Disbursement
                  </button>
                ) : (
                  <div className="flex items-center gap-1 text-emerald-600 text-xs font-bold mr-auto bg-emerald-50 dark:bg-emerald-950/20 px-3 py-1.5 rounded-lg border border-emerald-100 dark:border-emerald-900">
                    <CheckCircle className="w-4 h-4" /> Bank Transfer Completed
                  </div>
                )}
                <button
                  onClick={() => {
                    toast.success("Sending slips to print queue...");
                    window.print();
                  }}
                  className="flex items-center gap-1.5 px-4 py-2 border border-slate-200 dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-800 rounded-lg text-xs font-semibold text-slate-500"
                >
                  <Printer className="w-3.5 h-3.5" /> Print
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
