import React, { useState } from 'react';
import useAuthStore from '../../store/useAuthStore';
import useAppStore from '../../store/useAppStore';

const ManagePassword = ({ onBack }) => {
  const { changePassword, loading, error, clearAuthError } = useAuthStore();
  const { setStep } = useAppStore();

  const [form, setForm] = useState({
    current_password: '',
    new_password: '',
    confirm_new_password: ''
  });
  
  const [showPass, setShowPass] = useState({ curr: false, new: false, conf: false });
  const [showSuccess, setShowSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    clearAuthError();

    if (form.new_password !== form.confirm_new_password) {
      useAuthStore.setState({ error: "New passwords do not match!" });
      return; 
    }

    if (form.new_password.length < 8 || form.new_password.length > 15) {
      useAuthStore.setState({ error: "Password must be 8-15 characters long" });
      return;
    }

    const result = await changePassword(form);
    if (result.success) {
      setShowSuccess(true);
    }
  };

  const handleBack = () => {
    clearAuthError();
    onBack();
  };

  // Styles to match the image precisely
  const labelClass = "text-[15px] font-semibold text-slate-500 block mb-3 ml-1";
  const inputClass = "w-full p-4 h-[60px] rounded-2xl bg-white border border-slate-200 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition-all pr-12 text-slate-800 font-medium";

  return (
    <div className="flex flex-col min-h-[85vh] md:min-h-0 bg-white md:bg-transparent rounded-[32px] overflow-hidden">
      {/* Top Navigation */}
      <div className="flex items-center justify-between p-4 mb-2">
        <button 
          onClick={handleBack} 
          className="flex items-center gap-1 text-emerald-600 font-bold text-lg hover:opacity-70 transition-all"
        >
          <span className="text-2xl">‹</span> Back
        </button>
        <h2 className="text-xl font-black text-[#0a261a] tracking-tight">MA Password</h2>
        <div className="w-12"></div> {/* Spacer for symmetry */}
      </div>

      <div className="flex-1 px-6 pb-32">
        <form onSubmit={handleSubmit} className="space-y-1">
          
          {/* Current Password */}
          <div className="mb-6">
            <label className={labelClass}>Current Password</label>
            <div className="relative">
                <input 
                  type={showPass.curr ? "text" : "password"} 
                  className={inputClass} 
                  placeholder="Current Password" 
                  onChange={(e) => setForm({...form, current_password: e.target.value})}
                  required
                />
                <button 
                  type="button" 
                  onClick={() => setShowPass({...showPass, curr: !showPass.curr})} 
                  className="absolute right-4 top-1/2 -translate-y-1/2 opacity-30 text-xl"
                >
                  {showPass.curr ? '🙈' : '👁️'}
                </button>
            </div>
          </div>

          {/* New Password */}
          <div className="mb-4">
            <label className={labelClass}>New Password</label>
            <div className="relative">
                <input 
                  type={showPass.new ? "text" : "password"} 
                  className={inputClass} 
                  placeholder="New Password" 
                  onChange={(e) => setForm({...form, new_password: e.target.value})}
                  required
                />
                <button 
                  type="button" 
                  onClick={() => setShowPass({...showPass, new: !showPass.new})} 
                  className="absolute right-4 top-1/2 -translate-y-1/2 opacity-30 text-xl"
                >
                  {showPass.new ? '🙈' : '👁️'}
                </button>
            </div>
          </div>

          {/* Requirements List - Clean Dots style like your Image */}
          <div className="space-y-2 mb-8 ml-1">
            {[
              "Use from 8 to 15 characters",
              "Use both uppercase and lowercase letters",
              "Use a combination of numbers and English letters"
            ].map((text, idx) => (
              <div key={idx} className="flex items-start gap-2 text-[13px] text-slate-400 font-medium">
                <span className="mt-1.5 w-1 h-1 bg-slate-300 rounded-full shrink-0" />
                <span>{text}</span>
              </div>
            ))}
          </div>

          {/* Confirm Password */}
          <div className="mb-6">
            <label className={labelClass}>Confirm New Password</label>
            <div className="relative">
                <input 
                  type={showPass.conf ? "text" : "password"} 
                  className={inputClass} 
                  placeholder="Confirm New Password" 
                  onChange={(e) => setForm({...form, confirm_new_password: e.target.value})}
                  required
                />
                <button 
                  type="button" 
                  onClick={() => setShowPass({...showPass, conf: !showPass.conf})} 
                  className="absolute right-4 top-1/2 -translate-y-1/2 opacity-30 text-xl"
                >
                  {showPass.conf ? '🙈' : '👁️'}
                </button>
            </div>
          </div>

          {/* Error Message */}
          <div className="h-6 flex justify-center items-center">
            {error && <p className="text-red-500 text-xs font-bold animate-pulse">{error}</p>}
          </div>

          {/* Sticky/Fixed Bottom Button for Mobile */}
          <div className="fixed bottom-0 left-0 right-0 p-6 bg-white md:relative md:p-0 md:bg-transparent md:mt-10">
            <button 
              type="submit"
              disabled={loading}
              className={`w-full max-w-lg mx-auto block ${loading ? 'bg-slate-300' : 'bg-[#0a261a]'} text-white py-5 rounded-full font-black text-lg shadow-xl active:scale-[0.98] transition-all flex justify-center items-center`}
            >
              {loading ? (
                  <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : "Submit"}
            </button>
          </div>

        </form>
      </div>

      {/* Success Modal */}
      {showSuccess && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white rounded-[40px] p-10 max-w-sm w-full text-center shadow-2xl animate-in zoom-in duration-300">
            <div className="w-20 h-20 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6 text-4xl shadow-inner">✓</div>
            <h3 className="text-2xl font-black mb-4 text-[#0a261a]">Success!</h3>
            <p className="text-gray-500 mb-8 font-medium">Your password has been changed successfully.</p>
            <button 
              onClick={() => setStep('dashboard')}
              className="w-full bg-[#0a261a] text-white py-4 rounded-2xl font-bold hover:opacity-90 transition-all"
            >
              Okay, Thanks
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManagePassword;