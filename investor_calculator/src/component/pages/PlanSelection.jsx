import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Hotel, 
  Building2, 
  Coins, 
  TrendingUp, 
  Cpu, 
  Lightbulb, 
  ChevronDown, 
  ChevronUp, 
  Globe 
} from "lucide-react";
import useAppStore from '../../store/useAppStore';
import InvestmentSection from '../layout/InvestmentSection';

const plans = [
  { id: 1, label: "Starter Plan", bracket: "Below 5 Lakh", return: "24%", min: 300000, rate: 0.24 },
  { id: 2, label: "Growth Plan", bracket: "5 to 50 Lakh", return: "36%", min: 500000, rate: 0.40 },
  { id: 3, label: "Elite Plan", bracket: "Above 50 Lakh", return: "60%", min: 5000000, rate: 0.60 },
];

const investmentAreas = [
  {
    title: "Hospitality & Hotel Investments",
    icon: <Hotel size={20} />,
    desc: "We participate in hospitality and hotel projects that benefit from the continuously growing tourism and travel industry."
  },
  {
    title: "Real Estate Investment Trusts (REITs)",
    icon: <Building2 size={20} />,
    desc: "Our portfolio includes income-generating commercial real estate through REITs, allowing investors to earn regular income backed by real assets."
  },
  {
    title: "Sovereign Gold Bonds",
    icon: <Coins size={20} />,
    desc: "We invest in government-backed bonds that offer both gold price appreciation and fixed interest income."
  },
  {
    title: "Gold Exchange Traded Funds (Gold ETFs)",
    icon: <TrendingUp size={20} />,
    desc: "Gold ETFs provide transparent and liquid exposure to the gold market while maintaining security and efficiency."
  },
  {
    title: "Artificial Intelligence Projects",
    icon: <Cpu size={20} />,
    desc: "We support and invest in AI-driven projects that are shaping the future of automation, finance, and digital infrastructure."
  },
  {
    title: "Startup & Innovation Investments",
    icon: <Lightbulb size={20} />,
    desc: "Our group backs promising startups and emerging businesses with strong growth potential, enabling long-term value creation."
  }
];

const PlanSelection = () => {
  const { setInvestment, setStep } = useAppStore();
  const [displayAmount, setDisplayAmount] = useState("3,00,000");
  const [activePlan, setActivePlan] = useState(plans[0]);
  const [alert, setAlert] = useState(null);
  const [expandedArea, setExpandedArea] = useState(null);

  const rawAmount = Number(displayAmount.replace(/,/g, '')) || 0;
  const dailyProfit = ((rawAmount * activePlan.rate) / 365).toFixed(2);
  const yearlyProfit = (rawAmount * activePlan.rate).toFixed(2);

  const handleInputChange = (e) => {
    const value = e.target.value.replace(/,/g, '');
    if (value === "") { setDisplayAmount(""); return; }
    if (!isNaN(value)) {
      const formatted = Number(value).toLocaleString('en-IN');
      setDisplayAmount(formatted);
    }
  };

  const handleContinue = () => {
    if (rawAmount < activePlan.min) {
      setAlert(`For ${activePlan.return} return, the minimum amount should be ₹${activePlan.min.toLocaleString('en-IN')}`);
      return;
    }
    setInvestment(activePlan.label, rawAmount);
    setStep('form');
  };

  return (
    <div className="min-h-screen bg-slate-50/50 flex items-center justify-center p-4 md:p-10">
      <div className="max-w-7xl w-full grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
        
      <InvestmentSection/>

        {/* RIGHT SECTION: PLAN SELECTION CARD */}
        <div className="bg-white p-8 lg:p-10 rounded-[32px] shadow-xl shadow-slate-200/50 border border-slate-100 animate-in fade-in slide-in-from-right-8 duration-700">
          <div className="text-center mb-8">
            <h3 className="text-2xl font-black text-slate-900">Choose Your Plan</h3>
          </div>

          <div className="space-y-3">
            {plans.map((plan) => (
              <button
                key={plan.id}
                onClick={() => setActivePlan(plan)}
                className={`w-full p-5 rounded-2xl border-2 transition-all text-left flex justify-between items-center ${
                  activePlan.id === plan.id 
                    ? "border-emerald-500 bg-emerald-50 shadow-sm" 
                    : "border-gray-100 bg-slate-50 hover:bg-white"
                }`}
              >
                <div>
                  <p className="font-bold text-slate-800">Invest {plan.bracket}</p>
                  <p className="text-slate-500 text-sm font-medium">{plan.label}</p>
                </div>
                <p className="text-emerald-600 font-black text-xl">{plan.return}</p>
              </button>
            ))}
          </div>

          <div className="mt-8 space-y-4">
            <div>
              <label className="text-sm font-bold text-slate-700 block mb-2">Enter Amount in ₹ INR</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-bold text-slate-400">₹</span>
                <input 
                    type="text" 
                    value={displayAmount}
                    onChange={handleInputChange}
                    placeholder="0"
                    className="w-full p-4 pl-10 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 outline-none transition-all text-lg font-bold"
                />
              </div>
            </div>
            
            {/* PROFIT DISPLAY BOX */}
            <div className="bg-emerald-800 p-6 rounded-2xl text-white shadow-lg space-y-4">
                <div className="flex justify-between items-end border-b border-white/10 pb-3">
                    <div>
                        <p className="text-[10px] font-bold opacity-60 tracking-widest uppercase">Daily Profit</p>
                        <p className="text-2xl font-black text-emerald-400">₹{Number(dailyProfit).toLocaleString('en-IN')}</p>
                    </div>
                    <div className="text-right">
                        <p className="text-[10px] font-bold opacity-60 tracking-widest uppercase">Fixed Rate</p>
                        <p className="text-sm font-bold">{activePlan.return}</p>
                    </div>
                </div>

                <div className="flex justify-between items-center">
                    <p className="text-sm font-bold opacity-80">Yearly Returns:</p>
                    <p className="text-xl font-black">₹{Number(yearlyProfit).toLocaleString('en-IN')}</p>
                </div>
            </div>
          </div>

          <button onClick={handleContinue} className="w-full mt-6 bg-emerald-600 hover:bg-emerald-700 text-white py-5 rounded-2xl font-black text-lg transition-all transform active:scale-[0.98]">
            Continue to Onboarding
          </button>
        </div>

        {/* ERROR POPUP */}
        {alert && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/60 backdrop-blur-md">
                <div className="bg-white rounded-[32px] p-8 max-w-sm w-full text-center shadow-2xl animate-in zoom-in-95 duration-200">
                    <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12"></path></svg>
                    </div>
                    <h3 className="text-xl font-black mb-2 text-slate-900">Minimum Amount</h3>
                    <p className="text-slate-500 mb-8 font-medium leading-relaxed">{alert}</p>
                    <button onClick={() => setAlert(null)} className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold hover:bg-black transition-colors">Understood</button>
                </div>
            </div>
        )}
      </div>
    </div>
  );
};

export default PlanSelection;