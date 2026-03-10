import React, { useEffect, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUpRight,
  ArrowDownLeft,
  Wallet,
  ShieldCheck,
  User,
  History as HistoryIcon,
  ChevronLeft,
  ChevronRight,
  Loader2 // Import for small loaders
} from "lucide-react";
import useAuthStore from "../../store/useAuthStore";

const Dashboard = ({ onWithdraw, onDeposit }) => {
  const {
    fetchInvestments,
    fetchRequestHistory,
    fetchUserProfile,
    user,
    pagination,
    userRequests,
    userHistory
  } = useAuthStore();

  const [investments, setInvestments] = useState([]);
  const [isInitialLoading, setIsInitialLoading] = useState(true); // Only for first paint
  const [isHistoryLoading, setIsHistoryLoading] = useState(false);
  const [isInvExpanded, setIsInvExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState("pending");
  const [pendingSubTab, setPendingSubTab] = useState("deposit");
  const [currentPage, setCurrentPage] = useState(1);

  // 1. Initial Data Load (Essential Only)
  useEffect(() => {
    const loadCoreData = async () => {
      // In dono ko pehle load karte hain taaki main UI dikh jaye
      await Promise.all([
        fetchUserProfile(),
        fetchInvestments().then(res => {
          if (res.success) setInvestments(res.data);
        })
      ]);
      setIsInitialLoading(false); // Header aur Assets dikhane ke liye ready

      // History ko background mein load hone dete hain
      setIsHistoryLoading(true);
      await fetchRequestHistory(1);
      setIsHistoryLoading(false);
    };
    
    loadCoreData();
  }, []);

  // 2. Pagination handler (Only blocks history section)
  const handlePageChange = async (newPage) => {
    setIsHistoryLoading(true);
    setCurrentPage(newPage);
    await fetchRequestHistory(newPage);
    setIsHistoryLoading(false);
    
    const element = document.getElementById("activity-ledger");
    element?.scrollIntoView({ behavior: "smooth" });
  };

  const stats = useMemo(() => {
    let portfolioValue = 0;
    let totalProfitEarned = 0;
    let totalTodayProfit = 0;

    investments.forEach((inv) => {
      portfolioValue += Number(inv.total_available_balance || 0);
      totalProfitEarned += Number(inv.real_time_profit || 0) + Number(inv.accumulated_profit || 0);
      totalTodayProfit += Number(inv.todays_profit || 0);
    });

    return { portfolioValue, totalProfitEarned, totalTodayProfit };
  }, [investments]);

  // Small Badge Component
  const StatusBadge = ({ status }) => {
    const styles = {
      pending: "bg-amber-50 text-amber-600 border-amber-100",
      approved: "bg-emerald-50 text-emerald-600 border-emerald-100",
      rejected: "bg-rose-50 text-rose-600 border-rose-100",
    };
    return (
      <span className={`px-2 py-0.5 rounded-md text-[9px] font-black uppercase border ${styles[status?.toLowerCase()] || styles.pending}`}>
        {status}
      </span>
    );
  };

  // Full screen loader sirf pehli baar (jab tak basic profile na mile)
  if (isInitialLoading)
    return (
      <div className="flex flex-col justify-center items-center h-screen bg-[#f8fafc]">
        <div className="w-10 h-10 border-[3px] border-emerald-500 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Securing Connection...</p>
      </div>
    );

  return (
    <div className="space-y-5 pb-28 max-w-lg mx-auto px-4 sm:px-6 pt-6 bg-[#f8fafc] min-h-screen font-sans">
      
      {/* 1. HEADER (Ab ye jaldi dikhega) */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-[#061a12] via-[#0a261a] to-[#0d3323] rounded-[32px] p-6 text-white shadow-2xl relative overflow-hidden"
      >
        <div className="absolute -top-10 -right-10 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl"></div>
        <div className="relative z-10">
          <div className="flex justify-between items-center mb-8">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center border border-white/10">
                <User size={14} className="text-emerald-400" />
              </div>
              <h3 className="text-sm font-black text-white capitalize">{user?.full_name || "Investor"}</h3>
            </div>
            <div className="flex items-center gap-1.5 bg-emerald-500/10 px-2 py-1 rounded-full border border-emerald-500/20">
              <ShieldCheck size={12} className="text-emerald-400" />
              <span className="text-[8px] font-black uppercase tracking-wider text-emerald-100">Secured</span>
            </div>
          </div>
          <div className="mb-8">
            <p className="text-[10px] font-medium text-emerald-100/60 mb-1">Total Net Worth</p>
            <h2 className="text-3xl font-black tracking-tight">
              <span className="text-lg font-bold opacity-40 mr-1.5">₹</span>
              {stats.portfolioValue.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-3 p-4 bg-white/5 rounded-2xl border border-white/10 backdrop-blur-sm">
            <div className="flex flex-col">
              <p className="text-[8px] font-black uppercase tracking-widest opacity-60 mb-1">Today's Profit</p>
              <p className="text-sm font-black text-emerald-400">+₹{stats.totalTodayProfit.toLocaleString("en-IN")}</p>
            </div>
            <div className="border-l border-white/10 pl-3 flex flex-col">
              <p className="text-[8px] font-black uppercase tracking-widest opacity-60 mb-1">Total Earned</p>
              <p className="text-sm font-black text-white">₹{stats.totalProfitEarned.toLocaleString("en-IN")}</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* QUICK ACTIONS */}
      <div className="flex gap-3 px-1">
        <button onClick={onDeposit} className="flex-1 bg-white text-[#0a261a] h-14 rounded-2xl font-black shadow-lg flex items-center justify-center gap-2 border border-slate-100 text-sm active:scale-95 transition-transform">
          <div className="w-7 h-7 bg-emerald-500 rounded-full flex items-center justify-center text-white"><ArrowUpRight size={14} strokeWidth={3} /></div>
          Deposit
        </button>
        <button onClick={onWithdraw} className="flex-1 bg-white text-[#0a261a] h-14 rounded-2xl font-black shadow-lg flex items-center justify-center gap-2 border border-slate-100 text-sm active:scale-95 transition-transform">
          <div className="w-7 h-7 bg-slate-100 rounded-full flex items-center justify-center text-slate-500"><ArrowDownLeft size={14} strokeWidth={3} /></div>
          Withdraw
        </button>
      </div>

    {/* 2. INVESTMENT ASSETS */}
<section>
  <div className="flex justify-between items-end mb-5 px-1">
    <h3 className="text-xl font-black text-[#0f172a]">Investment Assets</h3>
    {investments.length > 2 && (
      <button onClick={() => setIsInvExpanded(!isInvExpanded)} className="text-[11px] font-black text-emerald-600 uppercase">
        {isInvExpanded ? "Collapse" : "Manage All"}
      </button>
    )}
  </div>
  <div className="space-y-4">
    {(isInvExpanded ? investments : investments.slice(0, 2)).map((inv) => (
      <div key={inv.id} className="bg-white rounded-[32px] p-5 border border-slate-100 shadow-sm">
        <div className="flex justify-between items-start mb-4">
          <div className="flex gap-4">
            <div className="w-10 h-10 rounded-2xl bg-slate-50 flex items-center justify-center border border-slate-100 text-slate-700">
              <Wallet size={20} />
            </div>
            <div>
              <h4 className="font-black text-[#1e293b] text-sm">{inv.plan_name}</h4>
              <span className="text-[9px] text-emerald-600 font-black uppercase tracking-widest">Active Pot</span>
            </div>
          </div>
        </div>

        {/* Principal Details Row */}
        <div className="grid grid-cols-2 gap-4 py-3 border-y border-slate-50 mb-4">
          <div>
            <p className="text-[8px] font-bold text-slate-400 uppercase mb-1">Initial Amount</p>
            <p className="text-xs font-black text-slate-600">₹{Number(inv.initial_principal).toLocaleString("en-IN")}</p>
          </div>
          <div className="border-l border-slate-50 pl-4">
            <p className="text-[8px] font-bold text-slate-400 uppercase mb-1">Current Amount</p>
            <p className="text-xs font-black text-slate-600">₹{Number(inv.current_principal).toLocaleString("en-IN")}</p>
          </div>
        </div>

        {/* Main Balance Row */}
        <div className="flex justify-between items-end">
          <div>
            <p className="text-[9px] font-bold text-emerald-600 uppercase mb-1">Total Available Balance</p>
            <p className="text-xl font-black text-[#0a261a]">
              ₹{Number(inv.total_available_balance).toLocaleString("en-IN")}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[8px] font-bold text-slate-400 uppercase mb-1">Today's Profit</p>
            <p className="font-black text-emerald-500 text-sm">
              +₹{Number(inv.todays_profit).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
          </div>
        </div>
      </div>
    ))}
  </div>
</section>

      {/* 3. ACTIVITY LEDGER (With Internal Loading) */}
      <section id="activity-ledger">
        <div className="flex items-center justify-between mb-4 px-1">
          <div className="flex items-center gap-2">
             <HistoryIcon size={18} className="text-slate-400" />
             <h3 className="text-lg font-black text-slate-800 tracking-tight">Activity Ledger</h3>
             {isHistoryLoading && <Loader2 size={14} className="animate-spin text-emerald-500" />}
          </div>
        </div>

        <div className="bg-white rounded-[40px] border border-slate-100 shadow-sm overflow-hidden relative">
          
          {/* Internal Overlay Loader for History */}
          {isHistoryLoading && (
            <div className="absolute inset-0 bg-white/50 backdrop-blur-[1px] z-10 flex items-center justify-center pt-20">
                <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          )}

          <div className="flex bg-slate-50/80 p-1.5 m-2 rounded-[24px]">
            <button onClick={() => setActiveTab("pending")} className={`flex-1 py-3 rounded-[20px] text-[10px] font-black uppercase transition-all ${activeTab === "pending" ? "bg-white text-emerald-600 shadow-sm" : "text-slate-400"}`}>Processing</button>
            <button onClick={() => setActiveTab("history")} className={`flex-1 py-3 rounded-[20px] text-[10px] font-black uppercase transition-all ${activeTab === "history" ? "bg-white text-slate-900 shadow-sm" : "text-slate-400"}`}>Past Activity</button>
          </div>

          {activeTab === "pending" && (
             <div className="flex gap-2 px-5 py-2">
                <button onClick={()=>setPendingSubTab('deposit')} className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border transition-all ${pendingSubTab === 'deposit' ? 'bg-emerald-500 text-white border-emerald-500' : 'text-slate-400 border-slate-100'}`}>Deposits</button>
                <button onClick={()=>setPendingSubTab('withdraw')} className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border transition-all ${pendingSubTab === 'withdraw' ? 'bg-orange-500 text-white border-orange-500' : 'text-slate-400 border-slate-100'}`}>Withdrawals</button>
             </div>
          )}

          <div className="min-h-[300px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab + (activeTab === 'pending' ? pendingSubTab : '')}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="divide-y divide-slate-50"
              >
                {(activeTab === "pending" 
                    ? userRequests?.filter(r => r.type === (pendingSubTab === 'withdraw' ? 'withdrawal' : 'deposit'))
                    : userHistory
                )?.map((req) => (
                  <div key={req.id} className="flex justify-between items-center p-5">
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${req.type === 'deposit' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                         {req.type === 'deposit' ? <ArrowDownLeft size={18}/> : <ArrowUpRight size={18}/>}
                      </div>
                      <div>
                        <p className="font-black text-[#1e293b] text-xs leading-none mb-1.5 truncate max-w-[140px]">
                          {req.plan_name || (req.type === 'deposit' ? 'Capital Injection' : 'Funds Out')}
                        </p>
                        <p className="text-[9px] text-slate-400 font-bold uppercase tracking-tighter">ID: #{req.id}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`font-black text-sm mb-1 ${req.type === 'deposit' ? 'text-emerald-600' : 'text-slate-900'}`}>
                        {req.type === 'deposit' ? '+' : '-'}₹{Number(req.amount).toLocaleString()}
                      </p>
                      <StatusBadge status={req.status} />
                    </div>
                  </div>
                ))}

                {/* Empty State */}
                {((activeTab === 'pending' && !userRequests?.length) || (activeTab === 'history' && !userHistory?.length)) && !isHistoryLoading && (
                    <div className="p-20 text-center text-slate-300 font-black uppercase text-[10px] tracking-widest italic">Ledger is clean</div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Pagination */}
          {activeTab === "history" && pagination && pagination.total_pages > 1 && (
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Page {pagination.current_page} / {pagination.total_pages}</span>
              <div className="flex gap-2">
                <button
                  disabled={pagination.current_page === 1 || isHistoryLoading}
                  onClick={() => handlePageChange(pagination.current_page - 1)}
                  className="p-2 bg-white rounded-xl border border-slate-200 disabled:opacity-30 shadow-sm"
                ><ChevronLeft size={16} /></button>
                <button
                  disabled={pagination.current_page === pagination.total_pages || isHistoryLoading}
                  onClick={() => handlePageChange(pagination.current_page + 1)}
                  className="p-2 bg-white rounded-xl border border-slate-200 disabled:opacity-30 shadow-sm"
                ><ChevronRight size={16} /></button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Dashboard;