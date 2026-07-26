import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { 
  List, Map as MapIcon, Clock, Phone, MapPin, 
  Navigation, CheckCircle2, ChevronRight, Compass
} from 'lucide-react';
import L from 'leaflet';
import { useSalesStore } from '../../store/store';
import toast from 'react-hot-toast';

export default function Route() {
  const { 
    executiveRepId, 
    employees, 
    counters, 
    routes, 
    isDayStarted 
  } = useSalesStore();

  const [viewMode, setViewMode] = useState<'list' | 'timeline' | 'map'>('list');

  // Map references
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const polylineRef = useRef<L.Polyline | null>(null);
  const markersRef = useRef<L.Marker[]>([]);

  const rep = employees.find(e => e.id === executiveRepId);
  const repRoute = routes.find(r => r.employeeId === executiveRepId);
  
  const assignedCounterIds = repRoute ? repRoute.counterIds : [];
  const todayStr = new Date().toISOString().split('T')[0];

  // Load actual counter details
  const assignedCounters = assignedCounterIds.map(cId => {
    const counterObj = counters.find(c => c.id === cId);
    const isVisited = counterObj?.lastVisitDate === todayStr && counterObj?.lastVisitedBy === executiveRepId;
    return {
      ...counterObj,
      isVisited
    };
  }).filter(c => c.id !== undefined) as any[];

  // 1. Initialize Map
  useEffect(() => {
    if (viewMode !== 'map' || !mapContainerRef.current || mapRef.current) return;

    // Centering San Francisco
    const centerLat = rep?.lat || 37.7749;
    const centerLng = rep?.lng || -122.4194;

    mapRef.current = L.map(mapContainerRef.current, {
      zoomControl: false,
      attributionControl: false
    }).setView([centerLat, centerLng], 14);

    // Zoom buttons in top-right
    L.control.zoom({ position: 'topright' }).addTo(mapRef.current);

    // Apply CartoDB Dark Matter / Positron based on theme
    const isDarkMode = document.documentElement.classList.contains('dark');
    const tileUrl = isDarkMode 
      ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
      : 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';

    L.tileLayer(tileUrl, { maxZoom: 19 }).addTo(mapRef.current);

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [viewMode, rep]);

  // 2. Draw Route Markers & Polylines on Map
  useEffect(() => {
    if (viewMode !== 'map' || !mapRef.current) return;

    // Clear previous elements
    markersRef.current.forEach(m => m.remove());
    markersRef.current = [];
    if (polylineRef.current) {
      polylineRef.current.remove();
      polylineRef.current = null;
    }

    const points: L.LatLngExpression[] = [];

    // Add Sales Rep's current position
    if (rep) {
      const repPos: L.LatLngExpression = [rep.lat, rep.lng];
      points.push(repPos);

      const repIcon = L.divIcon({
        className: 'custom-div-icon',
        html: `
          <div class="relative flex h-6 w-6">
            <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
            <div class="relative rounded-full h-6 w-6 bg-indigo-600 border-2 border-white flex items-center justify-center text-white">
              <span class="text-[8px] font-bold">ME</span>
            </div>
          </div>
        `,
        iconSize: [24, 24],
        iconAnchor: [12, 12]
      });

      const marker = L.marker(repPos, { icon: repIcon })
        .addTo(mapRef.current!)
        .bindPopup(`<b>My Location</b><br/>Status: ${rep.currentStatus}`);
      markersRef.current.push(marker);
    }

    // Add assigned counters
    assignedCounters.forEach((ctr, idx) => {
      const ctrPos: L.LatLngExpression = [ctr.lat, ctr.lng];
      points.push(ctrPos);

      const markerColor = ctr.isVisited ? 'bg-emerald-500' : 'bg-brand-500';
      const ctrIcon = L.divIcon({
        className: 'custom-div-icon',
        html: `
          <div class="relative flex h-5 w-5">
            <div class="rounded-full h-5 w-5 ${markerColor} border-2 border-white text-white font-bold text-[9px] flex items-center justify-center shadow-md">
              ${idx + 1}
            </div>
          </div>
        `,
        iconSize: [20, 20],
        iconAnchor: [10, 10]
      });

      const marker = L.marker(ctrPos, { icon: ctrIcon })
        .addTo(mapRef.current!)
        .bindPopup(`
          <div class="p-1 font-sans text-xs">
            <h4 class="font-bold text-slate-800">${ctr.name}</h4>
            <p class="text-slate-500 text-[10px]">${ctr.owner} • ${ctr.category}</p>
            <span class="inline-block mt-1 px-1.5 py-0.5 rounded-full text-[9px] font-bold ${
              ctr.isVisited ? 'bg-emerald-50 text-emerald-600' : 'bg-indigo-50 text-indigo-600'
            }">${ctr.isVisited ? 'Visited' : 'Pending'}</span>
          </div>
        `);
      markersRef.current.push(marker);
    });

    // Draw route connecting lines
    if (points.length > 1) {
      polylineRef.current = L.polyline(points, {
        color: '#6366f1',
        weight: 3.5,
        opacity: 0.8,
        dashArray: '5, 8'
      }).addTo(mapRef.current);

      mapRef.current.fitBounds(polylineRef.current.getBounds(), { padding: [40, 40] });
    }
  }, [viewMode, assignedCounters, rep]);

  const handleCallRep = (phone: string, name: string) => {
    toast.success(`Simulating dialer layout: Calling ${name} (${phone})`);
  };

  const handleNavRep = (address: string) => {
    toast.success(`Opening Mock Navigation directions for ${address}`);
  };

  if (!rep) return null;

  return (
    <div className="space-y-4 max-w-lg mx-auto flex flex-col h-[calc(100vh-8rem)]">
      
      {/* Page header controls */}
      <div className="flex justify-between items-center shrink-0">
        <h3 className="text-sm font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-widest pl-1">My Daily Stops</h3>
        
        {/* Toggle buttons */}
        <div className="flex items-center bg-slate-100 dark:bg-zinc-850 p-1 border border-slate-200 dark:border-zinc-800 rounded-lg select-none text-xs">
          <button
            onClick={() => setViewMode('list')}
            className={`p-1.5 rounded-md font-bold flex items-center gap-1 transition-all ${
              viewMode === 'list' ? 'bg-white dark:bg-zinc-750 text-slate-800 dark:text-white shadow-sm' : 'text-slate-500 dark:text-zinc-400'
            }`}
          >
            <List className="w-3.5 h-3.5" /> List
          </button>
          <button
            onClick={() => setViewMode('timeline')}
            className={`p-1.5 rounded-md font-bold flex items-center gap-1 transition-all ${
              viewMode === 'timeline' ? 'bg-white dark:bg-zinc-750 text-slate-800 dark:text-white shadow-sm' : 'text-slate-500 dark:text-zinc-400'
            }`}
          >
            <Clock className="w-3.5 h-3.5" /> Timeline
          </button>
          <button
            onClick={() => setViewMode('map')}
            className={`p-1.5 rounded-md font-bold flex items-center gap-1 transition-all ${
              viewMode === 'map' ? 'bg-white dark:bg-zinc-750 text-slate-800 dark:text-white shadow-sm' : 'text-slate-500 dark:text-zinc-400'
            }`}
          >
            <MapIcon className="w-3.5 h-3.5" /> Map
          </button>
        </div>
      </div>

      {/* Main viewport area */}
      <div className="flex-1 min-h-0 bg-transparent rounded-2xl overflow-hidden relative">
        
        {/* VIEW 1: LIST */}
        {viewMode === 'list' && (
          <div className="h-full overflow-y-auto space-y-3 pr-1 text-left">
            {assignedCounters.length === 0 ? (
              <div className="premium-card p-8 text-center text-slate-400 dark:text-zinc-500 bg-white dark:bg-zinc-900">
                <Compass className="w-10 h-10 mx-auto opacity-40 mb-2" />
                <p className="text-sm font-bold">No assigned counters on your route today.</p>
              </div>
            ) : (
              assignedCounters.map((ctr, idx) => (
                <div 
                  key={ctr.id}
                  className={`premium-card p-4 bg-white dark:bg-zinc-900 border transition-all ${
                    ctr.isVisited ? 'border-emerald-500/30 bg-emerald-50/10 dark:bg-emerald-950/5' : 'border-slate-100 dark:border-zinc-800'
                  }`}
                >
                  <div className="flex justify-between items-start gap-2">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className={`w-5 h-5 rounded-full text-white font-bold text-[9px] flex items-center justify-center shrink-0 ${
                          ctr.isVisited ? 'bg-emerald-500' : 'bg-indigo-600'
                        }`}>
                          {idx + 1}
                        </span>
                        <h4 className="text-sm font-bold text-slate-800 dark:text-zinc-100 truncate">{ctr.name}</h4>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-zinc-400 pl-7">{ctr.owner} • {ctr.category}</p>
                      <p className="text-[10px] text-slate-400 dark:text-zinc-500 pl-7 flex items-center gap-1">
                        <MapPin className="w-3 h-3 shrink-0" />
                        <span className="truncate">{ctr.address}</span>
                      </p>
                    </div>
                    {ctr.isVisited && (
                      <span className="p-1 text-emerald-500 bg-emerald-50 dark:bg-emerald-950/20 rounded-full shrink-0">
                        <CheckCircle2 className="w-4 h-4 fill-current" />
                      </span>
                    )}
                  </div>

                  {/* Actions wrapper */}
                  <div className="flex items-center justify-between border-t border-slate-100 dark:border-zinc-800/80 mt-4 pt-3 pl-7">
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => handleCallRep(ctr.phone, ctr.owner)}
                        className="p-1.5 rounded-lg bg-slate-50 dark:bg-zinc-800 hover:bg-slate-100 dark:hover:bg-zinc-700 text-slate-600 dark:text-zinc-300 border border-slate-150 dark:border-zinc-800 cursor-pointer"
                        title="Call Client"
                      >
                        <Phone className="w-3.5 h-3.5" />
                      </button>
                      <button 
                        onClick={() => handleNavRep(ctr.address)}
                        className="p-1.5 rounded-lg bg-slate-50 dark:bg-zinc-800 hover:bg-slate-100 dark:hover:bg-zinc-700 text-slate-600 dark:text-zinc-300 border border-slate-150 dark:border-zinc-800 cursor-pointer"
                        title="Navigate route"
                      >
                        <Navigation className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {isDayStarted ? (
                      ctr.isVisited ? (
                        <Link 
                          to={`/executive/counters/${ctr.id}`}
                          className="flex items-center gap-1 text-[11px] font-bold text-slate-500 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-zinc-200"
                        >
                          <span>Review Visit</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </Link>
                      ) : (
                        <Link 
                          to={`/executive/counters/${ctr.id}`}
                          className="flex items-center gap-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] py-1.5 px-3 rounded-lg shadow-md border border-indigo-500"
                        >
                          <span>Perform Visit</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </Link>
                      )
                    ) : (
                      <span className="text-[10px] text-slate-400 dark:text-zinc-600 font-bold uppercase tracking-wider">Start Day to Visit</span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* VIEW 2: TIMELINE */}
        {viewMode === 'timeline' && (
          <div className="h-full overflow-y-auto pr-1 text-left bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 rounded-2xl p-5">
            {assignedCounters.length === 0 ? (
              <div className="text-center text-slate-400 dark:text-zinc-500 py-8">
                <p className="text-sm font-bold">No assigned counters today.</p>
              </div>
            ) : (
              <div className="relative pl-6 border-l-2 border-slate-100 dark:border-zinc-800 space-y-6">
                {assignedCounters.map((ctr, idx) => (
                  <div key={ctr.id} className="relative">
                    
                    {/* Node Dot */}
                    <span className={`absolute -left-[31px] top-1 w-4 h-4 rounded-full border-2 border-white dark:border-zinc-900 flex items-center justify-center ${
                      ctr.isVisited ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-zinc-700'
                    }`} />

                    <div className="space-y-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <Link to={`/executive/counters/${ctr.id}`} className="text-sm font-bold text-slate-800 dark:text-zinc-100 hover:underline">
                          Stop {idx + 1}: {ctr.name}
                        </Link>
                        <span className="text-[10px] text-slate-400 dark:text-zinc-500 font-semibold flex items-center gap-1 shrink-0">
                          <Clock className="w-3 h-3" />
                          <span>{10 + idx}:00 AM</span>
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-zinc-400">{ctr.owner} • {ctr.address}</p>
                      <span className={`inline-block px-1.5 py-0.5 rounded text-[9px] font-bold ${
                        ctr.isVisited ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400' : 'bg-slate-100 text-slate-500 dark:bg-zinc-800 dark:text-zinc-400'
                      }`}>
                        {ctr.isVisited ? 'Completed Checked-In' : 'Pending Stopover'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* VIEW 3: MAP */}
        {viewMode === 'map' && (
          <div className="h-full w-full relative">
            <div ref={mapContainerRef} className="h-full w-full z-10" />
            
            {/* Warning banner if GPS disabled */}
            {!isDayStarted && (
              <div className="absolute top-4 left-4 right-4 z-20 bg-rose-500 text-white font-semibold text-xs py-2 px-3 rounded-lg shadow-md flex items-center gap-2">
                <Compass className="w-4 h-4 animate-spin-slow shrink-0" />
                <span>Workday offline. Pulse tracking is deactivated.</span>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
