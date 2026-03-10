import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ChevronDown,
  CheckCircle2,
  Lock,
  Clock,
} from "lucide-react";
import useAuthStore from "../../store/useAuthStore";
import useAppStore from "../../store/useAppStore";

const Withdraw = ({ onBack }) => {
  const {
    fetchInvestments,
    requestWithdrawal,
    loading,
    error,
    clearAuthError,
  } = useAuthStore();
  const { setStep } = useAppStore();

  const [investments, setInvestments] = useState([]);
  const [selectedInv, setSelectedInv] = useState(null);
  const [amount, setAmount] = useState(0);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [localAlert, setLocalAlert] = useState("");

  useEffect(() => {
    const loadData = async () => {
      const res = await fetchInvestments();
      if (res.success) setInvestments(res.data);
    };
    loadData();
  }, []);

  const totalPortfolioValue = useMemo(() => {
    return investments.reduce(
      (acc, inv) => acc + Number(inv.current_principal),
      0,
    );
  }, [investments]);

  /**
   * LOCK LOGIC: 1 Year (365 Days)
   * Calculates if locked and returns the exact time remaining string
   */
  const getLockStatus = (createdAt) => {
    const createdDate = new Date(createdAt);
    const unlockDate = new Date(createdDate);
    unlockDate.setFullYear(unlockDate.getFullYear() + 1); // 1 Year Lock

    const now = new Date();
    const diffMs = unlockDate - now;

    if (diffMs <= 0) return { isLocked: false, timeLeft: "" };

    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const diffHours = Math.floor((diffMs / (1000 * 60 * 60)) % 24);
    const diffMins = Math.floor((diffMs / (1000 * 60)) % 60);

    let timeLeftString = "";
    if (diffDays > 0) {
      timeLeftString = `${diffDays} Days Left`;
    } else {
      timeLeftString = `${diffHours}h ${diffMins}m Left`;
    }

    return { isLocked: true, timeLeft: timeLeftString };
  };

  const handleSelect = (inv) => {
    const status = getLockStatus(inv.created_at);
    if (status.isLocked) {
      setLocalAlert(
        `Withdrawal Locked: This pot unlocks in ${status.timeLeft}`,
      );
      setIsDropdownOpen(false);
      return;
    }
    setSelectedInv(inv);
    setLocalAlert("");
    setIsDropdownOpen(false);
  };

  const handleWithdraw = async (e) => {
    e.preventDefault();
    if (!selectedInv || amount <= 0) return;
    const result = await requestWithdrawal(selectedInv.id, amount);
    if (result.success) setShowSuccess(true);
  };

  return (
    <div className="flex flex-col min-h-[90vh] animate-in fade-in duration-300 max-w-lg mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between px-2 mb-6">
        <button
          onClick={() => {
            clearAuthError();
            onBack();
          }}
          className="p-2 -ml-2 text-emerald-700 hover:bg-emerald-50 rounded-full transition-colors"
        >
          <ArrowLeft size={24} />
        </button>
        <h2 className="text-xl font-black text-[#0a261a]">Withdraw Funds</h2>
        <div className="w-12"></div>
      </div>

      <div className="bg-white rounded-[40px] p-8 shadow-2xl border border-slate-100 flex-1 relative">
        <div className="text-center mb-10">
          <p className="text-slate-400 text-[10px] uppercase tracking-widest font-black mb-1">
            Available Portfolio
          </p>
          <h1 className="text-4xl font-black text-[#0a261a]">
            ₹
            {totalPortfolioValue.toLocaleString("en-IN", {
              minimumFractionDigits: 2,
            })}
          </h1>
        </div>

        {/* Dropdown with Lock Mechanism */}
        <div className="mb-8">
          <label className="text-xs font-bold text-slate-500 mb-3 block uppercase tracking-wide">
            Select Investment Pot
          </label>
          <div className="relative">
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="w-full p-5 bg-slate-50 border border-slate-200 rounded-[22px] flex justify-between items-center text-slate-400"
            >
              <span
                className={
                  selectedInv
                    ? "text-slate-800 font-black text-sm"
                    : "font-bold text-sm"
                }
              >
                {selectedInv
                  ? `${selectedInv.plan_name} | ₹${Number(selectedInv.current_principal).toLocaleString()}`
                  : "Choose active investment..."}
              </span>
              <ChevronDown
                className={
                  isDropdownOpen
                    ? "rotate-180 transition-transform"
                    : "transition-transform"
                }
                size={20}
              />
            </button>

            <AnimatePresence>
              {isDropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="absolute z-50 w-full mt-2 bg-white border border-slate-100 rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.15)] max-h-72 overflow-y-auto overflow-x-hidden p-2"
                >
                  {investments.map((inv) => {
                    const status = getLockStatus(inv.created_at);
                    return (
                      <button
                        key={inv.id}
                        onClick={() => handleSelect(inv)}
                        className={`w-full text-left p-4 mb-1 rounded-2xl transition-all flex justify-between items-center ${status.isLocked ? "bg-slate-50 opacity-60" : "hover:bg-emerald-50"}`}
                      >
                        <div>
                          <p
                            className={`font-black text-sm flex items-center gap-2 ${status.isLocked ? "text-slate-400" : "text-slate-800"}`}
                          >
                            {inv.plan_name}{" "}
                            {status.isLocked && <Lock size={12} />}
                          </p>
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">
                            Invested:{" "}
                            {new Date(inv.created_at).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="text-right">
                          <p
                            className={`font-black text-sm ${status.isLocked ? "text-slate-400" : "text-slate-900"}`}
                          >
                            ₹{Number(inv.current_principal).toLocaleString()}
                          </p>
                          {status.isLocked && (
                            <p className="text-[9px] text-orange-500 font-black flex items-center gap-1 justify-end">
                              <Clock size={10} /> {status.timeLeft}
                            </p>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Countdown Alert Box */}
          <AnimatePresence>
            {localAlert && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mt-4 p-4 bg-orange-50 border border-orange-100 rounded-2xl flex items-start gap-3"
              >
                <div className="bg-orange-500 p-1.5 rounded-lg text-white">
                  <Lock size={16} />
                </div>
                <div>
                  <p className="text-xs text-orange-700 font-black uppercase tracking-tight">
                    Lock Period Active
                  </p>
                  <p className="text-[11px] text-orange-600 font-bold leading-tight mt-0.5">
                    {localAlert}
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Amount Input */}
        <div>
          <label className="text-xs font-bold text-slate-500 mb-3 block uppercase tracking-wide">
            Withdrawal Amount
          </label>
          <div className="bg-slate-50 border-2 border-transparent focus-within:border-emerald-500 rounded-[28px] p-8 flex items-center justify-center gap-3 transition-all">
            <span className="text-4xl font-black text-slate-300">₹</span>
            <input
              type="number"
              value={amount === 0 ? "" : amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              onWheel={(e) => e.target.blur()}
              className="bg-transparent text-3xl font-black outline-none w-full text-[#0a261a] [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              placeholder="0"
            />
          </div>
          {selectedInv && (
            <p className="text-[10px] text-center mt-3 text-slate-400 font-bold uppercase tracking-widest">
              Max Limit: ₹
              {Number(selectedInv.current_principal).toLocaleString()}
            </p>
          )}
        </div>

        {error && (
          <p className="text-red-500 text-xs font-bold text-center mt-6">
            {error}
          </p>
        )}
      </div>

      <div className="mt-8 px-2">
        <button
          onClick={handleWithdraw}
          disabled={loading || !selectedInv || amount <= 0}
          className={`w-full py-5 rounded-[24px] font-black text-lg transition-all shadow-xl flex items-center justify-center gap-3
              ${
                loading || !selectedInv || amount <= 0
                  ? "bg-slate-200 text-slate-400"
                  : "bg-[#0a261a] hover:bg-black text-white active:scale-95 shadow-emerald-900/10"
              }`}
        >
          {loading ? (
            <div className="w-6 h-6 border-2 border-white/20 border-t-white rounded-full animate-spin" />
          ) : (
            "Request Withdrawal"
          )}
        </button>
      </div>

      {/* Success Modal */}
      <AnimatePresence>
        {showSuccess && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white rounded-[40px] p-10 max-w-sm w-full text-center shadow-2xl"
            >
              <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 size={40} />
              </div>
              <h3 className="text-2xl font-black mb-3 text-[#0a261a]">
                Request Sent
              </h3>
              <p className="text-slate-500 font-bold mb-8 leading-relaxed">
                Your withdrawal request has been registered. Our team will
                verify and process it shortly.
              </p>
              <button
                onClick={() => setStep("dashboard")}
                className="w-full bg-[#0a261a] text-white py-4 rounded-2xl font-black text-lg shadow-lg"
              >
                Back to Dashboard
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Withdraw;
