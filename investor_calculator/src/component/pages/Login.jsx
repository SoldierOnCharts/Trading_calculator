import React, { useState } from 'react';
import useAuthStore from '../../store/useAuthStore';
import useAppStore from '../../store/useAppStore'; 

const Login = ({ onRegister }) => {
  const [form, setForm] = useState({ phone: '', password: '' });
  // Password visibility ke liye new state
  const [showPassword, setShowPassword] = useState(false);
  
  const { login, loading, error } = useAuthStore();
  const { setStep } = useAppStore();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await login(form.phone, form.password);
    if (result.success) {
      setStep('dashboard');
    }
  };

  return (
    <div className="bg-white rounded-[32px] p-8 shadow-xl animate-in fade-in duration-500">
      <h1 className="text-3xl font-black text-[#0a261a]">Welcome Back</h1>
      <p className="text-gray-500 mb-8 font-medium">Login to your account</p>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="text-sm font-bold text-slate-700 block mb-2 ml-1">Phone Number</label>
          <input 
            type="tel"
            required
            className="w-full p-4 h-14 rounded-2xl bg-slate-50 border border-transparent focus:border-emerald-500 outline-none transition-all font-bold text-slate-800"
            placeholder="Enter your phone number"
            onChange={(e) => setForm({...form, phone: e.target.value})}
          />
        </div>

        <div>
          <label className="text-sm font-bold text-slate-700 block mb-2 ml-1">Password</label>
          <div className="relative">
            <input 
              // State ke basis par type change hoga
              type={showPassword ? "text" : "password"}
              required
              className="w-full p-4 h-14 rounded-2xl bg-slate-50 border border-transparent focus:border-emerald-500 outline-none transition-all pr-12 font-bold text-slate-800"
              placeholder="Enter your password"
              onChange={(e) => setForm({...form, password: e.target.value})}
            />
            
            {/* Show/Hide Toggle Button */}
            <button 
              type="button" // Important: Form submit hone se rokne ke liye
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 opacity-30 hover:opacity-100 transition-opacity text-xl"
            >
              {showPassword ? '🙈' : '👁️'}
            </button>
          </div>
          
          {/* API Error Message (Fixed height to prevent jumping) */}
          <div className="h-5 mt-2 ml-1">
            {error && <p className="text-red-500 text-xs font-bold leading-none">{error}</p>}
          </div>
        </div>

        <button 
          disabled={loading}
          className={`w-full ${loading ? 'bg-slate-300' : 'bg-[#0a261a]'} text-white py-4 h-14 rounded-2xl font-black text-lg shadow-lg active:scale-95 transition-all flex justify-center items-center`}
        >
          {loading ? (
             <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
          ) : "Login"}
        </button>
      </form>

      <p className="text-center mt-8 text-sm text-gray-400 font-medium">
        Don't have an account? <button onClick={onRegister} className="text-emerald-600 font-black ml-1">Register</button>
      </p>
    </div>
  );
};

export default Login;