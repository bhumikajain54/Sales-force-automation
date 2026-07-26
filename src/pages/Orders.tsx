import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, Kanban, List, 
  ArrowRight, Clock, X,
  Printer, Download
} from 'lucide-react';
import { useSalesStore } from '../store/store';
import { formatCurrency } from '../utils/helpers';
import toast from 'react-hot-toast';

const STAGES = ['Draft', 'Pending', 'Approved', 'Dispatched', 'Delivered'] as const;

export default function Orders() {
  const { orders, employees, updateOrderStatus, selectedOrderId, setSelectedOrderId } = useSalesStore();

  const [viewMode, setViewMode] = useState<'kanban' | 'table'>('kanban');
  const [searchQuery, setSearchQuery] = useState('');
  const [stageFilter, setStageFilter] = useState('All');

  // Filters application
  const filteredOrders = useMemo(() => {
    return orders.filter(ord => {
      const matchesSearch = 
        ord.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ord.customerName.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesStage = stageFilter === 'All' || ord.status === stageFilter;

      return matchesSearch && matchesStage;
    });
  }, [orders, searchQuery, stageFilter]);

  const selectedOrder = orders.find(o => o.id === selectedOrderId);

  // Assigned Employee
  const assignedEmp = useMemo(() => {
    if (!selectedOrder) return null;
    return employees.find(e => e.id === selectedOrder.employeeId);
  }, [employees, selectedOrder]);

  // Invoice calculations
  const invoiceCalculations = useMemo(() => {
    if (!selectedOrder) return { subtotal: 0, tax: 0, total: 0 };
    const subtotal = selectedOrder.items.reduce((sum, item) => sum + item.quantity * item.price, 0);
    const tax = subtotal * 0.0825; // 8.25% SF Tax
    const total = subtotal + tax;
    return { subtotal, tax, total };
  }, [selectedOrder]);

  // Kanban Columns partition
  const kanbanColumns = useMemo(() => {
    const columns: Record<typeof STAGES[number], typeof orders> = {
      Draft: [],
      Pending: [],
      Approved: [],
      Dispatched: [],
      Delivered: []
    };

    filteredOrders.forEach(ord => {
      if (columns[ord.status]) {
        columns[ord.status].push(ord);
      }
    });

    return columns;
  }, [filteredOrders]);

  return (
    <div className="space-y-6 animate-fade-in font-sans">
      
      {/* Module Title & Views switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-zinc-50">Order Management</h1>
          <p className="text-sm text-slate-500 dark:text-zinc-400">Review retail sales orders, approve billing invoices, and oversee dispatch pipelines.</p>
        </div>

        <div className="flex items-center bg-slate-100 dark:bg-zinc-850 p-1 border border-slate-200 dark:border-zinc-800 rounded-lg select-none">
          <button
            onClick={() => setViewMode('kanban')}
            className={`p-1.5 rounded-md text-xs font-semibold flex items-center gap-1 transition-all ${
              viewMode === 'kanban' ? 'bg-white dark:bg-zinc-750 text-slate-800 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-800 dark:text-zinc-400'
            }`}
          >
            <Kanban className="w-3.5 h-3.5" /> Kanban Board
          </button>
          <button
            onClick={() => setViewMode('table')}
            className={`p-1.5 rounded-md text-xs font-semibold flex items-center gap-1 transition-all ${
              viewMode === 'table' ? 'bg-white dark:bg-zinc-750 text-slate-800 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-800 dark:text-zinc-400'
            }`}
          >
            <List className="w-3.5 h-3.5" /> Data Table
          </button>
        </div>
      </div>

      {/* Main Workspace split */}
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        
        {/* Workspace body */}
        <div className={`w-full transition-all duration-300 ${selectedOrderId ? 'lg:w-[58%]' : 'w-full'}`}>
          
          {/* Filters Bar */}
          <div className="premium-card p-4 mb-6 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <span className="absolute inset-y-0 left-3 flex items-center text-slate-400">
                <Search className="w-4 h-4" />
              </span>
              <input
                type="text"
                placeholder="Search invoice number, retailer..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-850 hover:bg-slate-100 dark:hover:bg-zinc-800 focus:outline-none focus:ring-1 focus:ring-brand-500 rounded-lg text-slate-700 dark:text-zinc-200 font-medium"
              />
            </div>
            
            <select
              value={stageFilter}
              onChange={e => setStageFilter(e.target.value)}
              className="px-3 py-2 text-xs border border-slate-200 dark:border-zinc-800 bg-transparent rounded-lg focus:outline-none dark:bg-zinc-900 font-medium text-slate-500 dark:text-zinc-400"
            >
              <option value="All">All Stages</option>
              {STAGES.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          {/* RENDERING DYNAMIC VIEW */}
          
          {/* A. KANBAN VIEW */}
          {viewMode === 'kanban' && (
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 overflow-x-auto pb-4">
              {STAGES.map(stage => {
                const stageOrders = kanbanColumns[stage] || [];
                return (
                  <div key={stage} className="bg-slate-100/50 dark:bg-zinc-900/40 p-3 rounded-xl border border-slate-150 dark:border-zinc-850/60 flex flex-col min-h-[500px]">
                    <div className="flex justify-between items-center mb-3 px-1">
                      <span className="text-xs font-bold text-slate-800 dark:text-zinc-300">{stage}</span>
                      <span className="text-[10px] font-bold text-slate-400 bg-slate-200/50 dark:bg-zinc-800 px-2 py-0.5 rounded-full">
                        {stageOrders.length}
                      </span>
                    </div>
                    
                    <div className="space-y-3 flex-1 overflow-y-auto max-h-[70vh]">
                      {stageOrders.map(ord => (
                        <div 
                          key={ord.id}
                          onClick={() => setSelectedOrderId(ord.id)}
                          className="bg-white dark:bg-zinc-900 p-3 rounded-lg border border-slate-100 dark:border-zinc-850 shadow-sm hover:shadow-md cursor-pointer group relative flex flex-col justify-between"
                        >
                          <div>
                            <span className="text-[10px] font-bold text-slate-400 block mb-1">{ord.invoiceNumber}</span>
                            <span className="text-xs font-bold text-slate-800 dark:text-zinc-200 block truncate group-hover:text-brand-600 transition-colors">
                              {ord.customerName}
                            </span>
                            <span className="text-[10px] text-slate-400 block mt-1">
                              {new Date(ord.date).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                            </span>
                          </div>

                          <div className="flex justify-between items-center mt-3 pt-2 border-t border-slate-50 dark:border-zinc-850/60">
                            <span className="text-xs font-bold text-slate-700 dark:text-zinc-200">{formatCurrency(ord.totalAmount)}</span>
                            
                            {/* Simple Quick Action Button to advance stage */}
                            {stage !== 'Delivered' && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  const nextIdx = STAGES.indexOf(stage) + 1;
                                  updateOrderStatus(ord.id, STAGES[nextIdx]);
                                  toast.success(`Advanced to stage: ${STAGES[nextIdx]}`);
                                }}
                                className="p-1 rounded bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-400 hover:text-slate-700 dark:bg-zinc-850 dark:border-zinc-800"
                                title={`Advance order to ${STAGES[STAGES.indexOf(stage) + 1]}`}
                              >
                                <ArrowRight className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        </div>
                      ))}

                      {stageOrders.length === 0 && (
                        <div className="py-8 text-center text-slate-400 dark:text-zinc-600 text-[10px] font-medium border-2 border-dashed border-slate-200 dark:border-zinc-800/80 rounded-lg">
                          No orders in this stage
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* B. TABLE VIEW */}
          {viewMode === 'table' && (
            <div className="premium-card p-5">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs text-slate-500 dark:text-zinc-400">
                  <thead>
                    <tr className="border-b border-slate-100 dark:border-zinc-800 text-slate-400 dark:text-zinc-500 font-semibold">
                      <th className="py-3 px-3">Invoice No</th>
                      <th className="py-3 px-3">Retail Outlet</th>
                      <th className="py-3 px-3">Invoice Date</th>
                      <th className="py-3 px-3">Status Pipeline</th>
                      <th className="py-3 px-3 text-right">Invoice Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-zinc-850">
                    {filteredOrders.map(ord => {
                      const isSelected = ord.id === selectedOrderId;
                      return (
                        <tr 
                          key={ord.id}
                          onClick={() => setSelectedOrderId(ord.id)}
                          className={`hover:bg-slate-50/50 dark:hover:bg-zinc-850 transition-colors cursor-pointer ${
                            isSelected ? 'bg-brand-50/20 dark:bg-brand-950/10 font-medium' : ''
                          }`}
                        >
                          <td className="py-3.5 px-3 font-semibold text-slate-800 dark:text-zinc-300">
                            {ord.invoiceNumber}
                          </td>
                          <td className="py-3.5 px-3">
                            <span className="font-bold text-slate-850 dark:text-zinc-200 block">{ord.customerName}</span>
                          </td>
                          <td className="py-3.5 px-3">
                            {new Date(ord.date).toLocaleDateString()}
                          </td>
                          <td className="py-3.5 px-3">
                            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-bold ${
                              ord.status === 'Delivered' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400' :
                              ord.status === 'Approved' ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/20 dark:text-indigo-400' :
                              ord.status === 'Pending' ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400' :
                              'bg-slate-100 text-slate-600'
                            }`}>
                              {ord.status}
                            </span>
                          </td>
                          <td className="py-3.5 px-3 text-right font-bold text-slate-800 dark:text-zinc-200">
                            {formatCurrency(ord.totalAmount)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* DETAILS INVOICE DRAWER */}
        <AnimatePresence>
          {selectedOrder && (
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="w-full lg:w-[40%] premium-card p-5 flex flex-col sticky top-20 self-stretch z-10"
            >
              <div className="flex justify-between items-start mb-5 pb-3 border-b border-slate-100 dark:border-zinc-800">
                <div>
                  <h3 className="font-bold text-sm text-slate-800 dark:text-zinc-100">Invoice Details</h3>
                  <span className="text-[10px] font-semibold text-slate-400">{selectedOrder.invoiceNumber}</span>
                </div>
                <button onClick={() => setSelectedOrderId(null)} className="p-1 text-slate-400 hover:text-slate-600 rounded-lg">
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Invoice slip */}
              <div className="flex-1 overflow-y-auto space-y-5 text-xs">
                
                {/* Status timelines */}
                <div className="flex justify-between items-center p-3 bg-slate-50 dark:bg-zinc-850 rounded-xl border border-slate-100 dark:border-zinc-800/40">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-amber-500" />
                    <span className="font-semibold text-slate-700 dark:text-zinc-300">Status: {selectedOrder.status}</span>
                  </div>
                  
                  {/* Approval triggers */}
                  {selectedOrder.status === 'Pending' && (
                    <div className="flex gap-1.5">
                      <button 
                        onClick={() => {
                          updateOrderStatus(selectedOrder.id, 'Approved', 'Administrator');
                          toast.success('Invoice billing APPROVED');
                        }}
                        className="px-2.5 py-1 rounded bg-emerald-500 text-white font-bold hover:bg-emerald-600 transition-colors"
                      >
                        Approve
                      </button>
                      <button 
                        onClick={() => {
                          updateOrderStatus(selectedOrder.id, 'Draft', 'Administrator');
                          toast.error('Invoice REJECTED and returned to Drafts');
                        }}
                        className="px-2.5 py-1 rounded bg-rose-500 text-white font-bold hover:bg-rose-600 transition-colors"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>

                {/* Billing Address details */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-slate-400 block mb-0.5">Billed Retailer</span>
                    <span className="font-bold text-slate-800 dark:text-zinc-200">{selectedOrder.customerName}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-0.5">Sales Representative</span>
                    <span className="font-bold text-slate-850 dark:text-zinc-200">{assignedEmp?.name || 'Manual'}</span>
                  </div>
                </div>

                {/* Items Table */}
                <div className="space-y-2">
                  <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500">Invoice Items</h4>
                  <div className="border border-slate-100 dark:border-zinc-850 rounded-lg overflow-hidden">
                    <table className="w-full text-[11px] text-slate-600 dark:text-zinc-400">
                      <thead className="bg-slate-50 dark:bg-zinc-850 text-slate-400 font-semibold border-b border-slate-100 dark:border-zinc-850">
                        <tr>
                          <th className="py-2 px-3 text-left">Product</th>
                          <th className="py-2 px-3 text-center">Qty</th>
                          <th className="py-2 px-3 text-right">Price</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-zinc-850">
                        {selectedOrder.items.map((item, idx) => (
                          <tr key={idx}>
                            <td className="py-2 px-3 font-medium text-slate-800 dark:text-zinc-200">{item.productName}</td>
                            <td className="py-2 px-3 text-center">{item.quantity}</td>
                            <td className="py-2 px-3 text-right">{formatCurrency(item.price)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Pricing Calculation breakdown */}
                <div className="space-y-2 p-3 bg-slate-50 dark:bg-zinc-850/30 rounded-xl border border-slate-150 dark:border-zinc-800 text-[11px] font-medium text-slate-600 dark:text-zinc-400">
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span>{formatCurrency(invoiceCalculations.subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Tax (8.25% SF VAT):</span>
                    <span>{formatCurrency(invoiceCalculations.tax)}</span>
                  </div>
                  <div className="h-px bg-slate-200 dark:bg-zinc-800 my-1" />
                  <div className="flex justify-between text-xs font-bold text-slate-800 dark:text-zinc-200">
                    <span>Grand Total:</span>
                    <span>{formatCurrency(invoiceCalculations.total)}</span>
                  </div>
                </div>

                {/* Print and Download Actions */}
                <div className="flex gap-2">
                  <button 
                    onClick={() => {
                      toast.success("Sending invoice draft to printer...");
                      window.print();
                    }}
                    className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 border border-slate-200 dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-800 rounded-lg font-semibold text-slate-500"
                  >
                    <Printer className="w-3.5 h-3.5" /> Print
                  </button>
                  <button 
                    onClick={() => {
                      toast.success("Invoice PDF download completed (Mock)");
                    }}
                    className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg font-semibold shadow-sm"
                  >
                    <Download className="w-3.5 h-3.5" /> PDF Receipt
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
