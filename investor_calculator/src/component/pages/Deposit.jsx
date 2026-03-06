import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useAuthStore from '../../store/useAuthStore'; // Import the store

const plans = [
  { id: 1, name: "Starter Plan", label: "Starter Plan (24% Yearly)", min: 0, max: 500000 },
  { id: 2, name: "Growth Plan", label: "Growth Plan (36% Yearly)", min: 500001, max: 5000000 },
  { id: 3, name: "Elite Plan", label: "Elite VIP Plan (60% Yearly)", min: 5000001, max: Infinity }
];

const Deposit = ({ balance, onBack }) => {
  const { makeDeposit, loading, error, clearAuthError } = useAuthStore();
  const [amount, setAmount] = useState(1000);
  const [selectedPlan, setSelectedPlan] = useState(plans[0]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [showPopup, setShowPopup] = useState({ show: false, type: 'success', msg: "" });

  // AUTO-SELECT LOGIC
  useEffect(() => {
    const autoPlan = plans.find(p => amount >= p.min && amount <= p.max);
    if (autoPlan) setSelectedPlan(autoPlan);
  }, [amount]);

  const handleDepositSubmit = async () => {
    // 1. Local Validation
    if (amount < selectedPlan.min) {
        setShowPopup({ 
            show: true, 
            type: 'error',
            msg: `Minimum deposit for ${selectedPlan.name} is ₹${selectedPlan.min.toLocaleString('en-IN')}.` 
        });
        return;
    }
    
    // 2. API Call from Store
    const result = await makeDeposit(selectedPlan.name, amount);
    
    if (result.success) {
        setShowPopup({ 
            show: true, 
            type: 'success',
            msg: "We have received your deposit request! Our team will contact you shortly for payment details." 
        });
    } else {
        // Error is already set in the store and handled by UI below
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-right duration-300 relative">
      <div className="flex items-center justify-between mb-6">
        <button onClick={() => { clearAuthError(); onBack(); }} className="text-emerald-700 font-bold flex items-center gap-1">
          <span className="text-xl">←</span> Back
        </button>
        <h2 className="text-xl font-black text-[#0a261a]">Deposit Funds</h2>
        <div className="w-10"></div>
      </div>

      <div className="bg-white rounded-[32px] p-6 shadow-xl space-y-8">
        <div className="text-center">
            <p className="text-gray-400 text-sm font-bold mb-2">Current Portfolio Value</p>
            <h1 className="text-3xl font-black text-[#0a261a]">₹{balance?.toLocaleString('en-IN')}</h1>
            <div className="h-[1px] bg-gray-100 w-full mt-6" />
        </div>

        {/* Amount Input */}
        <div>
            <label className="text-sm font-bold text-slate-500 mb-2 block">Enter Amount (INR)</label>
            <div className="bg-slate-50 p-6 rounded-3xl border-2 border-transparent focus-within:border-emerald-500 transition-all flex items-center gap-3">
                <span className="text-2xl font-black text-slate-900">₹</span>
                <input 
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    className="bg-transparent text-2xl font-black outline-none w-full"
                />
            </div>
            {/* Quick Pills */}
            <div className="flex flex-wrap gap-2 mt-4">
                {[1000, 50000, 100000, 1000000].map(val => (
                    <button 
                        key={val}
                        onClick={() => setAmount(prev => prev + val)}
                        className="px-4 py-2 bg-emerald-50 border border-emerald-100 rounded-full text-emerald-700 text-xs font-bold"
                    >
                        +₹{val.toLocaleString('en-IN')}
                    </button>
                ))}
            </div>
        </div>

        {/* Custom Dropdown */}
        <div className="relative">
            <label className="text-sm font-bold text-slate-500 mb-2 block">Choose Investment Plan</label>
            <button 
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="w-full p-5 bg-white border border-gray-200 rounded-2xl flex justify-between items-center text-slate-600 font-medium"
            >
                {selectedPlan.label}
                <span className={`transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`}>▼</span>
            </button>

            <AnimatePresence>
                {isDropdownOpen && (
                    <motion.div 
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="absolute w-full mt-2 bg-white border border-gray-100 rounded-2xl shadow-2xl z-50 overflow-hidden"
                    >
                        {plans.map(plan => (
                            <button 
                                key={plan.id}
                                onClick={() => { setSelectedPlan(plan); setIsDropdownOpen(false); }}
                                className={`w-full text-left p-5 hover:bg-slate-50 transition-colors border-b last:border-0 border-gray-50 ${selectedPlan.id === plan.id ? 'bg-emerald-50 text-emerald-700 font-bold' : ''}`}
                            >
                                {plan.label}
                            </button>
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>

        {error && <p className="text-red-500 text-xs font-bold text-center">{error}</p>}

        <button 
            disabled={loading}
            onClick={handleDepositSubmit}
            className={`w-full ${loading ? 'bg-slate-400' : 'bg-[#0a261a]'} text-white py-5 rounded-2xl font-black text-lg active:scale-95 transition-all flex justify-center`}
        >
            {loading ? <div className="w-6 h-6 border-2 border-white/20 border-t-white rounded-full animate-spin" /> : "Submit Deposit Request"}
        </button>
      </div>

      {/* SUCCESS/ERROR POPUP */}
      <AnimatePresence>
        {showPopup.show && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm" onClick={() => setShowPopup({show: false})}>
                <motion.div 
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.9, opacity: 0 }}
                    className="bg-white rounded-[40px] p-10 max-w-sm w-full text-center shadow-2xl"
                    onClick={e => e.stopPropagation()}
                >
                    <div className={`w-20 h-20 ${showPopup.type === 'success' ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'} rounded-full flex items-center justify-center mx-auto mb-6 text-4xl font-bold`}>
                        {showPopup.type === 'success' ? '✓' : '!'}
                    </div>
                    <h3 className="text-xl font-black mb-4">{showPopup.type === 'success' ? 'Request Received' : 'Alert'}</h3>
                    <p className="text-gray-600 mb-8 font-medium leading-relaxed">{showPopup.msg}</p>
                    <button 
                        onClick={() => {
                            setShowPopup({show: false});
                            if(showPopup.type === 'success') onBack();
                        }}
                        className="w-full bg-[#0a261a] text-white py-4 rounded-2xl font-bold"
                    >
                        Okay, Great!
                    </button>
                </motion.div>
            </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Deposit;