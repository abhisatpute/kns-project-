import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Zap, Eye, EyeOff } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuthStore } from '@/store/auth.store';

export const LoginPage = () => {
  const navigate = useNavigate();
  const { login, isLoading } = useAuthStore();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await login(form.email, form.password);
      // Redirect based on role
      const user = useAuthStore.getState().user;
      if (user?.role === 'admin') navigate('/admin');
      else if (user?.role === 'retailer') navigate('/retailer');
      else navigate('/shop');
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Login failed. Please try again.');
    }
  };

  const demoLogin = async (role: string) => {
    const creds: Record<string, { email: string; password: string }> = {
      admin: { email: 'admin@ksn.com', password: 'admin123' },
      retailer: { email: 'sunita@retailer.com', password: 'retailer123' },
      customer: { email: 'rahul@customer.com', password: 'customer123' },
    };
    setForm(creds[role]);
  };

  return (
    <div
      className="min-h-screen bg-gray-50 flex items-center justify-center px-4"
      style={{
        background:
          'radial-gradient(ellipse at 30% 50%, rgba(245,158,11,0.08) 0%, transparent 60%), radial-gradient(ellipse at 70% 20%, rgba(249,115,22,0.08) 0%, transparent 60%), #f8fafc'
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="glass w-full max-w-sm p-8 bg-white border border-gray-200"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center mx-auto mb-4">
            <Zap size={22} className="text-white" />
          </div>

          <h1 className="font-display font-bold text-2xl text-gray-800">
            KSN Platform
          </h1>

          <p className="text-gray-500 text-sm mt-1">
            Sign in to your account
          </p>
        </div>

        {/* Demo buttons */}
        <div className="flex gap-2 mb-6">
          {['admin', 'retailer', 'customer'].map(role => (
            <button
              key={role}
              onClick={() => demoLogin(role)}
              className="flex-1 py-1.5 text-[10px] font-semibold rounded-lg border border-gray-300 text-gray-500 hover:text-amber-600 hover:bg-amber-50 transition-all capitalize"
            >
              {role}
            </button>
          ))}
        </div>

        <div className="text-center text-[10px] text-gray-400 mb-5">
          ↑ Quick demo login ↑
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-3 mb-4 text-red-600 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="label text-gray-600">Email</label>
            <input
              className="input border-gray-300 text-gray-800 placeholder:text-gray-400 focus:border-amber-500 focus:ring-amber-200"
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="label text-gray-600">Password</label>
            <div className="relative">
              <input
                className="input pr-10 border-gray-300 text-gray-800 placeholder:text-gray-400 focus:border-amber-500 focus:ring-amber-200"
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                required
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 transition-colors"
              >
                {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="btn-primary w-full py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:shadow-amber-500/30 mt-2"
          >
            {isLoading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="text-center text-gray-500 text-xs mt-6">
          Don't have an account?{' '}
          <button
            onClick={() => navigate('/register')}
            className="text-amber-600 hover:underline"
          >
            Register
          </button>
        </p>
      </motion.div>
    </div>
  );
};

// import React, { useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { Zap, Eye, EyeOff } from 'lucide-react';
// import { motion } from 'framer-motion';
// import { useAuthStore } from '@/store/auth.store';

// export const LoginPage = () => {
//   const navigate = useNavigate();
//   const { login, isLoading } = useAuthStore();
//   const [form, setForm] = useState({ email: '', password: '' });
//   const [showPassword, setShowPassword] = useState(false);
//   const [error, setError] = useState('');

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setError('');
//     try {
//       await login(form.email, form.password);
//       // Redirect based on role
//       const user = useAuthStore.getState().user;
//       if (user?.role === 'admin') navigate('/admin');
//       else if (user?.role === 'retailer') navigate('/retailer');
//       else navigate('/shop');
//     } catch (err: any) {
//       setError(err?.response?.data?.message || 'Login failed. Please try again.');
//     }
//   };

//   const demoLogin = async (role: string) => {
//     const creds: Record<string, { email: string; password: string }> = {
//       admin: { email: 'admin@ksn.com', password: 'admin123' },
//       retailer: { email: 'sunita@retailer.com', password: 'retailer123' },
//       customer: { email: 'rahul@customer.com', password: 'customer123' },
//     };
//     setForm(creds[role]);
//   };

//   return (
//     <div className="min-h-screen bg-bg flex items-center justify-center px-4"
//       style={{ background: 'radial-gradient(ellipse at 30% 50%, rgba(0,212,255,0.05) 0%, transparent 60%), radial-gradient(ellipse at 70% 20%, rgba(179,136,255,0.05) 0%, transparent 60%), #080c14' }}>
//       <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
//         className="glass w-full max-w-sm p-8">
//         {/* Logo */}
//         <div className="text-center mb-8">
//           <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-accent to-blue-600 flex items-center justify-center mx-auto mb-4 animate-glow">
//             <Zap size={22} className="text-bg" />
//           </div>
//           <h1 className="font-display font-bold text-2xl">KSN Platform</h1>
//           <p className="text-white/30 text-sm mt-1">Sign in to your account</p>
//         </div>

//         {/* Demo buttons */}
//         <div className="flex gap-2 mb-6">
//           {['admin', 'retailer', 'customer'].map(role => (
//             <button key={role} onClick={() => demoLogin(role)}
//               className="flex-1 py-1.5 text-[10px] font-semibold rounded-lg border border-white/[0.06] text-white/40 hover:text-white hover:bg-white/[0.04] transition-all capitalize">
//               {role}
//             </button>
//           ))}
//         </div>
//         <div className="text-center text-[10px] text-white/20 mb-5">↑ Quick demo login ↑</div>

//         {error && (
//           <div className="bg-coral/10 border border-coral/20 rounded-xl p-3 mb-4 text-coral text-xs">{error}</div>
//         )}

//         <form onSubmit={handleSubmit} className="flex flex-col gap-4">
//           <div>
//             <label className="label">Email</label>
//             <input className="input" type="email" placeholder="you@example.com"
//               value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
//           </div>
//           <div>
//             <label className="label">Password</label>
//             <div className="relative">
//               <input className="input pr-10" type={showPassword ? 'text' : 'password'}
//                 placeholder="••••••••" value={form.password}
//                 onChange={e => setForm({ ...form, password: e.target.value })} required />
//               <button type="button" onClick={() => setShowPassword(!showPassword)}
//                 className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white transition-colors">
//                 {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
//               </button>
//             </div>
//           </div>
//           <button type="submit" disabled={isLoading} className="btn-primary w-full py-3 mt-2">
//             {isLoading ? 'Signing in...' : 'Sign In'}
//           </button>
//         </form>

//         <p className="text-center text-white/30 text-xs mt-6">
//           Don't have an account?{' '}
//           <button onClick={() => navigate('/register')} className="text-accent hover:underline">
//             Register
//           </button>
//         </p>
//       </motion.div>
//     </div>
//   );
// };
