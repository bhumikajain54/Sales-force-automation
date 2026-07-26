import { useState, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  ArrowLeft, Camera, RefreshCw, AlertTriangle 
} from 'lucide-react';
import { useSalesStore } from '../../store/store';
import toast from 'react-hot-toast';

export default function NoOrder() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { counters, employees, executiveRepId, logNoOrder } = useSalesStore();

  const counter = counters.find(c => c.id === id);
  const rep = employees.find(e => e.id === executiveRepId);

  const [reason, setReason] = useState('Not Interested');
  const [remarks, setRemarks] = useState('');
  const [cameraStage, setCameraStage] = useState<'idle' | 'capturing' | 'preview'>('idle');
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState('');

  const canvasRef = useRef<HTMLCanvasElement>(null);

  if (!counter || !rep) return null;

  // Capture simulated proof snapshot
  const handleCaptureSnapshot = () => {
    setCameraStage('capturing');
    
    setTimeout(() => {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          // 1. Draw solid background
          ctx.fillStyle = '#3f3f46'; // zinc-700
          ctx.fillRect(0, 0, canvas.width, canvas.height);

          // 2. Draw mockup store shutter icon
          ctx.fillStyle = '#18181b'; // zinc-900
          ctx.beginPath();
          ctx.arc(canvas.width / 2, canvas.height / 2 - 20, 85, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 18px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('DISRUPTION PROOF', canvas.width / 2, canvas.height / 2 - 30);
          ctx.font = '13px monospace';
          ctx.fillStyle = '#ef4444'; // red-500
          ctx.fillText(`STATUS: ${reason.toUpperCase()}`, canvas.width / 2, canvas.height / 2 - 5);

          // 3. Draw Watermark footer background
          ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
          ctx.fillRect(0, canvas.height - 110, canvas.width, 110);

          // 4. Print watermarks
          ctx.fillStyle = '#f87171'; // red-400
          ctx.font = 'bold 12px monospace';
          ctx.textAlign = 'left';
          
          ctx.fillText(`DISRUPTION LOG: ${rep.name.toUpperCase()}`, 20, canvas.height - 85);
          ctx.fillStyle = '#ffffff';
          ctx.fillText(`STORE:  ${counter.name}`, 20, canvas.height - 65);
          ctx.fillText(`GPS:    ${counter.lat.toFixed(6)}, ${counter.lng.toFixed(6)}`, 20, canvas.height - 45);
          ctx.fillText(`DATE:   ${new Date().toLocaleString()}`, 20, canvas.height - 25);
          
          // Render GPS Verified stamp
          ctx.fillStyle = '#f59e0b'; // amber-500
          ctx.font = 'bold 15px sans-serif';
          ctx.fillText('✓ GPS VERIFIED', canvas.width - 150, canvas.height - 25);

          setPhotoPreviewUrl(canvas.toDataURL());
          setCameraStage('preview');
        }
      }
    }, 800);
  };

  const handleSubmitNoOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (cameraStage !== 'preview') {
      toast.error('You must capture a live photo as physical proof.');
      return;
    }

    logNoOrder(counter.id, reason, remarks);
    toast.success('Disruption visit logged successfully!');
    navigate('/executive/route');
  };

  return (
    <form onSubmit={handleSubmitNoOrder} className="space-y-5 max-w-lg mx-auto text-left pb-16">
      
      {/* Return to checkout form */}
      <Link to={`/executive/order/${counter.id}`} className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-zinc-200">
        <ArrowLeft className="w-4 h-4" />
        <span>Cancel & Return</span>
      </Link>

      <div className="flex justify-between items-center shrink-0">
        <div className="space-y-0.5">
          <h3 className="text-base font-extrabold text-slate-800 dark:text-zinc-50">{counter.name}</h3>
          <p className="text-[10px] text-rose-500 font-bold uppercase tracking-wider">Log Visit Disruption</p>
        </div>
      </div>

      {/* Rationale selectors */}
      <div className="bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 rounded-2xl p-4 space-y-4">
        <div>
          <label className="block text-[10px] text-slate-400 dark:text-zinc-500 font-bold mb-1 uppercase tracking-wider">Select Disruption Reason</label>
          <select
            value={reason}
            onChange={e => {
              setReason(e.target.value);
              setCameraStage('idle');
            }}
            className="w-full px-3.5 py-2.5 text-xs border border-slate-200 dark:border-zinc-800 bg-transparent rounded-xl focus:outline-none dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 font-bold"
          >
            <option value="Customer Closed">Customer Closed / Locked Shutter</option>
            <option value="Owner Not Available">Owner / Decision Maker Not Available</option>
            <option value="Already Purchased">Already Purchased Competitor Stock</option>
            <option value="Holiday">Store Holiday / Local Closure</option>
            <option value="Payment Pending">Outstanding Payment Due / Restrict Sales</option>
            <option value="Not Interested">Not Interested in Catalog Items</option>
            <option value="Other">Other Unspecified Reasons</option>
          </select>
        </div>

        <div>
          <label className="block text-[10px] text-slate-400 dark:text-zinc-500 font-bold mb-1 uppercase tracking-wider">Disruption Remarks</label>
          <textarea
            rows={2}
            value={remarks}
            onChange={e => setRemarks(e.target.value)}
            placeholder="Describe the visit audit findings or client remarks in detail..."
            className="w-full p-3 text-xs border border-slate-200 dark:border-zinc-800 bg-transparent rounded-xl focus:outline-none text-slate-700 dark:text-zinc-200"
            required
          />
        </div>
      </div>

      {/* Proof capture viewfinder */}
      <div className="space-y-2">
        <label className="block text-[10px] text-slate-400 dark:text-zinc-500 font-bold pl-1 uppercase tracking-wider">Required Proof Photo</label>
        
        <div className="bg-slate-900 border-2 border-slate-950 rounded-2xl overflow-hidden aspect-video shadow-2xl relative flex flex-col items-center justify-center text-white">
          <canvas ref={canvasRef} width={640} height={360} className="hidden" />

          {cameraStage === 'idle' && (
            <div className="text-center space-y-3 p-4">
              <Camera className="w-10 h-10 mx-auto text-slate-500 animate-pulse" />
              <div>
                <h5 className="font-bold text-xs text-slate-200">Device Shutter Capture</h5>
                <p className="text-[9px] text-slate-500 mt-1">Please take a picture of the store closed shutter or client business cards.</p>
              </div>
              <button
                type="button"
                onClick={handleCaptureSnapshot}
                className="bg-indigo-600 hover:bg-indigo-700 border border-indigo-500 font-bold text-[10px] py-1.5 px-3 rounded-lg cursor-pointer"
              >
                Start Camera Sensor
              </button>
            </div>
          )}

          {cameraStage === 'capturing' && (
            <div className="text-center space-y-2">
              <RefreshCw className="w-7 h-7 mx-auto text-rose-400 animate-spin" />
              <span className="text-[10px] font-bold text-slate-500 tracking-wider">MOCKING LENS CAPTURE...</span>
            </div>
          )}

          {cameraStage === 'preview' && photoPreviewUrl && (
            <div className="w-full h-full relative">
              <img 
                src={photoPreviewUrl} 
                alt="No order proof preview" 
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setCameraStage('idle')}
                className="absolute top-3 right-3 p-1.5 bg-black/60 hover:bg-black/80 rounded-lg text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retake</span>
              </button>
            </div>
          )}

          {cameraStage !== 'preview' && (
            <>
              <div className="absolute top-4 left-4 w-4 h-4 border-t-2 border-l-2 border-white/20" />
              <div className="absolute top-4 right-4 w-4 h-4 border-t-2 border-r-2 border-white/20" />
              <div className="absolute bottom-4 left-4 w-4 h-4 border-b-2 border-l-2 border-white/20" />
              <div className="absolute bottom-4 right-4 w-4 h-4 border-b-2 border-r-2 border-white/20" />
            </>
          )}
        </div>
      </div>

      {/* Submission */}
      <button
        type="submit"
        disabled={cameraStage !== 'preview'}
        className={`w-full flex items-center justify-center gap-2 font-bold py-3 px-4 rounded-xl shadow-lg transition-all border cursor-pointer ${
          cameraStage === 'preview'
            ? 'bg-rose-600 hover:bg-rose-700 text-white border-rose-500 hover:shadow-rose-600/20'
            : 'bg-slate-100 border-slate-200 text-slate-400 dark:bg-zinc-900 dark:border-zinc-800 dark:text-zinc-600 cursor-not-allowed shadow-none'
        }`}
      >
        <AlertTriangle className="w-4 h-4" />
        <span>Log Visit Disruption</span>
      </button>

    </form>
  );
}
