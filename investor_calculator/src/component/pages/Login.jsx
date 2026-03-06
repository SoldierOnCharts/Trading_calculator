import React, { useState } from 'react';
import useAuthStore from '../../store/useAuthStore';
import useAppStore from '../../store/useAppStore'; // Page navigation ke liye

const Login = ({ onRegister }) => {
  const [form, setForm] = useState({ phone: '', password: '' });
  const { login, loading, error } = useAuthStore();
  const { setStep } = useAppStore(); // Aapka purana navigation store

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Store ka login function call karein
    const result = await login(form.phone, form.password);
    
    if (result.success) {
      // Login success hone par dashboard pe bhej dein
      setStep('dashboard');
    }
  };

  return (
    <div className="bg-white rounded-[32px] p-8 shadow-xl">
      <h1 className="text-3xl font-black text-[#0a261a]">Welcome Back</h1>
      <p className="text-gray-500 mb-8">Login to your account</p>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="text-sm font-bold text-slate-700 block mb-2">Phone Number</label>
          <input 
            type="tel"
            className="w-full p-4 rounded-2xl bg-slate-50 border border-transparent focus:border-emerald-500 outline-none transition-all"
            placeholder="Enter your phone number"
            onChange={(e) => setForm({...form, phone: e.target.value})}
          />
        </div>

        <div>
          <label className="text-sm font-bold text-slate-700 block mb-2">Password</label>
          <input 
            type="password"
            className="w-full p-4 rounded-2xl bg-slate-50 border border-transparent focus:border-emerald-500 outline-none transition-all"
            placeholder="Enter your password"
            onChange={(e) => setForm({...form, password: e.target.value})}
          />
          {/* API Error Message */}
          {error && <p className="text-red-500 text-xs font-bold mt-2 ml-1">{error}</p>}
        </div>

        <button 
          disabled={loading}
          className="w-full bg-[#0a261a] text-white py-4 rounded-2xl font-bold text-lg hover:opacity-95 transition-all flex justify-center"
        >
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>

      <p className="text-center mt-6 text-sm text-gray-500">
        Don't have an account? <button onClick={onRegister} className="text-emerald-600 font-bold">Register</button>
      </p>
    </div>
  );
};

export default Login;