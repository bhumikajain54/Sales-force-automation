import React, { useState } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { Compass, ShieldAlert, KeyRound, Sparkles, MapPin, Camera, Database, ChevronLeft, Mail, User, BarChart3, BadgePercent } from 'lucide-react';
import { useSalesStore } from '../../store/store';
import toast from 'react-hot-toast';

export default function Login() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { employees, executiveLogin, executiveRepId, adminLogin, isAdminLoggedIn, registeredAdmin } = useSalesStore();

  const isAdminMode = searchParams.get('admin') === 'true' || searchParams.get('role') === 'admin';

  // --- STATE FOR REPRESENTATIVE ---
  const [repEmailInput, setRepEmailInput] = useState('');
  const [repPassword, setRepPassword] = useState('');
  const [repIsOtpMode, setRepIsOtpMode] = useState(false);
  const [repOtpValue, setRepOtpValue] = useState('');
  const [repIsForgot, setRepIsForgot] = useState(false);
  const [repForgotEmail, setRepForgotEmail] = useState('');

  // --- STATE FOR ADMIN ---
  const [adminUsername, setAdminUsername] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminIsOtpMode, setAdminIsOtpMode] = useState(false);
  const [adminOtpValue, setAdminOtpValue] = useState('');
  const [adminIsForgot, setAdminIsForgot] = useState(false);
  const [adminForgotEmail, setAdminForgotEmail] = useState('');
  const [adminLoading, setAdminLoading] = useState(false);

  // Auto-redirect if already logged in as representative
  React.useEffect(() => {
    if (!isAdminMode && executiveRepId) {
      navigate('/executive', { replace: true });
    }
  }, [executiveRepId, isAdminMode, navigate]);

  // Auto-redirect if already logged in as admin
  React.useEffect(() => {
    if (isAdminMode && isAdminLoggedIn) {
      navigate('/', { replace: true });
    }
  }, [isAdminLoggedIn, isAdminMode, navigate]);

  // --- HANDLERS FOR REPRESENTATIVE & DUAL AUTH ---
  const handleRepSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!repEmailInput) {
      toast.error('Please enter your email ID.');
      return;
    }

    const cleanEmail = repEmailInput.toLowerCase().trim();

    // 1. Check if this is an Admin email
    const isAdminEmail = cleanEmail === 'admin@bharatsales.com' || 
      (registeredAdmin && cleanEmail === registeredAdmin.email.toLowerCase().trim());

    if (isAdminEmail) {
      if (repIsOtpMode) {
        if (repOtpValue === '1234' || repOtpValue === '4892') {
          adminLogin();
          toast.success('Admin Console authenticated successfully via OTP!');
          navigate('/', { replace: true });
          return;
        } else {
          toast.error('Invalid OTP. Please enter the code sent to your device (1234).');
          return;
        }
      }

      const expectedPassword = (cleanEmail === 'admin@bharatsales.com') 
        ? 'admin123' 
        : registeredAdmin?.password;

      if (!repPassword) {
        toast.error('Please enter your password.');
        return;
      }

      if (repPassword === expectedPassword || (cleanEmail === 'admin@bharatsales.com' && repPassword === 'admin123')) {
        adminLogin();
        toast.success('Admin Console authenticated successfully!');
        navigate('/', { replace: true });
        return;
      } else {
        toast.error('Invalid Administrator password.');
        return;
      }
    }

    // 2. Check if this is a Representative email
    const employee = employees.find(emp => emp.email.toLowerCase().trim() === cleanEmail);
    if (employee) {
      if (repIsOtpMode) {
        if (repOtpValue !== '4892') {
          toast.error('Invalid OTP. Please enter the code sent to your mobile (4892).');
          return;
        }
      }

      executiveLogin(employee.id);
      toast.success('Logged in successfully!');
      navigate('/executive');
      return;
    }

    // 3. Fallback
    toast.error('No account registered with this email ID.');
  };

  const handleRepOtpRequest = () => {
    if (!repEmailInput) {
      toast.error('Please enter your email ID first.');
      return;
    }

    const cleanEmail = repEmailInput.toLowerCase().trim();

    const isAdminEmail = cleanEmail === 'admin@bharatsales.com' || 
      (registeredAdmin && cleanEmail === registeredAdmin.email.toLowerCase().trim());

    if (isAdminEmail) {
      setRepIsOtpMode(true);
      toast.success('OTP sent to registered administrator device (Simulated: 1234)');
      return;
    }

    const employee = employees.find(emp => emp.email.toLowerCase().trim() === cleanEmail);
    if (employee) {
      setRepIsOtpMode(true);
      toast.success(`OTP sent to registered mobile number for ${employee.name} (Simulated: 4892)`);
      return;
    }

    toast.error('No account registered with this email ID.');
  };

  const handleRepForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!repForgotEmail) {
      toast.error('Please enter your email or phone number.');
      return;
    }
    toast.success(`Password reset token sent to: ${repForgotEmail}`);
    setRepIsForgot(false);
    setRepForgotEmail('');
  };

  // --- HANDLERS FOR ADMIN ---
  const handleAdminSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAdminLoading(true);

    setTimeout(() => {
      if (adminIsOtpMode) {
        if (adminOtpValue === '1234') {
          adminLogin();
          toast.success('Admin Console authenticated successfully via OTP!');
          navigate('/', { replace: true });
        } else {
          toast.error('Invalid OTP. Please enter the code sent to your mobile (1234).');
        }
        setAdminLoading(false);
        return;
      }

      const isCredsValid = (adminUsername === 'admin@bharatsales.com' && adminPassword === 'admin123') ||
        (registeredAdmin && adminUsername === registeredAdmin.email && adminPassword === registeredAdmin.password);

      if (isCredsValid) {
        adminLogin();
        toast.success('Admin Console authenticated successfully!');
        navigate('/', { replace: true });
      } else {
        toast.error('Invalid Administrator credentials.');
      }
      setAdminLoading(false);
    }, 800);
  };

  const handleAdminOtpRequest = () => {
    if (!adminUsername) {
      toast.error('Please enter your administrator username.');
      return;
    }
    setAdminIsOtpMode(true);
    toast.success('OTP sent to registered administrator device (Simulated: 1234)');
  };

  const handleAdminForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminForgotEmail) {
      toast.error('Please enter your administrator email.');
      return;
    }
    toast.success(`Password reset token sent to admin inbox: ${adminForgotEmail}`);
    setAdminIsForgot(false);
    setAdminForgotEmail('');
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-zinc-950 transition-colors duration-200">
      
      {/* LEFT SIDE PANEL - Premium Banner (Hidden on Mobile) */}
      <div className="hidden lg:flex lg:w-1/2 bg-slate-900 dark:bg-zinc-900 p-12 flex-col justify-between text-white relative overflow-hidden border-r border-slate-800 dark:border-zinc-800">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(99,102,241,0.15),transparent_50%)]" />
        
        {/* Header */}
        <div className="flex items-center gap-3 relative z-10">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
            <Compass className="w-5.5 h-5.5 animate-spin-slow" />
          </div>
          <div>
            <h1 className="text-md font-bold tracking-tight">BHARAT SFA</h1>
            <span className="text-[10px] text-slate-400 font-bold tracking-wider uppercase">
              {isAdminMode ? 'Admin Suite' : 'Executive Portal'}
            </span>
          </div>
        </div>

        {/* Feature Highlights */}
        {isAdminMode ? (
          <div className="space-y-6 max-w-md relative z-10 text-left">
            <h2 className="text-3xl font-extrabold tracking-tight leading-tight text-white">
              Optimize and monitor your field force operations.
            </h2>
            <p className="text-sm text-slate-400 leading-relaxed">
              Real-time GPS mapping, automated route planning, live order sync, and intelligent payroll analytics designed for Indian sales channels.
            </p>

            <div className="grid grid-cols-3 gap-3 pt-4">
              <div className="bg-white/5 dark:bg-zinc-800/40 border border-white/10 p-3 rounded-xl backdrop-blur-sm">
                <MapPin className="w-5 h-5 text-indigo-400 mb-1" />
                <span className="text-[10px] font-bold text-slate-400 block uppercase">Tracking</span>
                <span className="text-sm font-bold text-white">100% Live</span>
              </div>
              <div className="bg-white/5 dark:bg-zinc-800/40 border border-white/10 p-3 rounded-xl backdrop-blur-sm">
                <BarChart3 className="w-5 h-5 text-emerald-400 mb-1" />
                <span className="text-[10px] font-bold text-slate-400 block uppercase">Analytics</span>
                <span className="text-sm font-bold text-white">Real-Time</span>
              </div>
              <div className="bg-white/5 dark:bg-zinc-800/40 border border-white/10 p-3 rounded-xl backdrop-blur-sm">
                <BadgePercent className="w-5 h-5 text-amber-400 mb-1" />
                <span className="text-[10px] font-bold text-slate-400 block uppercase">Target</span>
                <span className="text-sm font-bold text-white">98.4% Ach.</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6 max-w-md relative z-10 text-left">
            <h2 className="text-3xl font-extrabold tracking-tight leading-tight text-white">
              Optimize your daily sales route and performance.
            </h2>
            <p className="text-sm text-slate-400 leading-relaxed">
              Access your assigned customer outlets, complete biometric geofenced check-ins, capture verified outlet photos, and place retail orders offline.
            </p>

            <div className="grid grid-cols-3 gap-3 pt-4">
              <div className="bg-white/5 dark:bg-zinc-800/40 border border-white/10 p-3 rounded-xl backdrop-blur-sm">
                <MapPin className="w-5 h-5 text-indigo-400 mb-1" />
                <span className="text-[10px] font-bold text-slate-400 block uppercase">Geofence</span>
                <span className="text-sm font-bold text-white">Biometric</span>
              </div>
              <div className="bg-white/5 dark:bg-zinc-800/40 border border-white/10 p-3 rounded-xl backdrop-blur-sm">
                <Camera className="w-5 h-5 text-emerald-400 mb-1" />
                <span className="text-[10px] font-bold text-slate-400 block uppercase">Check-In</span>
                <span className="text-sm font-bold text-white">Live Photo</span>
              </div>
              <div className="bg-white/5 dark:bg-zinc-800/40 border border-white/10 p-3 rounded-xl backdrop-blur-sm">
                <Database className="w-5 h-5 text-amber-400 mb-1" />
                <span className="text-[10px] font-bold text-slate-400 block uppercase">Database</span>
                <span className="text-sm font-bold text-white">Offline Sync</span>
              </div>
            </div>
          </div>
        )}

        {/* Footer info */}
        <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider relative z-10 text-left">
          Bharat Mobile SFA Suite • Version 3.4.0 (PWA)
        </div>
      </div>

      {/* RIGHT SIDE PANEL - Sleek Login Card Form */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center items-center p-6 sm:p-12 relative">
        <div className="w-full max-w-md bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 rounded-2xl shadow-xl p-6 sm:p-8 space-y-6">
          
          {/* Mobile Header (Shows Logo only on small screens) */}
          <div className="text-center space-y-2 lg:hidden">
            <div className="mx-auto w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
              <Compass className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-slate-800 dark:text-zinc-50 tracking-tight">BHARAT SFA</h2>
              <span className="text-xs text-slate-400 dark:text-zinc-500 font-semibold tracking-wider uppercase">
                {isAdminMode ? 'Admin Console' : 'Executive Portal'}
              </span>
            </div>
          </div>

          {/* DYNAMIC RENDERING FOR ADMIN MODE */}
          {isAdminMode ? (
            <>
              <div className="space-y-1 text-left hidden lg:block">
                <h2 className="text-xl font-extrabold text-slate-800 dark:text-zinc-50 tracking-tight">
                  {adminIsForgot ? 'Reset Admin Password' : 'Admin Console'}
                </h2>
                <p className="text-xs text-slate-400 dark:text-zinc-500">
                  {adminIsForgot ? 'Enter registered admin email to recover central security code.' : 'Log in to enter the central administration portal.'}
                </p>
              </div>

              {/* Warning Banner */}
              <div className="flex gap-2.5 p-3 rounded-xl bg-indigo-50/50 border border-indigo-100 dark:bg-indigo-950/10 dark:border-indigo-900/40 text-left">
                <ShieldAlert className="w-4.5 h-4.5 text-indigo-500 shrink-0 mt-0.5" />
                <p className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400">
                  Authorized access only. Central administrator security tokens are active.
                </p>
              </div>

              {adminIsForgot ? (
                /* ADMIN FORGOT PASSWORD FORM */
                <form onSubmit={handleAdminForgotSubmit} className="space-y-4 text-left">
                  <div>
                    <label className="block text-xs text-slate-500 dark:text-zinc-400 font-bold mb-1 uppercase tracking-wider">Admin Registered Email</label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-3.5 flex items-center text-slate-400">
                        <Mail className="w-4 h-4" />
                      </span>
                      <input
                        type="email"
                        required
                        placeholder="admin@bharatsales.com"
                        value={adminForgotEmail}
                        onChange={e => setAdminForgotEmail(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 dark:border-zinc-800 bg-transparent rounded-xl focus:outline-none dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 focus:border-indigo-500"
                      />
                    </div>
                  </div>

                  <div className="flex justify-between items-center text-xs font-semibold pt-1">
                    <button
                      type="button"
                      onClick={() => setAdminIsForgot(false)}
                      className="flex items-center gap-1 text-slate-500 hover:text-slate-700 dark:hover:text-zinc-300 hover:underline animate-fade-in"
                    >
                      <ChevronLeft className="w-4 h-4" /> Back to Login
                    </button>
                  </div>

                  <button
                    type="submit"
                    className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-xl shadow-lg hover:shadow-indigo-500/20 transition-all border border-indigo-500 active:scale-[0.99] cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Recover Admin Account</span>
                  </button>
                </form>
              ) : (
                /* ADMIN STANDARD LOGIN / OTP FORM */
                <form onSubmit={handleAdminSubmit} className="space-y-4 text-left">
                  <div>
                    <label className="block text-xs text-slate-500 dark:text-zinc-400 font-bold mb-1 uppercase tracking-wider">Admin Username</label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-3.5 flex items-center text-slate-400">
                        <User className="w-4 h-4" />
                      </span>
                      <input
                        type="email"
                        value={adminUsername}
                        onChange={e => setAdminUsername(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 dark:border-zinc-800 bg-transparent rounded-xl focus:outline-none dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 font-semibold focus:border-indigo-500"
                        placeholder="admin@bharatsales.com"
                        required
                      />
                    </div>
                  </div>

                  {!adminIsOtpMode ? (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs text-slate-500 dark:text-zinc-400 font-bold mb-1 uppercase tracking-wider">Password</label>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-3.5 flex items-center text-slate-400">
                            <KeyRound className="w-4 h-4" />
                          </span>
                          <input
                            type="password"
                            value={adminPassword}
                            onChange={e => setAdminPassword(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 dark:border-zinc-800 bg-transparent rounded-xl focus:outline-none dark:bg-zinc-900 text-slate-700 dark:text-zinc-200"
                            placeholder="••••••••"
                            required
                          />
                        </div>
                      </div>

                      <div className="flex justify-between items-center text-xs font-semibold">
                        <button
                          type="button"
                          onClick={handleAdminOtpRequest}
                          className="text-indigo-600 dark:text-indigo-400 hover:underline"
                        >
                          Login via mobile OTP
                        </button>
                        <button
                          type="button"
                          onClick={() => setAdminIsForgot(true)}
                          className="text-indigo-600 dark:text-indigo-400 hover:underline"
                        >
                          Forgot Password?
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs text-slate-500 dark:text-zinc-400 font-bold mb-1 uppercase tracking-wider">OTP Code (SMS Verification)</label>
                        <input
                          type="text"
                          placeholder="Enter 4-digit code (e.g. 1234)"
                          maxLength={4}
                          value={adminOtpValue}
                          onChange={e => setAdminOtpValue(e.target.value)}
                          className="w-full px-3.5 py-2.5 text-center text-lg tracking-widest border border-slate-200 dark:border-zinc-800 bg-transparent rounded-xl focus:outline-none dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 font-bold"
                        />
                      </div>

                      <div className="flex justify-between items-center text-xs font-semibold">
                        <button
                          type="button"
                          onClick={() => setAdminIsOtpMode(false)}
                          className="text-slate-500 hover:underline"
                        >
                          Back to Password
                        </button>
                        <button
                          type="button"
                          onClick={handleAdminOtpRequest}
                          className="text-indigo-600 dark:text-indigo-400 hover:underline"
                        >
                          Resend Code
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Submit Trigger */}
                  <button
                    type="submit"
                    disabled={adminLoading}
                    className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-xl shadow-lg hover:shadow-indigo-500/20 transition-all border border-indigo-500 active:scale-[0.99] cursor-pointer disabled:opacity-50"
                  >
                    {adminLoading ? (
                      <span>Authenticating Admin...</span>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" />
                        <span>Verify & Authenticate</span>
                      </>
                    )}
                  </button>
                  <div className="text-center mt-4">
                    <span className="text-xs text-slate-400 dark:text-zinc-500 font-semibold">
                      Don't have an admin account?{' '}
                      <Link to="/register?admin=true" className="text-indigo-600 dark:text-indigo-400 hover:underline">
                        Register here
                      </Link>
                    </span>
                  </div>
                </form>
              )}
            </>
          ) : (
            /* DYNAMIC RENDERING FOR REPRESENTATIVE MODE */
            <>
              <div className="space-y-1 text-left hidden lg:block">
                <h2 className="text-xl font-extrabold text-slate-800 dark:text-zinc-50 tracking-tight">
                  {repIsForgot ? 'Reset Password' : 'Executive Portal'}
                </h2>
                <p className="text-xs text-slate-400 dark:text-zinc-500">
                  {repIsForgot ? 'Enter registered contact to recover security code.' : 'Log in to open your daily visits itinerary and order checkout sheets.'}
                </p>
              </div>

              {repIsForgot ? (
                /* REPRESENTATIVE FORGOT PASSWORD FORM */
                <form onSubmit={handleRepForgotSubmit} className="space-y-4 text-left">
                  <div>
                    <label className="block text-xs text-slate-500 dark:text-zinc-400 font-bold mb-1 uppercase tracking-wider">Email or Phone Number</label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-3.5 flex items-center text-slate-400">
                        <Mail className="w-4 h-4" />
                      </span>
                      <input
                        type="text"
                        required
                        placeholder="Enter email or +91 number"
                        value={repForgotEmail}
                        onChange={e => setRepForgotEmail(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 dark:border-zinc-800 bg-transparent rounded-xl focus:outline-none dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 focus:border-indigo-500"
                      />
                    </div>
                  </div>

                  <div className="flex justify-between items-center text-xs font-semibold pt-1">
                    <button
                      type="button"
                      onClick={() => setRepIsForgot(false)}
                      className="flex items-center gap-1 text-slate-500 hover:text-slate-700 dark:hover:text-zinc-300 hover:underline"
                    >
                      <ChevronLeft className="w-4 h-4" /> Back to Login
                    </button>
                  </div>

                  <button
                    type="submit"
                    className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-xl shadow-lg hover:shadow-indigo-500/20 transition-all border border-indigo-500 active:scale-[0.99] cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Recover Password</span>
                  </button>
                </form>
              ) : (
                /* REPRESENTATIVE STANDARD LOGIN / OTP FORM */
                <>
                  <div className="flex gap-2.5 p-3 rounded-xl bg-indigo-50/50 border border-indigo-100 dark:bg-indigo-950/10 dark:border-indigo-900/40 text-left">
                    <ShieldAlert className="w-4.5 h-4.5 text-indigo-500 shrink-0 mt-0.5" />
                    <p className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400">
                      Enter your registered sales representative email ID to simulate a real-world field worker checkout environment.
                    </p>
                  </div>

                  <form onSubmit={handleRepSubmit} className="space-y-4 text-left">
                    <div>
                      <label className="block text-xs text-slate-500 dark:text-zinc-400 font-bold mb-1 uppercase tracking-wider">Representative Email ID</label>
                      <div className="relative">
                        <span className="absolute inset-y-0 left-3.5 flex items-center text-slate-400">
                          <Mail className="w-4 h-4" />
                        </span>
                        <input
                          type="email"
                          required
                          value={repEmailInput}
                          onChange={e => {
                            setRepEmailInput(e.target.value);
                            setRepIsOtpMode(false);
                          }}
                          className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 dark:border-zinc-800 bg-transparent rounded-xl focus:outline-none dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 focus:border-indigo-500"
                          placeholder="aarav@bharatsales.com"
                        />
                      </div>
                    </div>

                    {!repIsOtpMode ? (
                      <div className="space-y-4">
                        <div>
                          <label className="block text-xs text-slate-500 dark:text-zinc-400 font-bold mb-1 uppercase tracking-wider">Password</label>
                          <div className="relative">
                            <span className="absolute inset-y-0 left-3.5 flex items-center text-slate-400">
                              <KeyRound className="w-4 h-4" />
                            </span>
                            <input
                              type="password"
                              placeholder="Enter security password"
                              value={repPassword}
                              onChange={e => setRepPassword(e.target.value)}
                              className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 dark:border-zinc-800 bg-transparent rounded-xl focus:outline-none dark:bg-zinc-900 text-slate-700 dark:text-zinc-200"
                            />
                          </div>
                        </div>

                        <div className="flex justify-between items-center text-xs font-semibold">
                          <button
                            type="button"
                            onClick={handleRepOtpRequest}
                            className="text-indigo-600 dark:text-indigo-400 hover:underline"
                          >
                            Login via mobile OTP
                          </button>
                          <button
                            type="button"
                            onClick={() => setRepIsForgot(true)}
                            className="text-indigo-600 dark:text-indigo-400 hover:underline"
                          >
                            Forgot Password?
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div>
                          <label className="block text-xs text-slate-500 dark:text-zinc-400 font-bold mb-1 uppercase tracking-wider">OTP Code (SMS Verification)</label>
                          <input
                            type="text"
                            placeholder="Enter 4-digit code (e.g. 4892)"
                            maxLength={4}
                            value={repOtpValue}
                            onChange={e => setRepOtpValue(e.target.value)}
                            className="w-full px-3.5 py-2.5 text-center text-lg tracking-widest border border-slate-200 dark:border-zinc-800 bg-transparent rounded-xl focus:outline-none dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 font-bold"
                          />
                        </div>

                        <div className="flex justify-between items-center text-xs font-semibold">
                          <button
                            type="button"
                            onClick={() => setRepIsOtpMode(false)}
                            className="text-slate-500 hover:underline"
                          >
                            Back to Password
                          </button>
                          <button
                            type="button"
                            onClick={handleRepOtpRequest}
                            className="text-indigo-600 dark:text-indigo-400 hover:underline"
                          >
                            Resend Code
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Submit Trigger */}
                    <button
                      type="submit"
                      className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-xl shadow-lg hover:shadow-indigo-500/20 transition-all border border-indigo-500 active:scale-[0.99] cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>Verify & Authenticate</span>
                    </button>
                    <div className="text-center mt-4">
                      <span className="text-xs text-slate-400 dark:text-zinc-500 font-semibold">
                        Don't have an account?{' '}
                        <Link to="/register" className="text-indigo-600 dark:text-indigo-400 hover:underline">
                          Register here
                        </Link>
                      </span>
                    </div>
                  </form>
                </>
              )}
            </>
          )}
        </div>

        {/* Footer info (Mobile view only) */}
        <div className="mt-8 text-center text-[10px] text-slate-400 dark:text-zinc-600 font-bold tracking-widest uppercase lg:hidden">
          Bharat Mobile SFA Suite • Version 3.4.0 (PWA)
        </div>
      </div>

    </div>
  );
}
