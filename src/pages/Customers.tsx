import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, Phone, Mail, MapPin, 
  AlertCircle, X
} from 'lucide-react';
import { useSalesStore } from '../store/store';
import { formatCurrency } from '../utils/helpers';

export default function Customers() {
  const { customers, orders } = useSalesStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [outstandingFilter, setOutstandingFilter] = useState(false);
  const [selectedCustId, setSelectedCustId] = useState<string | null>(null);

  // 1. Process Filters
  const filteredCustomers = useMemo(() => {
    return customers.filter(cust => {
      const matchesSearch = 
        cust.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        cust.owner.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesOutstanding = !outstandingFilter || cust.outstandingAmount > 0;

      return matchesSearch && matchesOutstanding;
    });
  }, [customers, searchQuery, outstandingFilter]);

  const selectedCust = customers.find(c => c.id === selectedCustId);

  // Customer Orders log
  const customerOrders = useMemo(() => {
    if (!selectedCust) return [];
    return orders.filter(o => o.customerName === selectedCust.name);
  }, [orders, selectedCust]);

  return (
    <div className="space-y-6 animate-fade-in font-sans">
      
      {/* Module Title */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-zinc-50">Customer Accounts</h1>
        <p className="text-sm text-slate-500 dark:text-zinc-400">Manage client contact registers, outstanding balances, and account billing transactions.</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 items-start">
        
        {/* CUSTOMER DIRECTORY LIST */}
        <div className={`premium-card p-5 w-full transition-all duration-300 ${selectedCustId ? 'lg:w-[58%]' : 'w-full'}`}>
          
          {/* Filters Area */}
          <div className="flex flex-col sm:flex-row gap-3 mb-5 justify-between">
            <div className="relative flex-1">
              <span className="absolute inset-y-0 left-3 flex items-center text-slate-400">
                <Search className="w-4 h-4" />
              </span>
              <input
                type="text"
                placeholder="Search clients, shop owners..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-850 hover:bg-slate-100 dark:hover:bg-zinc-800 focus:outline-none focus:ring-1 focus:ring-brand-500 rounded-lg text-slate-700 dark:text-zinc-200 font-medium"
              />
            </div>

            <button
              onClick={() => setOutstandingFilter(!outstandingFilter)}
              className={`px-3 py-2 text-xs font-semibold rounded-lg border transition-all flex items-center gap-1.5 ${
                outstandingFilter 
                  ? 'bg-rose-50 text-rose-600 border-rose-200 dark:bg-rose-950/20' 
                  : 'border-slate-200 dark:border-zinc-800 text-slate-500'
              }`}
            >
              <AlertCircle className="w-4 h-4" /> Outstanding Balance Only
            </button>
          </div>

          {/* Directory Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredCustomers.map(cust => {
              const isSelected = cust.id === selectedCustId;
              return (
                <div
                  key={cust.id}
                  onClick={() => setSelectedCustId(cust.id)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer bg-white dark:bg-zinc-900 ${
                    isSelected 
                      ? 'border-brand-600 shadow-md ring-1 ring-brand-500' 
                      : 'border-slate-150 dark:border-zinc-850 hover:border-slate-200 hover:shadow-sm'
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold text-xs text-slate-800 dark:text-zinc-200 truncate max-w-[160px]">{cust.name}</h3>
                    {cust.outstandingAmount > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-450 text-[9px] font-bold">
                        Pending: {formatCurrency(cust.outstandingAmount)}
                      </span>
                    )}
                  </div>
                  
                  <p className="text-[10px] text-slate-400 mb-4 flex items-center gap-1 truncate">
                    <MapPin className="w-3.5 h-3.5" /> {cust.address}
                  </p>

                  <div className="h-px bg-slate-100 dark:bg-zinc-850 my-2" />

                  <div className="flex justify-between items-center text-[10px] text-slate-400 font-semibold">
                    <span>Total Billing: {formatCurrency(cust.totalRevenue)}</span>
                    <span className="text-slate-500 dark:text-zinc-400">Contact: {new Date(cust.lastContactDate).toLocaleDateString()}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* CUSTOMER INSPECTOR PANEL */}
        <AnimatePresence>
          {selectedCust && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="w-full lg:w-[40%] premium-card p-5 flex flex-col sticky top-20 self-stretch"
            >
              <div className="flex justify-between items-start mb-5 pb-3 border-b border-slate-100 dark:border-zinc-800">
                <div>
                  <h3 className="font-bold text-sm text-slate-800 dark:text-zinc-100">{selectedCust.name}</h3>
                  <span className="text-[10px] font-semibold text-slate-400">Owner: {selectedCust.owner}</span>
                </div>
                <button onClick={() => setSelectedCustId(null)} className="p-1 text-slate-400 hover:text-slate-600 rounded-lg">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto space-y-5 text-xs">
                
                {/* Account outstanding alert banner */}
                {selectedCust.outstandingAmount > 0 && (
                  <div className="p-3 rounded-lg bg-rose-50/50 border border-rose-100 text-rose-700 flex items-center gap-2 font-medium">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>This retailer has {formatCurrency(selectedCust.outstandingAmount)} outstanding invoice amount.</span>
                  </div>
                )}

                {/* Contact information card */}
                <div className="space-y-3 p-4 bg-slate-50 dark:bg-zinc-850/50 rounded-xl border border-slate-100 dark:border-zinc-800/40">
                  <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500">Contact Channels</h4>
                  <div className="space-y-2 text-slate-700 dark:text-zinc-200 font-semibold">
                    <div className="flex items-center gap-2"><Phone className="w-3.5 h-3.5 text-slate-400" /> Mobile: {selectedCust.phone}</div>
                    <div className="flex items-center gap-2"><Mail className="w-3.5 h-3.5 text-slate-400" /> Email: {selectedCust.email}</div>
                    <div className="flex items-center gap-2"><MapPin className="w-3.5 h-3.5 text-slate-400" /> Address: {selectedCust.address}</div>
                  </div>
                </div>

                {/* Billing Summary */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-50 dark:bg-zinc-850/50 p-3 rounded-xl border border-slate-100 dark:border-zinc-800/40">
                    <span className="text-[10px] text-slate-400 block font-semibold mb-1">Outstanding Balance</span>
                    <span className="text-sm font-bold text-rose-600 dark:text-rose-400">{formatCurrency(selectedCust.outstandingAmount)}</span>
                  </div>
                  <div className="bg-slate-50 dark:bg-zinc-850/50 p-3 rounded-xl border border-slate-100 dark:border-zinc-800/40">
                    <span className="text-[10px] text-slate-400 block font-semibold mb-1">Accumulated Sales</span>
                    <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">{formatCurrency(selectedCust.totalRevenue)}</span>
                  </div>
                </div>

                {/* Order logs */}
                <div className="space-y-3">
                  <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500">Account Billing History</h4>
                  {customerOrders.map(ord => (
                    <div key={ord.id} className="flex justify-between items-center p-2.5 rounded-lg border border-slate-100 dark:border-zinc-850 text-xs">
                      <div>
                        <span className="font-bold text-slate-700 dark:text-zinc-300 block">{ord.invoiceNumber}</span>
                        <span className="text-[10px] text-slate-400">{new Date(ord.date).toLocaleDateString()}</span>
                      </div>
                      <div className="text-right">
                        <span className="font-bold text-slate-800 dark:text-zinc-200 block">{formatCurrency(ord.totalAmount)}</span>
                        <span className="text-[9px] text-slate-400">{ord.status}</span>
                      </div>
                    </div>
                  ))}
                  {customerOrders.length === 0 && (
                    <p className="text-[10px] text-center text-slate-400 dark:text-zinc-600 py-3">No orders found for this client account.</p>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
