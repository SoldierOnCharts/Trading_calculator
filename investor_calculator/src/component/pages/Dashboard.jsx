import React, { useEffect, useState } from 'react';
import useAuthStore from '../../store/useAuthStore';

const Dashboard = ({ onWithdraw, onDeposit }) => {
  const { fetchInvestments } = useAuthStore();
  const [investments, setInvestments] = useState([]);
  const [loading, setLoading] = useState(true);

  const planRates = {
    "Starter Plan": 0.24,
    "Growth Plan": 0.40,
    "Elite Plan": 0.60
  };

  useEffect(() => {
    const getInv = async () => {
      const res = await fetchInvestments();
      if (res.success) setInvestments(res.data);
      setLoading(false);
    };
    getInv();
  }, []);

  // Logical Calculations
  const calculateGrowth = () => {
    let totalPortfolio = 0;
    let totalProfitToday = 0;

    const processedList = investments.map(inv => {
      const rate = planRates[inv.plan_name] || 0.24;
      const principal = Number(inv.amount);
      
      // Calculate Days since investment
      const createdDate = new Date(inv.created_at);
      const today = new Date();
      const diffTime = Math.abs(today - createdDate);
      const diffDays = diffTime / (1000 * 60 * 60 * 24);

      // Total Profit earned till now
      const totalEarned = principal * rate * (diffDays / 365);
      const currentValue = principal + totalEarned;
      
      // Profit for 1 day
      const dailyProfit = (principal * rate) / 365;

      totalPortfolio += currentValue;
      totalProfitToday += dailyProfit;

      return {
        ...inv,
        currentValue,
        dailyProfit,
        ratePercent: (rate * 100).toFixed(0)
      };
    });

    return { processedList, totalPortfolio, totalProfitToday };
  };

  const { processedList, totalPortfolio, totalProfitToday } = calculateGrowth();

  if (loading) return <div className="flex justify-center p-20"><div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div></div>;

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom duration-500">
      {/* Balance Card */}
      <div className="bg-[#0a261a] rounded-[32px] p-8 text-white shadow-2xl relative overflow-hidden">
         <p className="text-emerald-400 font-medium">Portfolio Summary</p>
         <p className="text-sm opacity-80 mt-4">Total Portfolio Value</p>
         <h2 className="text-4xl font-black mt-2">
            ₹{totalPortfolio.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
         </h2>
         
         <div className="inline-block bg-emerald-900/50 px-3 py-1 rounded-full text-emerald-400 text-xs font-bold mt-4 border border-emerald-500/30">
           + ₹{totalProfitToday.toLocaleString('en-IN', { minimumFractionDigits: 2 })} Total Profit/Day
         </div>

         <div className="flex gap-4 mt-8">
            <button onClick={onDeposit} className="flex-1 bg-white text-[#0a261a] py-4 rounded-2xl font-black shadow-lg">Deposit</button>
            <button onClick={onWithdraw} className="flex-1 bg-white/10 backdrop-blur-md border border-white/20 text-white py-4 rounded-2xl font-black">Withdraw</button>
         </div>
      </div>

      {/* Investments List */}
      <h3 className="text-xl font-black text-slate-800 ml-2">Your Investments</h3>
      
      <div className="space-y-4">
        {processedList.length > 0 ? (
          processedList.map((inv) => (
            <div key={inv.id} className="bg-white p-6 rounded-[24px] shadow-sm border border-gray-100 flex justify-between items-center transition-all hover:shadow-md">
              <div>
                <p className="font-black text-slate-900 text-lg">{inv.plan_name}</p>
                <p className="text-sm text-gray-500 font-bold">Plan: {inv.ratePercent}% Yearly</p>
                <p className="text-[10px] text-gray-400 mt-1 uppercase font-bold tracking-wider">
                    Invested: ₹{Number(inv.amount).toLocaleString()} • {new Date(inv.created_at).toLocaleDateString()}
                </p>
              </div>
              <div className="text-right">
                <p className="font-black text-[#0a261a] text-lg">
                    ₹{inv.currentValue.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
                <p className="text-emerald-600 text-xs font-bold">+ ₹{inv.dailyProfit.toFixed(2)} today</p>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-10 bg-slate-50 rounded-[24px] border-2 border-dashed border-slate-200">
             <p className="text-slate-400 font-bold">Your deposit history will be seen here</p>
             <button onClick={onDeposit} className="text-emerald-600 font-black mt-2 text-sm">Make your first deposit →</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;