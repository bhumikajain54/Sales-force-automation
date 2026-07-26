import React, { useState } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { Compass, KeyRound, Sparkles, User, Mail, Phone, Briefcase, BarChart3, MapPin, BadgePercent } from 'lucide-react';
import { useSalesStore } from '../../store/store';
import toast from 'react-hot-toast';

export default function Register() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { addEmployee, registerAdmin } = useSalesStore();

  const isAdminMode = searchParams.get('admin') === 'true' || searchParams.get('role') === 'admin';

  // --- STATE FOR REPRESENTATIVE ---
  const [repName, setRepName] = useState('');
  const [repEmail, setRepEmail] = useState('');
  const [repPhone, setRepPhone] = useState('');
  const [repDesignation, setRepDesignation] = useState('Field Sales Representative');
  const [repPassword, setRepPassword] = useState('');
  const [repConfirmPassword, setRepConfirmPassword] = useState('');

  // --- STATE FOR ADMIN ---
  const [adminName, setAdminName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminDesignation, setAdminDesignation] = useState('Administrator');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminConfirmPassword, setAdminConfirmPassword] = useState('');

  const [loading, setLoading] = useState(false);

  // --- HANDLERS ---
  const handleRepRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!repName || !repEmail || !repPhone || !repPassword || !repConfirmPassword) {
      toast.error('Please fill in all the registration fields.');
      return;
    }

    if (repPassword !== repConfirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }

    setLoading(true);

    setTimeout(() => {
      const randomId = `EMP${Math.floor(1000 + Math.random() * 9000)}`;
      const routeId = `rt-${Math.floor(10 + Math.random() * 90)}`;

      addEmployee({
        name: repName,
        photo: 'https://images.unsplash.com/photo-1566492031773-4f4e44671857?w=150&auto=format&fit=crop&q=80',
        employeeId: randomId,
        designation: repDesignation,
        manager: 'Rajesh Patel (VP Sales)',
        phone: repPhone,
        email: repEmail,
        currentStatus: 'Offline',
        routeId,
        assignedCounters: []
      });

      toast.success(`Registered successfully! Your Employee ID is: ${randomId}`);
      setLoading(false);
      navigate('/login');
    }, 800);
  };

  const handleAdminRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!adminName || !adminEmail || !adminPassword || !adminConfirmPassword) {
      toast.error('Please fill in all details.');
      return;
    }

    if (adminPassword !== adminConfirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }

    setLoading(true);

    setTimeout(() => {
      registerAdmin(adminName, adminEmail, adminPassword);
      toast.success('Administrator profile registered successfully!');
      setLoading(false);
      navigate('/login?admin=true');
    }, 800);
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
              Access central command tools.
            </h2>
            <p className="text-sm text-slate-400 leading-relaxed">
              Create a central admin profile to analyze real-time sales routes, disburse payroll, and monitor field check-ins.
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
              Join the elite Bharat Sales Force today.
            </h2>
            <p className="text-sm text-slate-400 leading-relaxed">
              Create an executive profile to access customer outlets, geofenced route tracking, and instant order delivery pipelines.
            </p>
          </div>
        )}

        {/* Footer info */}
        <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider relative z-10 text-left">
          Bharat Mobile SFA Suite • Version 3.4.0 (PWA)
        </div>
      </div>

      {/* RIGHT SIDE PANEL - Registration Form */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center items-center p-6 sm:p-12 relative overflow-y-auto">
        <div className="w-full max-w-md bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 rounded-2xl shadow-xl p-6 sm:p-8 space-y-5 my-8">
          
          <div className="text-center space-y-2 lg:hidden">
            <div className="mx-auto w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
              <Compass className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-slate-800 dark:text-zinc-50 tracking-tight">BHARAT SFA</h2>
              <span className="text-xs text-slate-400 dark:text-zinc-500 font-semibold tracking-wider uppercase">
                {isAdminMode ? 'Admin Signup' : 'Representative Signup'}
              </span>
            </div>
          </div>

          <div className="space-y-1 text-left hidden lg:block">
            <h2 className="text-xl font-extrabold text-slate-800 dark:text-zinc-50 tracking-tight">
              {isAdminMode ? 'Admin Signup' : 'Representative Signup'}
            </h2>
            <p className="text-xs text-slate-400 dark:text-zinc-500">
              {isAdminMode ? 'Register your administrator credentials to manage the portal.' : 'Register your representative profile to join the portal.'}
            </p>
          </div>

          {/* DYNAMIC FORM RENDER */}
          {isAdminMode ? (
            /* ADMIN REGISTRATION FORM */
            <form onSubmit={handleAdminRegisterSubmit} className="space-y-4 text-left">
              <div>
                <label className="block text-xs text-slate-500 dark:text-zinc-400 font-bold mb-1 uppercase tracking-wider">Admin Name</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-3.5 flex items-center text-slate-400">
                    <User className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    required
                    value={adminName}
                    onChange={e => setAdminName(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 dark:border-zinc-800 bg-transparent rounded-xl focus:outline-none dark:bg-zinc-900 text-slate-700 dark:text-zinc-200"
                    placeholder="Enter administrator name"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-500 dark:text-zinc-400 font-bold mb-1 uppercase tracking-wider">Email Address</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-3.5 flex items-center text-slate-400">
                    <Mail className="w-4 h-4" />
                  </span>
                  <input
                    type="email"
                    required
                    value={adminEmail}
                    onChange={e => setAdminEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 dark:border-zinc-800 bg-transparent rounded-xl focus:outline-none dark:bg-zinc-900 text-slate-700 dark:text-zinc-200"
                    placeholder="admin@bharatsales.com"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs text-slate-500 dark:text-zinc-400 font-bold mb-1 uppercase tracking-wider">Select Designation</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-3.5 flex items-center text-slate-400">
                    <Briefcase className="w-4 h-4" />
                  </span>
                  <select
                    value={adminDesignation}
                    onChange={e => setAdminDesignation(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 dark:border-zinc-800 bg-transparent rounded-xl focus:outline-none dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 font-semibold"
                  >
                    <option value="Administrator">Administrator</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs text-slate-500 dark:text-zinc-400 font-bold mb-1 uppercase tracking-wider">Password</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-3.5 flex items-center text-slate-400">
                    <KeyRound className="w-4 h-4" />
                  </span>
                  <input
                    type="password"
                    required
                    value={adminPassword}
                    onChange={e => setAdminPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 dark:border-zinc-800 bg-transparent rounded-xl focus:outline-none dark:bg-zinc-900 text-slate-700 dark:text-zinc-200"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-500 dark:text-zinc-400 font-bold mb-1 uppercase tracking-wider">Confirm Password</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-3.5 flex items-center text-slate-400">
                    <KeyRound className="w-4 h-4" />
                  </span>
                  <input
                    type="password"
                    required
                    value={adminConfirmPassword}
                    onChange={e => setAdminConfirmPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 dark:border-zinc-800 bg-transparent rounded-xl focus:outline-none dark:bg-zinc-900 text-slate-700 dark:text-zinc-200"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              {/* Submit Trigger */}
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-xl shadow-lg hover:shadow-indigo-500/20 transition-all border border-indigo-500 active:scale-[0.99] cursor-pointer disabled:opacity-50 mt-4"
              >
                {loading ? (
                  <span>Registering Admin Account...</span>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Register Profile</span>
                  </>
                )}
              </button>
            </form>
          ) : (
            /* REPRESENTATIVE REGISTRATION FORM */
            <form onSubmit={handleRepRegisterSubmit} className="space-y-3.5 text-left">
              <div>
                <label className="block text-xs text-slate-500 dark:text-zinc-400 font-bold mb-1 uppercase tracking-wider">Full Name</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-3.5 flex items-center text-slate-400">
                    <User className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    required
                    value={repName}
                    onChange={e => setRepName(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 dark:border-zinc-800 bg-transparent rounded-xl focus:outline-none dark:bg-zinc-900 text-slate-700 dark:text-zinc-200"
                    placeholder="Enter full name"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-500 dark:text-zinc-400 font-bold mb-1 uppercase tracking-wider">Email Address</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-3.5 flex items-center text-slate-400">
                    <Mail className="w-4 h-4" />
                  </span>
                  <input
                    type="email"
                    required
                    value={repEmail}
                    onChange={e => setRepEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 dark:border-zinc-800 bg-transparent rounded-xl focus:outline-none dark:bg-zinc-900 text-slate-700 dark:text-zinc-200"
                    placeholder="name@bharatsales.com"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-500 dark:text-zinc-400 font-bold mb-1 uppercase tracking-wider">Phone Number</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-3.5 flex items-center text-slate-400">
                    <Phone className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    required
                    value={repPhone}
                    onChange={e => setRepPhone(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 dark:border-zinc-800 bg-transparent rounded-xl focus:outline-none dark:bg-zinc-900 text-slate-700 dark:text-zinc-200"
                    placeholder="+91 XXXXX XXXXX"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-500 dark:text-zinc-400 font-bold mb-1 uppercase tracking-wider">Select Designation</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-3.5 flex items-center text-slate-400">
                    <Briefcase className="w-4 h-4" />
                  </span>
                  <select
                    value={repDesignation}
                    onChange={e => setRepDesignation(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 dark:border-zinc-800 bg-transparent rounded-xl focus:outline-none dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 font-semibold"
                  >
                    <option value="Field Sales Representative">Field Sales Representative</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-500 dark:text-zinc-400 font-bold mb-1 uppercase tracking-wider">Password</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-3.5 flex items-center text-slate-400">
                    <KeyRound className="w-4 h-4" />
                  </span>
                  <input
                    type="password"
                    required
                    value={repPassword}
                    onChange={e => setRepPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 dark:border-zinc-800 bg-transparent rounded-xl focus:outline-none dark:bg-zinc-900 text-slate-700 dark:text-zinc-200"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-500 dark:text-zinc-400 font-bold mb-1 uppercase tracking-wider">Confirm Password</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-3.5 flex items-center text-slate-400">
                    <KeyRound className="w-4 h-4" />
                  </span>
                  <input
                    type="password"
                    required
                    value={repConfirmPassword}
                    onChange={e => setRepConfirmPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 dark:border-zinc-800 bg-transparent rounded-xl focus:outline-none dark:bg-zinc-900 text-slate-700 dark:text-zinc-200"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              {/* Submit Trigger */}
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-xl shadow-lg hover:shadow-indigo-500/20 transition-all border border-indigo-500 active:scale-[0.99] cursor-pointer disabled:opacity-50 mt-4"
              >
                {loading ? (
                  <span>Registering Profile...</span>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Create Account</span>
                  </>
                )}
              </button>
            </form>
          )}

          <div className="text-center">
            <span className="text-xs text-slate-400 dark:text-zinc-500 font-semibold">
              {isAdminMode ? (
                <>
                  Already have an admin account?{' '}
                  <Link to="/login?admin=true" className="text-indigo-600 dark:text-indigo-400 hover:underline">
                    Login here
                  </Link>
                </>
              ) : (
                <>
                  Already have an account?{' '}
                  <Link to="/login" className="text-indigo-600 dark:text-indigo-400 hover:underline">
                    Login here
                  </Link>
                </>
              )}
            </span>
          </div>
        </div>
      </div>

    </div>
  );
}
