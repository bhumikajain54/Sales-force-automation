import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  ArrowLeft, Compass, Camera, RefreshCw, 
  CheckCircle2, ShieldAlert, Upload
} from 'lucide-react';
import { useSalesStore } from '../../store/store';
import toast from 'react-hot-toast';

export default function CheckIn() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { counters, employees, executiveRepId, checkInCounter } = useSalesStore();

  const counter = counters.find(c => c.id === id);
  const rep = employees.find(e => e.id === executiveRepId);

  const [distanceMeters, setDistanceMeters] = useState(0);
  const [isWithinRadius, setIsWithinRadius] = useState(false);
  const [cameraStage, setCameraStage] = useState<'idle' | 'capturing' | 'preview'>('idle');
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState('');

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Compute geofence distance on load
  useEffect(() => {
    if (!counter || !rep) return;

    const calcDistance = () => {
      const dLat = counter.lat - rep.lat;
      const dLng = counter.lng - rep.lng;
      const distanceDegrees = Math.sqrt(dLat * dLat + dLng * dLng);
      // 1 degree is roughly 111.32 km. 111320 meters.
      const distM = Math.round(distanceDegrees * 111320);
      setDistanceMeters(distM);
      setIsWithinRadius(distM <= 80);
    };

    calcDistance();
  }, [counter, rep]);

  if (!counter || !rep) return null;

  // Handler to teleport closer (to help testing from desk)
  const handleTeleportCloser = () => {
    // Modify employee coordinates in store to match counter coordinates
    useSalesStore.setState((state) => ({
      employees: state.employees.map(e => 
        e.id === rep.id 
          ? { ...e, lat: counter.lat - 0.0002, lng: counter.lng + 0.0002 } // ~30 meters away
          : e
      )
    }));
    toast.success('Simulating GPS Teleport: Coordinates updated closer to store!');
    setDistanceMeters(28);
    setIsWithinRadius(true);
  };

  // Capture simulated snapshot with canvas watermarks
  const handleCaptureSnapshot = () => {
    setCameraStage('capturing');
    
    const img = new Image();
    img.crossOrigin = 'anonymous'; // Prevent canvas tainting
    
    img.onload = () => {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);

          // Draw the loaded mock store image scaled to fill canvas
          const scale = Math.max(canvas.width / img.width, canvas.height / img.height);
          const x = (canvas.width / 2) - (img.width / 2) * scale;
          const y = (canvas.height / 2) - (img.height / 2) * scale;
          ctx.drawImage(img, x, y, img.width * scale, img.height * scale);

          // Draw Watermark footer background
          ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
          ctx.fillRect(0, canvas.height - 110, canvas.width, 110);

          // Print watermarks
          ctx.fillStyle = '#38bdf8'; // sky-400
          ctx.font = 'bold 12px monospace';
          ctx.textAlign = 'left';
          
          ctx.fillText(`AUDITEE: ${rep.name.toUpperCase()}`, 20, canvas.height - 85);
          ctx.fillStyle = '#ffffff';
          ctx.fillText(`OUTLET:  ${counter.name}`, 20, canvas.height - 65);
          ctx.fillText(`GPS COR: ${counter.lat.toFixed(6)}, ${counter.lng.toFixed(6)}`, 20, canvas.height - 45);
          ctx.fillText(`TIME:    ${new Date().toLocaleString()}`, 20, canvas.height - 25);
          
          // Render GPS Verified stamp
          ctx.fillStyle = '#10b981'; // emerald-500
          ctx.font = 'bold 15px sans-serif';
          ctx.fillText('✓ GPS VERIFIED', canvas.width - 150, canvas.height - 25);

          // Save base64
          setPhotoPreviewUrl(canvas.toDataURL());
          setCameraStage('preview');
        }
      }
    };

    img.onerror = () => {
      // Fallback if image fails to load
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(0, 0, canvas.width, canvas.height);

          ctx.fillStyle = '#312e81';
          ctx.beginPath();
          ctx.arc(canvas.width / 2, canvas.height / 2 - 20, 90, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 20px Inter, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('CAMERA SNAPSHOT', canvas.width / 2, canvas.height / 2 - 30);
          ctx.font = '14px Inter, sans-serif';
          ctx.fillStyle = '#cbd5e1';
          ctx.fillText('[Store Audit Image]', canvas.width / 2, canvas.height / 2 - 5);

          ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
          ctx.fillRect(0, canvas.height - 110, canvas.width, 110);

          ctx.fillStyle = '#38bdf8';
          ctx.font = 'bold 12px monospace';
          ctx.textAlign = 'left';
          
          ctx.fillText(`AUDITEE: ${rep.name.toUpperCase()}`, 20, canvas.height - 85);
          ctx.fillStyle = '#ffffff';
          ctx.fillText(`OUTLET:  ${counter.name}`, 20, canvas.height - 65);
          ctx.fillText(`GPS COR: ${counter.lat.toFixed(6)}, ${counter.lng.toFixed(6)}`, 20, canvas.height - 45);
          ctx.fillText(`TIME:    ${new Date().toLocaleString()}`, 20, canvas.height - 25);
          
          ctx.fillStyle = '#10b981';
          ctx.font = 'bold 15px sans-serif';
          ctx.fillText('✓ GPS VERIFIED', canvas.width - 150, canvas.height - 25);

          setPhotoPreviewUrl(canvas.toDataURL());
          setCameraStage('preview');
        }
      }
    };

    // Pick a photo based on counter index to keep it diverse but stable
    const photoIndex = (counter.name.charCodeAt(0) || 0) % 3;
    const MOCK_PHOTOS = [
      'https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=640&auto=format&fit=crop&q=80', // retail shop
      'https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=640&auto=format&fit=crop&q=80', // grocery
      'https://images.unsplash.com/photo-1542838132-92c53300491e?w=640&auto=format&fit=crop&q=80'  // market
    ];
    img.src = MOCK_PHOTOS[photoIndex];
  };

  const handleRetake = () => {
    setCameraStage('idle');
    setPhotoPreviewUrl('');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setCameraStage('capturing');
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = canvasRef.current;
        if (canvas) {
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            // Draw uploaded image scaled to fill canvas
            const scale = Math.max(canvas.width / img.width, canvas.height / img.height);
            const x = (canvas.width / 2) - (img.width / 2) * scale;
            const y = (canvas.height / 2) - (img.height / 2) * scale;
            ctx.drawImage(img, x, y, img.width * scale, img.height * scale);

            // Draw Watermark footer background
            ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
            ctx.fillRect(0, canvas.height - 110, canvas.width, 110);

            // Print watermarks
            ctx.fillStyle = '#38bdf8'; // sky-400
            ctx.font = 'bold 12px monospace';
            ctx.textAlign = 'left';
            
            ctx.fillText(`AUDITEE: ${rep.name.toUpperCase()}`, 20, canvas.height - 85);
            ctx.fillStyle = '#ffffff';
            ctx.fillText(`OUTLET:  ${counter.name}`, 20, canvas.height - 65);
            ctx.fillText(`GPS COR: ${counter.lat.toFixed(6)}, ${counter.lng.toFixed(6)}`, 20, canvas.height - 45);
            ctx.fillText(`TIME:    ${new Date().toLocaleString()}`, 20, canvas.height - 25);
            
            // Render GPS Verified stamp
            ctx.fillStyle = '#10b981'; // emerald-500
            ctx.font = 'bold 15px sans-serif';
            ctx.fillText('✓ GPS VERIFIED', canvas.width - 150, canvas.height - 25);

            setPhotoPreviewUrl(canvas.toDataURL());
            setCameraStage('preview');
          }
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleConfirmCheckIn = () => {
    const entryTimeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    checkInCounter(counter.id, photoPreviewUrl, entryTimeStr);
    toast.success(`Check-In recorded at ${counter.name}!`);
    // Redirect to Order check out
    navigate(`/executive/order/${counter.id}`);
  };

  return (
    <div className="space-y-5 max-w-lg mx-auto text-left">
      
      {/* Return to counter sheet */}
      <Link to={`/executive/counters/${counter.id}`} className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-zinc-200">
        <ArrowLeft className="w-4 h-4" />
        <span>Cancel & Return</span>
      </Link>

      {/* Geofence Guard: Out of Bounds */}
      {!isWithinRadius ? (
        <div className="premium-card p-6 bg-white dark:bg-zinc-900 border border-rose-100 dark:border-rose-950/20 text-center space-y-5">
          <div className="mx-auto w-14 h-14 bg-rose-50 dark:bg-rose-950/30 text-rose-500 rounded-full flex items-center justify-center">
            <ShieldAlert className="w-7 h-7" />
          </div>
          
          <div className="space-y-1.5">
            <h4 className="text-base font-extrabold text-slate-800 dark:text-zinc-100">GPS Geofence Violation</h4>
            <p className="text-xs text-slate-500 dark:text-zinc-400 max-w-sm mx-auto">
              You are currently outside the allowed radius of this outlet. Check-ins are restricted to prevent fraudulent visits.
            </p>
          </div>

          {/* Diagnostic numbers */}
          <div className="p-4 bg-slate-50 dark:bg-zinc-850/50 border border-slate-100 dark:border-zinc-800/40 rounded-2xl max-w-sm mx-auto grid grid-cols-2 gap-4 text-left">
            <div>
              <span className="block text-[9px] text-slate-400 dark:text-zinc-500 font-bold uppercase tracking-wider">Current Distance</span>
              <span className="text-sm font-extrabold text-rose-500">{distanceMeters} meters</span>
            </div>
            <div>
              <span className="block text-[9px] text-slate-400 dark:text-zinc-500 font-bold uppercase tracking-wider">Required Radius</span>
              <span className="text-sm font-extrabold text-slate-800 dark:text-zinc-100">&lt; 80 meters</span>
            </div>
          </div>

          <div className="flex flex-col gap-2 max-w-sm mx-auto pt-2">
            <button
              onClick={handleTeleportCloser}
              className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 px-4 rounded-xl shadow-md border border-indigo-500 cursor-pointer"
            >
              <Compass className="w-4 h-4" />
              <span>Simulate GPS (Move Closer)</span>
            </button>
            <Link
              to="/executive/route"
              className="text-xs text-slate-400 hover:text-slate-600 dark:text-zinc-500 dark:hover:text-zinc-300 font-semibold"
            >
              Return to Route List
            </Link>
          </div>
        </div>
      ) : (
        /* Geofence Met: Start Audit / Photo Verification */
        <div className="space-y-4">
          <div className="premium-card p-4 bg-emerald-500/10 border-emerald-500/20 text-slate-700 dark:text-zinc-300 flex gap-3 text-xs leading-relaxed">
            <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-slate-800 dark:text-zinc-100 block">GPS Coordinates Matched</span>
              <span>Geofence check successful (Distance: {distanceMeters} meters). Please capture a live counter photo to proceed.</span>
            </div>
          </div>

          {/* Camera Viewfinder */}
          <div className="bg-slate-900 border-2 border-slate-950 rounded-2xl overflow-hidden aspect-video shadow-2xl relative flex flex-col items-center justify-center text-white">
            
            {/* Hidden file input for uploading counter photos */}
            <input 
              type="file" 
              accept="image/*" 
              ref={fileInputRef} 
              onChange={handleFileUpload} 
              className="hidden" 
            />

            {/* Canvas snapshot element */}
            <canvas ref={canvasRef} width={640} height={360} className="hidden" />

            {(cameraStage === 'idle' || cameraStage === 'capturing') && (
              <div className="text-center space-y-4 p-6">
                {cameraStage === 'capturing' ? (
                  <div className="space-y-3">
                    <RefreshCw className="w-10 h-10 mx-auto text-indigo-500 animate-spin" />
                    <p className="text-[10px] text-slate-400 font-bold tracking-wider">PROCESSING IMAGE...</p>
                  </div>
                ) : (
                  <>
                    <Camera className="w-12 h-12 mx-auto text-slate-400 dark:text-zinc-600 animate-pulse" />
                    <div className="space-y-1">
                      <h5 className="font-bold text-sm text-slate-200">Outlet Photo Audit</h5>
                      <p className="text-xs text-slate-400 max-w-xs mx-auto">
                        Please upload or snap a photo of the counter to complete geofenced check-in verification.
                      </p>
                    </div>
                    
                    <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-3 px-5 rounded-xl border border-indigo-500 cursor-pointer shadow-md hover:shadow-indigo-500/10 flex items-center justify-center gap-2 transition-all hover:scale-105"
                      >
                        <Upload className="w-4 h-4" />
                        <span>Upload Counter Photo</span>
                      </button>
                      <button
                        onClick={handleCaptureSnapshot}
                        className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-bold text-xs py-3 px-5 rounded-xl border border-zinc-700 cursor-pointer shadow-md flex items-center justify-center gap-2 transition-all hover:scale-105"
                      >
                        <Camera className="w-4 h-4" />
                        <span>Simulate Mock Photo</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}

            {cameraStage === 'preview' && photoPreviewUrl && (
              <div className="w-full h-full relative">
                <img 
                  src={photoPreviewUrl} 
                  alt="Captured watermarked proof" 
                  className="w-full h-full object-cover"
                />
                
                {/* Visual retake override */}
                <button
                  onClick={handleRetake}
                  className="absolute top-3 right-3 p-1.5 bg-black/60 hover:bg-black/80 rounded-lg text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Retake</span>
                </button>
              </div>
            )}

            {/* Corner guide overlay */}
            {cameraStage !== 'preview' && (
              <>
                <div className="absolute top-4 left-4 w-4 h-4 border-t-2 border-l-2 border-white/40" />
                <div className="absolute top-4 right-4 w-4 h-4 border-t-2 border-r-2 border-white/40" />
                <div className="absolute bottom-4 left-4 w-4 h-4 border-b-2 border-l-2 border-white/40" />
                <div className="absolute bottom-4 right-4 w-4 h-4 border-b-2 border-r-2 border-white/40" />
              </>
            )}
          </div>

          {/* Action trigger footer */}
          <div className="flex gap-3">
            <button
              disabled={cameraStage !== 'preview'}
              onClick={handleConfirmCheckIn}
              className={`w-full flex items-center justify-center gap-2 font-bold py-3 px-4 rounded-xl shadow-lg transition-all border cursor-pointer ${
                cameraStage === 'preview'
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-500 hover:shadow-emerald-600/20'
                  : 'bg-slate-100 border-slate-200 text-slate-400 dark:bg-zinc-900 dark:border-zinc-800 dark:text-zinc-600 cursor-not-allowed shadow-none'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 fill-current" />
              <span>Verify & Check-In</span>
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
