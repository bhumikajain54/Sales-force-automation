import { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, User, Phone, MapPin, 
  Map as MapIcon, Grid, List, X, ExternalLink
} from 'lucide-react';
import L from 'leaflet';
import { useSalesStore } from '../store/store';
import { formatCurrency } from '../utils/helpers';
import toast from 'react-hot-toast';

export default function Counters() {
  const { counters, employees, orders, updateCounter } = useSalesStore();

  const [viewMode, setViewMode] = useState<'table' | 'grid' | 'map'>('table');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  
  // Selection state
  const [selectedCtrId, setSelectedCtrId] = useState<string | null>(null);

  // Map references
  const scatterMapContainerRef = useRef<HTMLDivElement>(null);
  const scatterMapRef = useRef<L.Map | null>(null);
  const scatterMarkersRef = useRef<Record<string, L.Marker>>({});

  // 1. Process Filters
  const filteredCounters = useMemo(() => {
    return counters.filter(ctr => {
      const matchesSearch = 
        ctr.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ctr.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ctr.owner.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesCategory = categoryFilter === 'All' || ctr.category === categoryFilter;

      return matchesSearch && matchesCategory;
    });
  }, [counters, searchQuery, categoryFilter]);

  const selectedCtr = counters.find(c => c.id === selectedCtrId);

  // Assigned Employee object
  const assignedEmp = useMemo(() => {
    if (!selectedCtr) return null;
    return employees.find(e => e.id === selectedCtr.assignedEmployeeId);
  }, [employees, selectedCtr]);

  // Visit Orders List
  const counterOrders = useMemo(() => {
    if (!selectedCtrId) return [];
    return orders.filter(o => o.counterId === selectedCtrId).slice(0, 5);
  }, [orders, selectedCtrId]);

  // 2. Initialize Scatter Map (only when viewMode is 'map')
  useEffect(() => {
    if (viewMode !== 'map' || !scatterMapContainerRef.current) return;

    if (!scatterMapRef.current) {
      scatterMapRef.current = L.map(scatterMapContainerRef.current, {
        center: [37.7749, -122.4194],
        zoom: 12.5,
        zoomControl: false
      });

      L.control.zoom({ position: 'topright' }).addTo(scatterMapRef.current);

      L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; OpenStreetMap'
      }).addTo(scatterMapRef.current);
    }

    // Clear old markers
    Object.values(scatterMarkersRef.current).forEach(m => m.remove());
    scatterMarkersRef.current = {};

    // Plot filtered counters
    filteredCounters.forEach(ctr => {
      // Determine marker color based on category
      const color = 
        ctr.category === 'Supermarket' ? '#6366f1' :
        ctr.category === 'Grocery' ? '#10b981' :
        ctr.category === 'Pharmacy' ? '#f59e0b' : '#3b82f6';

      const icon = L.divIcon({
        className: 'scatter-counter-marker',
        html: `
          <div class="relative group">
            <div class="w-7 h-7 rounded-xl bg-white dark:bg-zinc-800 border-2 shadow-md flex items-center justify-center font-bold text-xs" style="border-color: ${color}">
              🏪
            </div>
          </div>
        `,
        iconSize: [28, 28],
        iconAnchor: [14, 14]
      });

      const marker = L.marker([ctr.lat, ctr.lng], { icon })
        .addTo(scatterMapRef.current!)
        .on('click', () => {
          setSelectedCtrId(ctr.id);
        });

      scatterMarkersRef.current[ctr.id] = marker;
    });

    return () => {
      // Keep map reference intact but cleanup markers on destruction
    };
  }, [viewMode, filteredCounters]);

  // Zoom map to selected counter
  useEffect(() => {
    if (viewMode !== 'map' || !scatterMapRef.current || !selectedCtrId) return;
    const ctr = counters.find(c => c.id === selectedCtrId);
    if (ctr) {
      scatterMapRef.current.setView([ctr.lat, ctr.lng], 15, { animate: true });
    }
  }, [selectedCtrId]);

  return (
    <div className="space-y-6 animate-fade-in font-sans h-full">
      
      {/* Module Title & View Toggles */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-zinc-50">Counter Management</h1>
          <p className="text-sm text-slate-500 dark:text-zinc-400">Map retail outlets, track visiting intervals, and analyze conversion metrics.</p>
        </div>

        {/* View selector buttons */}
        <div className="flex items-center bg-slate-100 dark:bg-zinc-850 p-1 border border-slate-200 dark:border-zinc-800 rounded-lg">
          <button
            onClick={() => setViewMode('table')}
            className={`p-1.5 rounded-md text-xs font-semibold flex items-center gap-1 transition-all ${
              viewMode === 'table' ? 'bg-white dark:bg-zinc-750 text-slate-800 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-800 dark:text-zinc-400'
            }`}
          >
            <List className="w-3.5 h-3.5" /> Table List
          </button>
          <button
            onClick={() => setViewMode('grid')}
            className={`p-1.5 rounded-md text-xs font-semibold flex items-center gap-1 transition-all ${
              viewMode === 'grid' ? 'bg-white dark:bg-zinc-750 text-slate-800 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-800 dark:text-zinc-400'
            }`}
          >
            <Grid className="w-3.5 h-3.5" /> Card Grid
          </button>
          <button
            onClick={() => setViewMode('map')}
            className={`p-1.5 rounded-md text-xs font-semibold flex items-center gap-1 transition-all ${
              viewMode === 'map' ? 'bg-white dark:bg-zinc-750 text-slate-800 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-800 dark:text-zinc-400'
            }`}
          >
            <MapIcon className="w-3.5 h-3.5" /> Scatter Map
          </button>
        </div>
      </div>

      {/* Main grid with detail panel */}
      <div className="flex flex-col lg:flex-row gap-6 items-start h-full">
        
        {/* Core Roster Workspace */}
        <div className={`w-full transition-all duration-300 ${selectedCtrId ? 'lg:w-[58%]' : 'w-full'}`}>
          
          {/* Filters Area */}
          <div className="premium-card p-4 mb-6 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <span className="absolute inset-y-0 left-3 flex items-center text-slate-400">
                <Search className="w-4 h-4" />
              </span>
              <input
                type="text"
                placeholder="Search counter name, owner name..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-850 hover:bg-slate-100 dark:hover:bg-zinc-800 focus:outline-none focus:ring-1 focus:ring-brand-500 rounded-lg text-slate-700 dark:text-zinc-200 font-medium"
              />
            </div>
            
            <select
              value={categoryFilter}
              onChange={e => setCategoryFilter(e.target.value)}
              className="px-3 py-2 text-xs border border-slate-200 dark:border-zinc-800 bg-transparent rounded-lg focus:outline-none dark:bg-zinc-900 font-medium text-slate-500 dark:text-zinc-400"
            >
              <option value="All">All Categories</option>
              <option value="Supermarket">Supermarket</option>
              <option value="Grocery">Grocery</option>
              <option value="Pharmacy">Pharmacy</option>
              <option value="Wholesale">Wholesale</option>
            </select>
          </div>

          {/* Render Active View */}
          
          {/* A. TABLE VIEW */}
          {viewMode === 'table' && (
            <div className="premium-card p-5">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs text-slate-500 dark:text-zinc-400">
                  <thead>
                    <tr className="border-b border-slate-100 dark:border-zinc-800 text-slate-400 dark:text-zinc-500 font-semibold">
                      <th className="py-3 px-3">Outlet Store</th>
                      <th className="py-3 px-3">Category</th>
                      <th className="py-3 px-3">Owner Details</th>
                      <th className="py-3 px-3">Performance Index</th>
                      <th className="py-3 px-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-zinc-850">
                    {filteredCounters.map(ctr => {
                      const isSelected = ctr.id === selectedCtrId;
                      return (
                        <tr 
                          key={ctr.id}
                          onClick={() => setSelectedCtrId(ctr.id)}
                          className={`hover:bg-slate-50/50 dark:hover:bg-zinc-850 transition-colors cursor-pointer ${
                            isSelected ? 'bg-brand-50/20 dark:bg-brand-950/10 font-medium' : ''
                          }`}
                        >
                          <td className="py-3.5 px-3">
                            <div className="flex items-center gap-3">
                              <span className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 flex items-center justify-center shrink-0">
                                🏪
                              </span>
                              <div>
                                <span className="font-bold text-slate-850 dark:text-zinc-100 block">{ctr.name}</span>
                                <span className="text-[10px] text-slate-400 dark:text-zinc-500 block truncate max-w-[150px]">{ctr.address}</span>
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-3 font-semibold">
                            <span className={`inline-flex px-2 py-0.5 rounded-full text-[9px] font-bold ${
                              ctr.category === 'Supermarket' ? 'bg-brand-50 text-brand-600 dark:bg-brand-950/20' :
                              ctr.category === 'Grocery' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20' :
                              ctr.category === 'Pharmacy' ? 'bg-amber-50 text-amber-600 dark:bg-amber-950/20' : 'bg-sky-50 text-sky-600'
                            }`}>
                              {ctr.category}
                            </span>
                          </td>
                          <td className="py-3.5 px-3">
                            <span className="font-semibold text-slate-700 dark:text-zinc-300 block">{ctr.owner}</span>
                            <span className="text-[10px] text-slate-400 dark:text-zinc-500 block">{ctr.phone}</span>
                          </td>
                          <td className="py-3.5 px-3">
                            <div className="flex items-center gap-2">
                              <div className="w-16 bg-slate-100 dark:bg-zinc-800 rounded-full h-1.5 overflow-hidden">
                                <div 
                                  className={`h-1.5 rounded-full ${
                                    ctr.monthlyPerformance > 80 ? 'bg-emerald-500' :
                                    ctr.monthlyPerformance > 65 ? 'bg-amber-500' : 'bg-rose-500'
                                  }`} 
                                  style={{ width: `${ctr.monthlyPerformance}%` }}
                                />
                              </div>
                              <span className="font-bold text-slate-750 dark:text-zinc-300 text-[10px]">{ctr.monthlyPerformance}%</span>
                            </div>
                          </td>
                          <td className="py-3.5 px-3 text-right">
                            <button className="p-1 text-slate-400 hover:text-brand-600 rounded-lg">
                              <ExternalLink className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* B. GRID VIEW */}
          {viewMode === 'grid' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredCounters.map(ctr => {
                const isSelected = ctr.id === selectedCtrId;
                return (
                  <div 
                    key={ctr.id}
                    onClick={() => setSelectedCtrId(ctr.id)}
                    className={`premium-card p-5 cursor-pointer flex flex-col justify-between ${
                      isSelected ? 'border-2 border-brand-500' : ''
                    }`}
                  >
                    <div>
                      <div className="flex justify-between items-start mb-3">
                        <span className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/20 dark:text-indigo-400 flex items-center justify-center text-lg">
                          🏪
                        </span>
                        <span className="text-[10px] font-bold text-slate-400 dark:text-zinc-500">{ctr.category}</span>
                      </div>
                      <h3 className="font-bold text-sm text-slate-800 dark:text-zinc-100 truncate">{ctr.name}</h3>
                      <p className="text-[10px] text-slate-400 dark:text-zinc-500 truncate mb-3 flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-slate-400 shrink-0" /> {ctr.address}
                      </p>
                    </div>

                    <div className="h-px bg-slate-100 dark:bg-zinc-800/80 my-3" />

                    <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-zinc-400 font-semibold">
                      <span>Owner: {ctr.owner}</span>
                      <span className="text-slate-700 dark:text-zinc-200 font-bold bg-slate-50 dark:bg-zinc-850 px-2 py-0.5 rounded">
                        Index: {ctr.monthlyPerformance}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* C. MAP VIEW */}
          {viewMode === 'map' && (
            <div className="premium-card overflow-hidden h-[60vh] relative border-slate-200 dark:border-zinc-850">
              <div ref={scatterMapContainerRef} className="w-full h-full" />
            </div>
          )}
        </div>

        {/* DETAILS DRAWER */}
        <AnimatePresence>
          {selectedCtr && (
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="w-full lg:w-[40%] premium-card p-5 flex flex-col sticky top-20 self-stretch"
            >
              <div className="flex justify-between items-start mb-5">
                <div className="flex items-center gap-3">
                  <span className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/20 dark:text-indigo-400 flex items-center justify-center text-xl shrink-0">
                    🏪
                  </span>
                  <div>
                    <h3 className="font-bold text-sm text-slate-800 dark:text-zinc-100">{selectedCtr.name}</h3>
                    <span className="text-[10px] font-bold text-brand-600 uppercase tracking-wider">{selectedCtr.category}</span>
                  </div>
                </div>
                <button onClick={() => setSelectedCtrId(null)} className="p-1 text-slate-400 hover:text-slate-600 rounded-lg">
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Outlet details */}
              <div className="flex-1 overflow-y-auto space-y-5 text-xs">
                
                <div className="space-y-3 p-4 bg-slate-50 dark:bg-zinc-850/50 rounded-xl border border-slate-100 dark:border-zinc-800/40">
                  <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500">Contact Information</h4>
                  <div className="space-y-2 text-slate-700 dark:text-zinc-200 font-semibold">
                    <div className="flex items-center gap-2"><User className="w-3.5 h-3.5 text-slate-400" /> Owner: {selectedCtr.owner}</div>
                    <div className="flex items-center gap-2"><Phone className="w-3.5 h-3.5 text-slate-400" /> Phone: {selectedCtr.phone}</div>
                    <div className="flex items-center gap-2"><MapPin className="w-3.5 h-3.5 text-slate-400" /> Address: {selectedCtr.address}</div>
                  </div>
                </div>

                {/* Assigned Sales Rep */}
                <div className="space-y-3 p-4 bg-slate-50 dark:bg-zinc-850/50 rounded-xl border border-slate-100 dark:border-zinc-800/40">
                  <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500">Assigned Representative</h4>
                  {assignedEmp ? (
                    <div className="flex items-center gap-3">
                      <img src={assignedEmp.photo} alt={assignedEmp.name} className="w-9 h-9 rounded-full object-cover" />
                      <div>
                        <span className="font-bold text-slate-800 dark:text-zinc-200 block">{assignedEmp.name}</span>
                        <span className="text-[10px] text-slate-400 block">{assignedEmp.designation}</span>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <p className="text-[11px] text-slate-400">No representative assigned to this outlet yet.</p>
                      <select 
                        onChange={(e) => {
                          if (e.target.value) {
                            // Assign route of selected employee to counter, or direct assign
                            updateCounter(selectedCtr.id, { assignedEmployeeId: e.target.value });
                            toast.success("Representative assigned to outlet (Mock)");
                          }
                        }}
                        className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-zinc-800 bg-transparent rounded-lg focus:outline-none dark:bg-zinc-900"
                      >
                        <option value="">Assign Representative...</option>
                        {employees.map(emp => (
                          <option key={emp.id} value={emp.id}>{emp.name}</option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                {/* Finance and Performance Indices */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-50 dark:bg-zinc-850/50 p-3 rounded-xl border border-slate-100 dark:border-zinc-800/40">
                    <span className="text-[10px] text-slate-400 block font-semibold mb-1">Total Orders placed</span>
                    <span className="text-sm font-bold text-slate-850 dark:text-zinc-200">{selectedCtr.totalOrdersCount} orders</span>
                  </div>
                  <div className="bg-slate-50 dark:bg-zinc-850/50 p-3 rounded-xl border border-slate-100 dark:border-zinc-800/40">
                    <span className="text-[10px] text-slate-400 block font-semibold mb-1">Lifetime Revenue</span>
                    <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">{formatCurrency(selectedCtr.totalRevenue)}</span>
                  </div>
                </div>

                {/* Recent checkin audits list */}
                <div className="space-y-3">
                  <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500">Recent Order History</h4>
                  {counterOrders.map(ord => (
                    <div key={ord.id} className="flex justify-between items-center p-2.5 rounded-lg border border-slate-100 dark:border-zinc-850 text-xs">
                      <div>
                        <span className="font-bold text-slate-700 dark:text-zinc-300 block">{ord.invoiceNumber}</span>
                        <span className="text-[10px] text-slate-400">{new Date(ord.date).toLocaleDateString()}</span>
                      </div>
                      <span className="font-bold text-slate-800 dark:text-zinc-200">{formatCurrency(ord.totalAmount)}</span>
                    </div>
                  ))}
                  {counterOrders.length === 0 && (
                    <p className="text-[10px] text-center text-slate-400 dark:text-zinc-600 py-3">No orders linked to this retailer.</p>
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
