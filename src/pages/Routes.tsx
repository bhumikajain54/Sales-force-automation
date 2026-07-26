import { useState, useEffect, useRef } from 'react';
import { 
  Navigation, Clock, ArrowUp, ArrowDown
} from 'lucide-react';
import L from 'leaflet';
import { useSalesStore } from '../store/store';
import toast from 'react-hot-toast';

export default function Routes() {
  const { routes, employees, counters, assignRoute } = useSalesStore();

  const [selectedRouteId, setSelectedRouteId] = useState<string>('rt-0');
  
  // Map references
  const routeMapContainerRef = useRef<HTMLDivElement>(null);
  const routeMapRef = useRef<L.Map | null>(null);
  const routePolylineRef = useRef<L.Polyline | null>(null);
  const routeMarkersRef = useRef<L.Marker[]>([]);

  const selectedRoute = routes.find(r => r.id === selectedRouteId);

  // 1. Initialize Map
  useEffect(() => {
    if (!routeMapContainerRef.current || routeMapRef.current) return;

    routeMapRef.current = L.map(routeMapContainerRef.current, {
      center: [37.7749, -122.4194],
      zoom: 13,
      zoomControl: false
    });

    L.control.zoom({ position: 'topright' }).addTo(routeMapRef.current);

    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; OpenStreetMap'
    }).addTo(routeMapRef.current);

    return () => {
      if (routeMapRef.current) {
        routeMapRef.current.remove();
        routeMapRef.current = null;
      }
    };
  }, []);

  // 2. Render Selected Route Markers & Polyline
  useEffect(() => {
    if (!routeMapRef.current || !selectedRoute) return;

    // Clear old markers
    routeMarkersRef.current.forEach(m => m.remove());
    routeMarkersRef.current = [];

    // Clear old polyline
    if (routePolylineRef.current) {
      routePolylineRef.current.remove();
      routePolylineRef.current = null;
    }

    // Collect coords of the route counters
    const points: [number, number][] = [];

    selectedRoute.counterIds.forEach((cId, idx) => {
      const ctr = counters.find(c => c.id === cId);
      if (ctr) {
        points.push([ctr.lat, ctr.lng]);

        // Place marker
        const icon = L.divIcon({
          className: 'route-editor-marker',
          html: `
            <div class="w-6 h-6 rounded-full bg-slate-800 text-white flex items-center justify-center font-bold text-[9px] border-2 border-white shadow-md">
              ${idx + 1}
            </div>
          `,
          iconSize: [24, 24],
          iconAnchor: [12, 12]
        });

        const marker = L.marker([ctr.lat, ctr.lng], { icon })
          .addTo(routeMapRef.current!)
          .bindPopup(`
            <div class="p-1 font-sans text-xs">
              <span class="font-bold text-slate-800">${ctr.name}</span><br/>
              <span class="text-slate-400">Stop Order: #${idx + 1}</span>
            </div>
          `);

        routeMarkersRef.current.push(marker);
      }
    });

    // Draw route Polyline path
    if (points.length > 1) {
      routePolylineRef.current = L.polyline(points, {
        color: '#6366f1',
        weight: 3.5,
        opacity: 0.85
      }).addTo(routeMapRef.current!);

      // Auto fit map to polyline bounds
      routeMapRef.current.fitBounds(routePolylineRef.current.getBounds(), {
        padding: [30, 30]
      });
    } else if (points.length === 1) {
      routeMapRef.current.setView(points[0], 14);
    }
  }, [selectedRoute, counters]);

  // Handler to adjust stop sequence order
  const moveStop = (index: number, direction: 'up' | 'down') => {
    if (!selectedRoute) return;
    const list = [...selectedRoute.counterIds];
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    
    if (targetIdx < 0 || targetIdx >= list.length) return;

    // Swap items
    const temp = list[index];
    list[index] = list[targetIdx];
    list[targetIdx] = temp;

    // Save in store
    useSalesStore.setState((state) => ({
      routes: state.routes.map(r => r.id === selectedRoute.id ? { ...r, counterIds: list } : r)
    }));

    toast.success("Stop sequence order updated");
  };

  return (
    <div className="space-y-6 animate-fade-in font-sans h-full">
      
      {/* Module Title */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-zinc-50">Routes Builder</h1>
        <p className="text-sm text-slate-500 dark:text-zinc-400">Design route templates, sequence retailer stopovers, and allocate field personnel schedules.</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 items-start h-full">
        
        {/* ROUTES SELECTOR AND BUILDER SEQUENCER */}
        <div className="w-full lg:w-[50%] flex flex-col gap-5">
          
          {/* Routes list row */}
          <div className="premium-card p-4">
            <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500 mb-3">Select Route Profile</h4>
            <div className="flex gap-2 overflow-x-auto pb-1.5 select-none">
              {routes.map(r => (
                <button
                  key={r.id}
                  onClick={() => setSelectedRouteId(r.id)}
                  className={`px-3 py-2 rounded-lg border text-xs font-bold transition-all shrink-0 ${
                    selectedRouteId === r.id 
                      ? 'bg-slate-800 text-white border-slate-800 dark:bg-zinc-700 dark:border-zinc-650' 
                      : 'border-slate-100 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-slate-500 hover:bg-slate-100'
                  }`}
                >
                  {r.name}
                </button>
              ))}
            </div>
          </div>

          {/* Builder Sequencer */}
          {selectedRoute && (
            <div className="premium-card p-5 space-y-4">
              <div className="flex justify-between items-start pb-3 border-b border-slate-100 dark:border-zinc-800">
                <div>
                  <h3 className="font-bold text-sm text-slate-800 dark:text-zinc-100">{selectedRoute.name}</h3>
                  <div className="flex items-center gap-3 text-[10px] text-slate-400 mt-1 font-semibold">
                    <span className="flex items-center gap-1"><Navigation className="w-3.5 h-3.5" /> {selectedRoute.distanceKm} km</span>
                    <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {selectedRoute.durationMins} mins</span>
                  </div>
                </div>

                {/* Assigned employee selector dropdown */}
                <div>
                  <select
                    value={selectedRoute.employeeId}
                    onChange={(e) => {
                      assignRoute(e.target.value, selectedRoute.id);
                      toast.success("Route assignment updated");
                    }}
                    className="px-2.5 py-1.5 text-[10px] font-bold border border-slate-200 dark:border-zinc-800 bg-transparent rounded-lg focus:outline-none dark:bg-zinc-900 text-slate-600 dark:text-zinc-400"
                  >
                    <option value="">Unassigned</option>
                    {employees.map(emp => (
                      <option key={emp.id} value={emp.id}>{emp.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Stop sequencing items */}
              <div className="space-y-2">
                <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500">Stops Sequencer</h4>
                {selectedRoute.counterIds.map((cId, idx) => {
                  const ctr = counters.find(c => c.id === cId);
                  if (!ctr) return null;
                  return (
                    <div 
                      key={cId}
                      className="flex items-center justify-between p-3 bg-slate-50 dark:bg-zinc-850/50 border border-slate-100 dark:border-zinc-800/40 rounded-xl text-xs"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-6 h-6 rounded-full bg-slate-850 text-white flex items-center justify-center font-bold text-[9px] shrink-0">
                          {idx + 1}
                        </span>
                        <div className="min-w-0">
                          <span className="font-bold text-slate-800 dark:text-zinc-200 block truncate">{ctr.name}</span>
                          <span className="text-[10px] text-slate-400 block truncate">{ctr.address}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 pl-2">
                        {/* Sequence control buttons */}
                        <button
                          onClick={() => moveStop(idx, 'up')}
                          disabled={idx === 0}
                          className="p-1 rounded bg-white dark:bg-zinc-800 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed border border-slate-150 dark:border-zinc-700"
                        >
                          <ArrowUp className="w-3.5 h-3.5 text-slate-500" />
                        </button>
                        <button
                          onClick={() => moveStop(idx, 'down')}
                          disabled={idx === selectedRoute.counterIds.length - 1}
                          className="p-1 rounded bg-white dark:bg-zinc-800 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed border border-slate-150 dark:border-zinc-700"
                        >
                          <ArrowDown className="w-3.5 h-3.5 text-slate-500" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* MAP PREVIEW */}
        <div className="w-full lg:w-[50%] premium-card overflow-hidden h-[60vh] sticky top-20 border-slate-200 dark:border-zinc-850">
          <div ref={routeMapContainerRef} className="w-full h-full" />
        </div>
      </div>
    </div>
  );
}
