import { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, Battery, Wifi, Navigation, 
  Clock, ChevronRight, Phone, Mail, Compass, Play, Pause
} from 'lucide-react';
import L from 'leaflet';
import { useSalesStore } from '../store/store';
import { formatCurrency } from '../utils/helpers';

export default function LiveGPS() {
  const { 
    employees, 
    counters, 
    routes, 
    orders, 
    selectedEmployeeId, 
    setSelectedEmployeeId,
    isSimulationActive,
    toggleSimulation,
    simulationSpeed
  } = useSalesStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Online' | 'Idle' | 'Visiting' | 'Offline'>('All');
  const [showRoutes, setShowRoutes] = useState(true);
  const [showTimelineDrawer, setShowTimelineDrawer] = useState(true);

  // Map references
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const employeeMarkersRef = useRef<Record<string, L.Marker>>({});
  const counterMarkersRef = useRef<Record<string, L.Marker>>({});
  const routePolylinesRef = useRef<Record<string, L.Polyline>>({});

  // 1. Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    // Centered in San Francisco
    mapRef.current = L.map(mapContainerRef.current, {
      center: [37.7749, -122.4194],
      zoom: 13,
      zoomControl: false // Add it manually elsewhere for custom styling
    });

    // Add zoom controls
    L.control.zoom({ position: 'topright' }).addTo(mapRef.current);

    // Standard OpenStreetMap tiles
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(mapRef.current);

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  // 2. Render & Update Counter Markers
  useEffect(() => {
    if (!mapRef.current) return;

    // Clear old counter markers
    Object.values(counterMarkersRef.current).forEach(m => m.remove());
    counterMarkersRef.current = {};

    counters.forEach(ctr => {
      // Create custom DivIcon for counters
      const icon = L.divIcon({
        className: 'custom-counter-marker',
        html: `
          <div class="w-6 h-6 rounded-lg bg-indigo-600 text-white shadow-md border border-white flex items-center justify-center font-bold text-[9px] hover:scale-110 transition-transform">
            🏪
          </div>
        `,
        iconSize: [24, 24],
        iconAnchor: [12, 12]
      });

      const marker = L.marker([ctr.lat, ctr.lng], { icon })
        .addTo(mapRef.current!)
        .bindPopup(`
          <div class="p-2">
            <h4 class="font-bold text-xs text-slate-800 dark:text-zinc-100">${ctr.name}</h4>
            <p class="text-[10px] text-slate-500">${ctr.category} • ${ctr.address}</p>
            <p class="text-[9px] text-slate-400 mt-1 font-medium">Owner: ${ctr.owner}</p>
          </div>
        `);
      
      counterMarkersRef.current[ctr.id] = marker;
    });
  }, [counters]);

  // 3. Render & Update Employee Markers & Polylines
  useEffect(() => {
    if (!mapRef.current) return;

    // Clear old employee markers
    Object.values(employeeMarkersRef.current).forEach(m => m.remove());
    employeeMarkersRef.current = {};

    // Clear old route lines
    Object.values(routePolylinesRef.current).forEach(p => p.remove());
    routePolylinesRef.current = {};

    employees.forEach(emp => {
      if (emp.currentStatus === 'Offline') return;

      // Status color matching
      const statusColorClass = 
        emp.currentStatus === 'Online' ? 'bg-emerald-500 text-emerald-500' :
        emp.currentStatus === 'Idle' ? 'bg-amber-500 text-amber-500' :
        'bg-indigo-500 text-indigo-500'; // Visiting

      // Create custom pulsing DivIcon for employees
      const icon = L.divIcon({
        className: 'custom-employee-marker',
        html: `
          <div class="relative w-9 h-9">
            <!-- Pulsing Ring -->
            <div class="absolute -inset-1 rounded-full ${statusColorClass} opacity-40 animate-ping"></div>
            <!-- Avatar Ring -->
            <div class="relative w-9 h-9 rounded-full overflow-hidden border-2 border-white shadow-lg bg-slate-200">
              <img src="${emp.photo}" alt="${emp.name}" class="w-full h-full object-cover" />
            </div>
            <!-- Status Dot -->
            <span class="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-white ${
              emp.currentStatus === 'Online' ? 'bg-emerald-500' :
              emp.currentStatus === 'Idle' ? 'bg-amber-500' : 'bg-brand-500'
            }"></span>
          </div>
        `,
        iconSize: [36, 36],
        iconAnchor: [18, 18]
      });

      const marker = L.marker([emp.lat, emp.lng], { icon })
        .addTo(mapRef.current!)
        .on('click', () => {
          setSelectedEmployeeId(emp.id);
        });

      employeeMarkersRef.current[emp.id] = marker;

      // Draw assigned route polyline if showRoutes is toggled
      if (showRoutes && emp.routeId) {
        const route = routes.find(r => r.id === emp.routeId);
        if (route && route.pathPoints.length > 0) {
          // Build path coordinates. Include live employee location as start point
          const coords = [[emp.lat, emp.lng], ...route.pathPoints.slice(1)] as [number, number][];
          
          const polyline = L.polyline(coords, {
            color: emp.id === selectedEmployeeId ? '#6366f1' : '#94a3b8',
            weight: emp.id === selectedEmployeeId ? 4 : 2,
            dashArray: emp.id === selectedEmployeeId ? 'none' : '5, 8',
            opacity: emp.id === selectedEmployeeId ? 0.8 : 0.4
          }).addTo(mapRef.current!);

          routePolylinesRef.current[emp.id] = polyline;
        }
      }
    });
  }, [employees, routes, selectedEmployeeId, showRoutes]);

  // 4. Pan to selected employee
  useEffect(() => {
    if (!mapRef.current || !selectedEmployeeId) return;

    const selectedEmp = employees.find(e => e.id === selectedEmployeeId);
    if (selectedEmp && selectedEmp.currentStatus !== 'Offline') {
      mapRef.current.setView([selectedEmp.lat, selectedEmp.lng], 15, {
        animate: true,
        duration: 0.8
      });
      // Open Popup
      const marker = employeeMarkersRef.current[selectedEmployeeId];
      if (marker) {
        marker.bindPopup(`
          <div class="p-1 font-sans text-xs">
            <p class="font-bold text-slate-800">${selectedEmp.name}</p>
            <p class="text-[10px] text-slate-500">${selectedEmp.designation}</p>
            <p class="text-[10px] font-semibold text-brand-600 mt-1">${selectedEmp.currentAddress}</p>
          </div>
        `).openPopup();
      }
    }
  }, [selectedEmployeeId]);

  // Filters calculation
  const filteredEmployees = useMemo(() => {
    return employees.filter(emp => {
      const matchesSearch = 
        emp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        emp.employeeId.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesStatus = 
        statusFilter === 'All' || 
        emp.currentStatus === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [employees, searchQuery, statusFilter]);

  const selectedEmployee = employees.find(e => e.id === selectedEmployeeId);

  // Today's orders count for selected rep
  const selectedEmpOrdersToday = useMemo(() => {
    if (!selectedEmployeeId) return [];
    const todayStr = new Date().toISOString().split('T')[0];
    return orders.filter(o => o.employeeId === selectedEmployeeId && o.date.startsWith(todayStr));
  }, [orders, selectedEmployeeId]);

  // Check-ins for bottom timeline drawer
  const checkinsToday = useMemo(() => {
    if (!selectedEmployeeId) return [];
    const todayStr = new Date().toISOString().split('T')[0];
    return counters.filter(c => 
      c.assignedEmployeeId === selectedEmployeeId && 
      c.lastVisitDate && 
      c.lastVisitDate.startsWith(todayStr)
    ).sort((a, b) => new Date(a.lastVisitDate!).getTime() - new Date(b.lastVisitDate!).getTime());
  }, [counters, selectedEmployeeId]);

  return (
    <div className="h-[calc(100vh-100px)] -m-4 md:-m-6 flex flex-col overflow-hidden relative font-sans">
      
      {/* Simulation Controls Overlay banner */}
      <div className="absolute top-4 left-4 z-[999] flex items-center bg-white/95 dark:bg-zinc-900/95 border border-slate-200 dark:border-zinc-800 rounded-xl shadow-lg px-4 py-2 gap-4 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${isSimulationActive ? 'bg-emerald-500 animate-ping' : 'bg-amber-500'}`}></span>
          <span className="text-xs font-bold text-slate-700 dark:text-zinc-200">
            {isSimulationActive ? `GPS Ticker Active (${simulationSpeed}x)` : 'GPS Ticker Paused'}
          </span>
        </div>
        <div className="flex items-center gap-1.5 border-l border-slate-200 dark:border-zinc-800 pl-4">
          <button 
            onClick={toggleSimulation}
            className={`p-1.5 rounded-lg transition-all ${
              isSimulationActive ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/20' : 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20'
            }`}
          >
            {isSimulationActive ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
          </button>
          <button 
            onClick={() => setShowRoutes(!showRoutes)}
            className={`text-xs font-semibold px-2 py-1 rounded border ${
              showRoutes ? 'bg-brand-50 text-brand-600 border-brand-200 dark:bg-brand-950/30' : 'border-slate-200 dark:border-zinc-800 text-slate-400'
            }`}
          >
            Show Routes
          </button>
        </div>
      </div>

      <div className="flex-1 flex w-full relative overflow-hidden h-full">
        
        {/* LEFT PANEL: Employee Roster */}
        <aside className="w-80 bg-white dark:bg-zinc-900 border-r border-slate-200 dark:border-zinc-800 flex flex-col z-10 select-none">
          {/* Header Search & Filter */}
          <div className="p-4 border-b border-slate-100 dark:border-zinc-800/80 space-y-3">
            <div className="relative">
              <span className="absolute inset-y-0 left-3 flex items-center text-slate-400">
                <Search className="w-4 h-4" />
              </span>
              <input
                type="text"
                placeholder="Search sales team..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-850 hover:bg-slate-100 dark:hover:bg-zinc-800 focus:outline-none focus:ring-1 focus:ring-brand-500 rounded-lg text-slate-700 dark:text-zinc-200 font-medium"
              />
            </div>
            
            {/* Status filters */}
            <div className="flex flex-wrap gap-1">
              {(['All', 'Online', 'Idle', 'Visiting', 'Offline'] as const).map(status => (
                <button
                  key={status}
                  onClick={() => setStatusFilter(status)}
                  className={`px-2 py-1 text-[10px] font-bold rounded-md border transition-all ${
                    statusFilter === status 
                      ? 'bg-slate-800 text-white border-slate-800 dark:bg-zinc-750 dark:border-zinc-700' 
                      : 'border-slate-200 dark:border-zinc-800 text-slate-500 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-850'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          {/* Roster list */}
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-zinc-850">
            {filteredEmployees.map((emp: any) => {
              const isSelected = emp.id === selectedEmployeeId;
              const isOffline = emp.currentStatus === 'Offline';
              
              return (
                <button
                  key={emp.id}
                  onClick={() => setSelectedEmployeeId(emp.id)}
                  className={`w-full flex items-center justify-between p-3.5 text-left transition-all ${
                    isSelected 
                      ? 'bg-brand-50/40 dark:bg-brand-950/10 border-l-4 border-brand-600' 
                      : 'hover:bg-slate-50/50 dark:hover:bg-zinc-850 border-l-4 border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative shrink-0">
                      <img src={emp.photo} alt={emp.name} className="w-10 h-10 rounded-full object-cover border border-slate-100 dark:border-zinc-850" />
                      <span className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${
                        emp.currentStatus === 'Online' ? 'bg-emerald-500' :
                        emp.currentStatus === 'Idle' ? 'bg-amber-500' :
                        emp.currentStatus === 'Visiting' ? 'bg-indigo-500 animate-pulse' :
                        'bg-slate-400'
                      }`} />
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-xs font-bold text-slate-800 dark:text-zinc-200 truncate">{emp.name}</h4>
                      <p className="text-[10px] text-slate-400 dark:text-zinc-500 truncate">{emp.designation}</p>
                      
                      {/* Telemetry snippet */}
                      {!isOffline ? (
                        <p className="text-[10px] text-slate-500 dark:text-zinc-400 truncate mt-1 font-semibold flex items-center gap-1">
                          <Navigation className="w-2.5 h-2.5 text-brand-500 transform rotate-45 shrink-0" />
                          {emp.currentAddress}
                        </p>
                      ) : (
                        <p className="text-[9px] text-slate-400 dark:text-zinc-600 mt-1 font-medium">Checked Out</p>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex flex-col items-end shrink-0 pl-2">
                    {!isOffline ? (
                      <>
                        <span className="text-[10px] font-bold text-slate-700 dark:text-zinc-300">{emp.speed} km/h</span>
                        <span className="text-[9px] text-slate-400 mt-0.5">{emp.distanceToday} km</span>
                      </>
                    ) : (
                      <span className="text-[9px] font-bold text-slate-400">Offline</span>
                    )}
                  </div>
                </button>
              );
            })}
            
            {filteredEmployees.length === 0 && (
              <div className="p-8 text-center text-slate-400 dark:text-zinc-600 text-xs">
                No matching active employees
              </div>
            )}
          </div>
        </aside>

        {/* MAP PANEL */}
        <div className="flex-1 h-full relative" ref={mapContainerRef} />

        {/* RIGHT PANEL: SELECTED TELEMETRY DETAILS */}
        <AnimatePresence>
          {selectedEmployee && (
            <motion.aside 
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 50 }}
              className="w-80 bg-white dark:bg-zinc-900 border-l border-slate-200 dark:border-zinc-800 flex flex-col z-10"
            >
              {/* Employee Summary Card */}
              <div className="p-5 border-b border-slate-100 dark:border-zinc-800/80 flex flex-col items-center text-center">
                <button 
                  onClick={() => setSelectedEmployeeId(null)}
                  className="self-start text-[10px] font-bold text-slate-400 hover:text-slate-600 mb-2"
                >
                  Close Panel
                </button>
                <img src={selectedEmployee.photo} alt={selectedEmployee.name} className="w-16 h-16 rounded-full object-cover border border-brand-100 shadow-md mb-3" />
                <h3 className="text-sm font-bold text-slate-800 dark:text-zinc-100">{selectedEmployee.name}</h3>
                <p className="text-[10px] text-slate-400 dark:text-zinc-500 font-semibold">{selectedEmployee.designation}</p>
                
                {/* Contact Quick Action */}
                <div className="flex items-center gap-2 mt-4">
                  <a href={`tel:${selectedEmployee.phone}`} className="p-2 rounded-lg bg-slate-50 hover:bg-slate-100 dark:bg-zinc-850 dark:hover:bg-zinc-800 border border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-300">
                    <Phone className="w-3.5 h-3.5" />
                  </a>
                  <a href={`mailto:${selectedEmployee.email}`} className="p-2 rounded-lg bg-slate-50 hover:bg-slate-100 dark:bg-zinc-850 dark:hover:bg-zinc-800 border border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-300">
                    <Mail className="w-3.5 h-3.5" />
                  </a>
                  <span className={`text-[10px] font-bold px-2 py-1 rounded-full ${
                    selectedEmployee.currentStatus === 'Online' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400' :
                    selectedEmployee.currentStatus === 'Idle' ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400' :
                    selectedEmployee.currentStatus === 'Visiting' ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/20 dark:text-indigo-400' :
                    'bg-slate-50 text-slate-700'
                  }`}>
                    {selectedEmployee.currentStatus}
                  </span>
                </div>
              </div>

              {/* Telemetry Inspector */}
              <div className="flex-1 overflow-y-auto p-5 space-y-5">
                <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500">Live Device Diagnostics</h4>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-50 dark:bg-zinc-850/50 p-3 rounded-xl border border-slate-100 dark:border-zinc-800/40">
                    <div className="flex items-center gap-1.5 text-slate-400 mb-1">
                      <Battery className="w-3.5 h-3.5" />
                      <span className="text-[10px] font-semibold">Battery</span>
                    </div>
                    <span className="text-xs font-bold text-slate-800 dark:text-zinc-200">{selectedEmployee.battery}%</span>
                  </div>

                  <div className="bg-slate-50 dark:bg-zinc-850/50 p-3 rounded-xl border border-slate-100 dark:border-zinc-800/40">
                    <div className="flex items-center gap-1.5 text-slate-400 mb-1">
                      <Wifi className="w-3.5 h-3.5" />
                      <span className="text-[10px] font-semibold">Network</span>
                    </div>
                    <span className="text-xs font-bold text-slate-800 dark:text-zinc-200">{selectedEmployee.internet}</span>
                  </div>

                  <div className="bg-slate-50 dark:bg-zinc-850/50 p-3 rounded-xl border border-slate-100 dark:border-zinc-800/40">
                    <div className="flex items-center gap-1.5 text-slate-400 mb-1">
                      <Compass className="w-3.5 h-3.5" />
                      <span className="text-[10px] font-semibold">GPS Accuracy</span>
                    </div>
                    <span className="text-xs font-bold text-slate-800 dark:text-zinc-200">±{selectedEmployee.gpsAccuracy}m</span>
                  </div>

                  <div className="bg-slate-50 dark:bg-zinc-850/50 p-3 rounded-xl border border-slate-100 dark:border-zinc-800/40">
                    <div className="flex items-center gap-1.5 text-slate-400 mb-1">
                      <Navigation className="w-3.5 h-3.5 transform rotate-45" />
                      <span className="text-[10px] font-semibold">Speed</span>
                    </div>
                    <span className="text-xs font-bold text-slate-800 dark:text-zinc-200">{selectedEmployee.speed} km/h</span>
                  </div>
                </div>

                <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500 pt-2">Today's Summary</h4>

                <div className="space-y-3 text-xs font-medium">
                  <div className="flex justify-between items-center py-2 border-b border-slate-50 dark:border-zinc-850">
                    <span className="text-slate-400">Total Distance</span>
                    <span className="text-slate-700 dark:text-zinc-200 font-semibold">{selectedEmployee.distanceToday} km</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-slate-50 dark:border-zinc-850">
                    <span className="text-slate-400">Hours Active</span>
                    <span className="text-slate-700 dark:text-zinc-200 font-semibold">{selectedEmployee.workingHoursToday} hours</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-slate-50 dark:border-zinc-850">
                    <span className="text-slate-400">Sales Generated</span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                      {formatCurrency(selectedEmpOrdersToday.reduce((sum: number, o: any) => sum + o.totalAmount, 0))}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-slate-50 dark:border-zinc-850">
                    <span className="text-slate-400">Orders Today</span>
                    <span className="text-slate-700 dark:text-zinc-200 font-semibold">{selectedEmpOrdersToday.length} orders</span>
                  </div>
                </div>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>

      {/* BOTTOM DRAWER: TRAVEL TIMELINE */}
      {selectedEmployee && showTimelineDrawer && (
        <div className="absolute bottom-4 left-84 right-4 z-[999] bg-white/95 dark:bg-zinc-900/95 border border-slate-200 dark:border-zinc-800 shadow-2xl rounded-xl backdrop-blur-md overflow-hidden flex flex-col select-none max-h-44">
          <div className="px-4 py-2 border-b border-slate-100 dark:border-zinc-800 flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" /> {selectedEmployee.name}'s Check-in History Today
            </span>
            <button 
              onClick={() => setShowTimelineDrawer(false)}
              className="text-xs text-slate-400 hover:text-slate-600 font-semibold"
            >
              Minimize
            </button>
          </div>
          <div className="p-4 flex items-center gap-6 overflow-x-auto min-h-24">
            
            {/* Start Node */}
            <div className="flex items-center gap-3 shrink-0">
              <div className="flex flex-col items-center">
                <div className="w-7 h-7 rounded-full bg-slate-800 text-white flex items-center justify-center font-bold text-[10px]">
                  🏁
                </div>
                <span className="text-[9px] font-bold text-slate-400 mt-1">09:00 AM</span>
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-bold text-slate-800 dark:text-zinc-200">Start Shift</span>
                <span className="text-[10px] text-slate-400">Bharat SFA Head Office</span>
              </div>
            </div>

            {checkinsToday.map((check: any) => (
              <div key={check.id} className="flex items-center gap-6 shrink-0">
                {/* Divider Arrow */}
                <ChevronRight className="w-5 h-5 text-slate-300" />
                
                {/* Visit Node */}
                <div className="flex items-center gap-3">
                  <div className="flex flex-col items-center">
                    <div className="w-7 h-7 rounded-full bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 flex items-center justify-center font-bold text-[10px] border border-emerald-300 dark:border-emerald-900">
                      ✓
                    </div>
                    <span className="text-[9px] font-bold text-slate-500 dark:text-zinc-400 mt-1">
                      {new Date(check.lastVisitDate!).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-slate-800 dark:text-zinc-200 truncate max-w-[120px]">{check.name}</span>
                    <span className="text-[10px] text-slate-400">Check-in Verified</span>
                  </div>
                </div>
              </div>
            ))}

            {checkinsToday.length === 0 && (
              <div className="text-center text-xs text-slate-400 dark:text-zinc-500 py-2 w-full flex items-center justify-center gap-2">
                <Clock className="w-4 h-4" /> No counter visits logged today yet.
              </div>
            )}
          </div>
        </div>
      )}
      
      {/* Mini Toggle Drawer trigger */}
      {selectedEmployee && !showTimelineDrawer && (
        <button 
          onClick={() => setShowTimelineDrawer(true)}
          className="absolute bottom-4 right-4 z-[999] bg-brand-600 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-lg hover:bg-brand-700 flex items-center gap-1.5 transition-all"
        >
          <Clock className="w-4 h-4" /> View Check-ins
        </button>
      )}
    </div>
  );
}
