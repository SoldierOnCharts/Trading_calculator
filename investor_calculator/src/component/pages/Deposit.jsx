import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ChevronDown,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import useAuthStore from "../../store/useAuthStore";

const plans = [
  {
    id: 1,
    name: "Starter Plan",
    label: "Starter Plan (24% Yearly)",
    min: 300000,
    max: 500000,
  },
  {
    id: 2,
    name: "Growth Plan",
    label: "Growth Plan (36% Yearly)",
    min: 500000,
    max: 5000000,
  },
  {
    id: 3,
    name: "Elite Plan",
    label: "Elite VIP Plan (60% Yearly)",
    min: 5010000,
    max: Infinity,
  },
];

const Deposit = ({ onBack }) => {
  const { makeDeposit, fetchInvestments, loading, error, clearAuthError } =
    useAuthStore();

  const [investments, setInvestments] = useState([]);
  const [fetchingBalance, setFetchingBalance] = useState(true);
  const [amount, setAmount] = useState(300000);
  const [selectedPlan, setSelectedPlan] = useState(plans[0]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [showPopup, setShowPopup] = useState({
    show: false,
    type: "success",
    msg: "",
  });

  useEffect(() => {
    const loadBalance = async () => {
      const res = await fetchInvestments();
      if (res.success) setInvestments(res.data);
      setFetchingBalance(false);
    };
    loadBalance();
  }, []);

  // Use current_principal from API for total balance
  const liveBalance = useMemo(() => {
    return investments.reduce(
      (acc, inv) => acc + Number(inv.current_principal),
      0,
    );
  }, [investments]);

  useEffect(() => {
    const autoPlan = plans.find((p) => amount >= p.min && amount <= p.max);
    if (autoPlan) setSelectedPlan(autoPlan);
  }, [amount]);

  const handleDepositSubmit = async () => {
    if (amount < selectedPlan.min) {
      setShowPopup({
        show: true,
        type: "error",
        msg: `Minimum deposit for ${selectedPlan.name} is ₹${selectedPlan.min.toLocaleString("en-IN")}.`,
      });
      return;
    }
    const result = await makeDeposit(selectedPlan.name, amount);
    if (result.success) {
      setShowPopup({
        show: true,
        type: "success",
        msg: "Deposit request submitted! Our team will contact you for payment details.",
      });
    }
  };

  const formatNumber = (num) => {
    if (!num) return "";
    return Number(num).toLocaleString("en-IN");
  };

  const parseNumber = (val) => {
    return Number(val.replace(/,/g, ""));
  };

  return (
    <div className="animate-in fade-in slide-in-from-right duration-300 max-w-lg mx-auto">
      <div className="flex items-center justify-between mb-6 px-2">
        <button
          onClick={() => {
            clearAuthError();
            onBack();
          }}
          className="p-2 -ml-2 text-emerald-700 hover:bg-emerald-50 rounded-full transition-colors"
        >
          <ArrowLeft size={24} />
        </button>
        <h2 className="text-xl font-black text-[#0a261a]">Deposit Funds</h2>
        <div className="w-10"></div>
      </div>

      <div className="bg-white rounded-[40px] p-8 shadow-xl space-y-8 border border-slate-100">
        <div className="text-center">
          <p className="text-slate-400 text-[10px] uppercase tracking-widest font-black mb-1">
            Portfolio Value
          </p>
          {fetchingBalance ? (
            <div className="h-10 w-40 bg-slate-100 animate-pulse mx-auto rounded-xl"></div>
          ) : (
            <h1 className="text-4xl font-black text-[#0a261a]">
              ₹
              {liveBalance.toLocaleString("en-IN", {
                minimumFractionDigits: 2,
              })}
            </h1>
          )}
          <div className="h-[1px] bg-slate-100 w-1/2 mx-auto mt-6" />
        </div>

        <div>
          <label className="text-xs font-bold text-slate-500 mb-3 block uppercase tracking-wide">
            Investment Amount
          </label>
          <div className="bg-slate-50 p-6 rounded-[28px] border-2 border-transparent focus-within:border-emerald-500 transition-all flex items-center gap-3">
            <span className="text-3xl font-black text-slate-400">₹</span>
            <input
              type="text"
              value={formatNumber(amount)}
              onChange={(e) => {
                const raw = parseNumber(e.target.value);
                if (!isNaN(raw)) setAmount(raw);
              }}
              onWheel={(e) => e.target.blur()}
              className="bg-transparent text-3xl font-black outline-none w-full text-[#0a261a] [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              placeholder="0"
            />
          </div>
          <div className="flex flex-wrap gap-2 mt-4">
            {[50000, 100000, 500000].map((val) => (
              <button
                key={val}
                onClick={() => setAmount((prev) => prev + val)}
                className="px-4 py-2 bg-emerald-50 border border-emerald-100 rounded-full text-emerald-700 text-[11px] font-black hover:bg-emerald-100 transition-colors"
              >
                +₹{val.toLocaleString("en-IN")}
              </button>
            ))}
          </div>
        </div>

        <div className="relative">
          <label className="text-xs font-bold text-slate-500 mb-3 block uppercase tracking-wide">
            Investment Plan
          </label>
          <button
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="w-full p-5 bg-white border border-slate-200 rounded-2xl flex justify-between items-center text-slate-800 font-bold shadow-sm"
          >
            {selectedPlan.label}
            <ChevronDown
              className={`transition-transform duration-300 ${isDropdownOpen ? "rotate-180" : ""}`}
              size={20}
            />
          </button>
          <AnimatePresence>
            {isDropdownOpen && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="absolute w-full mt-2 bg-white border border-slate-100 rounded-2xl shadow-2xl z-50 overflow-hidden"
              >
                {plans.map((plan) => (
                  <button
                    key={plan.id}
                    onClick={() => {
                      setSelectedPlan(plan);
                      setIsDropdownOpen(false);
                    }}
                    className={`w-full text-left p-5 hover:bg-slate-50 border-b last:border-0 border-slate-50 ${selectedPlan.id === plan.id ? "bg-emerald-50 text-emerald-700 font-black" : "text-slate-600 font-bold"}`}
                  >
                    {plan.label}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {error && (
          <p className="text-red-500 text-xs font-bold text-center">{error}</p>
        )}

        <button
          disabled={loading}
          onClick={handleDepositSubmit}
          className={`w-full ${loading ? "bg-slate-300" : "bg-[#0a261a] hover:bg-black"} text-white py-5 rounded-[24px] font-black text-lg transition-all flex justify-center shadow-lg`}
        >
          {loading ? (
            <div className="w-6 h-6 border-2 border-white/20 border-t-white rounded-full animate-spin" />
          ) : (
            "Submit Request"
          )}
        </button>
      </div>

      <AnimatePresence>
        {showPopup.show && (
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-md"
            onClick={() => setShowPopup({ show: false })}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-[40px] p-10 max-w-sm w-full text-center shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div
                className={`w-20 h-20 ${showPopup.type === "success" ? "bg-emerald-100 text-emerald-600" : "bg-red-100 text-red-600"} rounded-full flex items-center justify-center mx-auto mb-6`}
              >
                {showPopup.type === "success" ? (
                  <CheckCircle2 size={40} />
                ) : (
                  <AlertCircle size={40} />
                )}
              </div>
              <h3 className="text-2xl font-black mb-3 text-[#0a261a]">
                {showPopup.type === "success" ? "Confirmed" : "Error"}
              </h3>
              <p className="text-slate-500 mb-8 font-bold leading-relaxed">
                {showPopup.msg}
              </p>
              <button
                onClick={() => {
                  setShowPopup({ show: false });
                  if (showPopup.type === "success") onBack();
                }}
                className="w-full bg-[#0a261a] text-white py-4 rounded-2xl font-black text-lg"
              >
                Continue
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Deposit;
