import { useState } from 'react';
import useAppStore from '../../store/useAppStore';

const plans = [
  { id: 1, label: "Starter Plan", bracket: "Below 5 Lakh", return: "24%", min: 0, rate: 0.24 },
  { id: 2, label: "Growth Plan", bracket: "5 to 10 Lakh", return: "40%", min: 500000, rate: 0.40 },
  { id: 3, label: "Elite Plan", bracket: "Above 10 Lakh", return: "60%", min: 1000000, rate: 0.60 },
];

const PlanSelection = () => {
  const { setInvestment, setStep } = useAppStore();
  const [localAmount, setLocalAmount] = useState(1000);
  const [activePlan, setActivePlan] = useState(plans[0]);
  const [alert, setAlert] = useState(null);

  const dailyProfit = ((localAmount * activePlan.rate) / 365).toFixed(2);

  const handleContinue = () => {
    // Check if amount is less than required for selected plan
    if (localAmount < activePlan.min) {
      setAlert(`For ${activePlan.return} return, the minimum amount should be ₹${activePlan.min.toLocaleString('en-IN')}`);
      return;
    }
    
    setInvestment(activePlan.label, localAmount);
    setStep('form');
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Design remains exactly as yours */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-black text-slate-900">Choose Your Plan</h1>
      </div>

      <div className="space-y-3">
        {plans.map((plan) => (
          <button
            key={plan.id}
            onClick={() => setActivePlan(plan)}
            className={`w-full p-5 rounded-2xl border-2 transition-all text-center ${
              activePlan.id === plan.id ? "border-emerald-500 bg-emerald-50 shadow-md" : "border-gray-100 bg-slate-50 opacity-70"
            }`}
          >
            <p className="font-bold text-slate-800">Invest {plan.bracket}</p>
            <p className="text-emerald-600 font-black text-lg">Get {plan.return} Return Yearly</p>
          </button>
        ))}
      </div>

      <div className="mt-8">
        <label className="text-sm font-bold text-slate-700 block mb-2">Enter Amount in ₹ INR</label>
        <input 
            type="number" 
            value={localAmount}
            onChange={(e) => setLocalAmount(Number(e.target.value))}
            className="w-full p-4 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 outline-none transition-all text-lg font-bold"
        />
        
        <div className="bg-emerald-50/50 p-4 rounded-xl mt-4 border border-emerald-100/50">
            <p className="text-emerald-700 font-bold flex justify-between">
                <span>Daily Profit:</span>
                <span className="text-xl font-black">₹{Number(dailyProfit).toLocaleString('en-IN')}</span>
            </p>
        </div>
      </div>

      <button onClick={handleContinue} className="w-full bg-[#0a261a] text-white py-5 rounded-2xl font-black text-lg">
        Continue
      </button>

      {/* ERROR POPUP */}
      {alert && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-[32px] p-8 max-w-sm w-full text-center shadow-2xl">
                <h3 className="text-xl font-black mb-4">Amount Too Low</h3>
                <p className="text-gray-600 mb-8 font-medium">{alert}</p>
                <button onClick={() => setAlert(null)} className="w-full bg-[#0a261a] text-white py-4 rounded-2xl font-bold">OK</button>
            </div>
        </div>
      )}
    </div>
  );
};

export default PlanSelection;