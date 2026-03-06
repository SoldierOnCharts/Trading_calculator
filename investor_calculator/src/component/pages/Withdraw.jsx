import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useAuthStore from '../../store/useAuthStore';
import useAppStore from '../../store/useAppStore';

const Withdraw = ({ onBack }) => {
  const { fetchInvestments, requestWithdrawal, loading, error, clearAuthError } = useAuthStore();
  const { setStep } = useAppStore();
  
  const [investments, setInvestments] = useState([]);
  const [selectedInv, setSelectedInv] = useState(null);
  const [amount, setAmount] = useState(0);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      const res = await fetchInvestments();
      if (res.success) {
        setInvestments(res.data);
      }
    };
    loadData();
  }, []);

  const totalPortfolioValue = investments.reduce((acc, inv) => acc + Number(inv.amount), 0);

  const handleWithdraw = async (e) => {
    e.preventDefault();
    if (!selectedInv || amount <= 0) return;

    const result = await requestWithdrawal(selectedInv.id, amount);
    if (result.success) {
      setShowSuccess(true);
    }
  };

  const quickAmounts = [1000, 5000, 25000, 50000];

  return (
    <div className="flex flex-col min-h-[90vh] md:min-h-0 animate-in fade-in duration-300">

      {/* Main Card */}
      <div className="bg-white rounded-[40px] p-8 shadow-2xl shadow-slate-200/50 border border-slate-50 flex-1">
        
        {/* Total Balance Section */}
        <div className="text-center mb-8">
            <p className="text-slate-400 text-sm font-semibold mb-2">Total Available Portfolio</p>
            <h1 className="text-3xl font-black text-[#0a261a] break-all px-2 leading-tight">
                ₹{totalPortfolioValue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </h1>
            <div className="h-[1px] bg-slate-100 w-full mt-8" />
        </div>

        {/* Dropdown Section */}
        <div className="mb-8">
            <label className="text-sm font-bold text-slate-600 mb-3 block">Withdraw From</label>
            <div className="relative">
                <button 
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    type="button"
                    className="w-full p-5 bg-white border border-slate-200 rounded-2xl flex justify-between items-center text-slate-400 font-medium"
                >
                    <span className={selectedInv ? "text-slate-800 font-bold" : ""}>
                        {selectedInv ? `${selectedInv.plan_name} | Available: ₹${Number(selectedInv.amount).toLocaleString()}` : "Select an investment pot..."}
                    </span>
                    <span className={`transition-transform duration-300 ${isDropdownOpen ? 'rotate-180' : ''}`}>
                        <svg width="14" height="8" viewBox="0 0 14 8" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M1 1L7 7L13 1" stroke="#64748B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                    </span>
                </button>

                <AnimatePresence>
                    {isDropdownOpen && (
                        <motion.div 
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="absolute z-50 w-full mt-2 bg-white border border-slate-100 rounded-2xl shadow-2xl max-h-60 overflow-y-auto"
                        >
                            {investments.map(inv => (
                                <button
                                    key={inv.id}
                                    onClick={() => { setSelectedInv(inv); setIsDropdownOpen(false); }}
                                    className="w-full text-left p-5 hover:bg-slate-50 border-b border-slate-50 last:border-0 transition-colors"
                                >
                                    <p className="font-bold text-slate-800">{inv.plan_name}</p>
                                    <p className="text-xs text-slate-400 font-bold">Available: ₹{Number(inv.amount).toLocaleString()}</p>
                                </button>
                            ))}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>

        {/* Amount Section */}
        <div className="mb-6">
            <label className="text-sm font-bold text-slate-600 mb-3 block">Enter Amount (INR)</label>
            <div className="bg-slate-50/50 border border-slate-100 rounded-[32px] p-8 flex items-center justify-center gap-3">
                <span className="text-3xl font-black text-slate-900">₹</span>
                <input 
                    type="number"
                    value={amount === 0 ? "" : amount}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    className="bg-transparent text-3xl font-black text-slate-900 outline-none w-full max-w-[200px]"
                    placeholder="0"
                />
            </div>
        </div>

        {/* Quick Pills Section */}
        <div className="grid grid-cols-2 gap-3 mb-10">
            {quickAmounts.map(val => (
                <button 
                    key={val}
                    type="button"
                    onClick={() => setAmount(val)}
                    className="py-3 px-4 border border-red-200 text-red-500 rounded-full text-sm font-bold bg-white hover:bg-red-50 transition-colors"
                >
                    -₹{val.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </button>
            ))}
        </div>

        {error && <p className="text-red-500 text-xs font-bold text-center mb-4">{error}</p>}
      </div>

      {/* Submit Button - Desktop relative, Mobile fixed-style */}
      <div className="p-4 md:p-0 mt-8">
          <button 
            onClick={handleWithdraw}
            disabled={loading || !selectedInv}
            className={`w-full ${loading ? 'bg-slate-300' : 'bg-[#0a261a]'} text-white py-5 rounded-[24px] font-black text-lg shadow-xl active:scale-[0.98] transition-all flex justify-center`}
          >
            {loading ? <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : "Request Withdrawal"}
          </button>
      </div>

      {/* Success Modal */}
      {showSuccess && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-[40px] p-10 max-w-sm w-full text-center shadow-2xl animate-in zoom-in duration-300">
            <div className="w-20 h-20 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6 text-4xl font-bold">✓</div>
            <h3 className="text-2xl font-black mb-4">Request Sent</h3>
            <p className="text-slate-500 font-medium mb-8 leading-relaxed">
                Your withdrawal request for <span className="text-slate-900 font-bold">₹{amount.toLocaleString()}</span> is being processed.
            </p>
            <button 
              onClick={() => setStep('dashboard')}
              className="w-full bg-[#0a261a] text-white py-4 rounded-2xl font-bold shadow-lg"
            >
              Okay, Great!
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Withdraw;