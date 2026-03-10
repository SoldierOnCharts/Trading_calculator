import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShieldAlert,
  Users,
  ArrowLeft,
  CheckCircle,
  X,
  Lock,
  ArrowRight,
  ListChecks,
  UserPlus,
  Wallet,
  ArrowUpRight,
  ArrowDownLeft,
  Loader2,
} from "lucide-react";
import useAuthStore from "../store/useAuthStore";

// --- Skeleton Component for better UX ---
const SkeletonItem = () => (
  <div className="p-5 flex items-center gap-4 animate-pulse">
    <div className="w-6 h-6 bg-slate-100 rounded-lg" />
    <div className="flex-1 space-y-3">
      <div className="flex justify-between">
        <div className="h-4 bg-slate-100 rounded-full w-1/3" />
        <div className="h-3 bg-slate-50 rounded-full w-12" />
      </div>
      <div className="h-3 bg-slate-50 rounded-full w-1/2" />
    </div>
  </div>
);

const AdminPanel = () => {
  const {
    adminToken,
    adminLogin,
    fetchAdminRequests,
    resolveRequest,
    fetchPotentialUsers,
    createActualUser,
  } = useAuthStore();

  const [view, setView] = useState("login");
  const [subView, setSubView] = useState("deposit");
  const [credentials, setCredentials] = useState({ user: "", pass: "" });
  const [requests, setRequests] = useState([]);
  const [potentials, setPotentials] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modal, setModal] = useState({ show: false, user: null, pass: "Monki@123" });

  useEffect(() => {
    if (adminToken && view === "login") {
      setView("dashboard");
    }
  }, [adminToken, view]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    const res = await adminLogin(credentials.user, credentials.pass);
    if (res.success) setView("dashboard");
    setLoading(false);
  };

  const loadRequests = async () => {
    setView("requests"); // Switch view immediately for "fast" feel
    setLoading(true);
    const res = await fetchAdminRequests();
    if (res.success) setRequests(res.data);
    setLoading(false);
  };

  const loadPotentials = async () => {
    setView("potential"); // Switch view immediately
    setLoading(true);
    const res = await fetchPotentialUsers();
    if (res.success) setPotentials(res.data);
    setLoading(false);
  };

  const handleBatchResolve = async () => {
    if (selectedIds.length === 0) return;
    setLoading(true);
    for (const id of selectedIds) {
      await resolveRequest(id);
    }
    const res = await fetchAdminRequests();
    if (res.success) setRequests(res.data);
    setSelectedIds([]);
    setLoading(false);
  };

  const filteredRequests = requests.filter((req) => req.type === subView);

  // --- LOGIN VIEW ---
  if (view === "login")
    return (
      <div className="min-h-[90vh] flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          className="bg-white p-6 md:p-10 rounded-[32px] md:rounded-[40px] shadow-2xl w-full max-w-md border border-slate-100"
        >
          <div className="w-16 h-16 bg-slate-900 rounded-2xl md:rounded-3xl flex items-center justify-center text-white mx-auto mb-6">
            <ShieldAlert size={32} />
          </div>
          <h2 className="text-xl md:text-2xl font-black text-center text-slate-900 mb-8">Admin Gateway</h2>
          <form onSubmit={handleLogin} className="space-y-4">
            <input 
              type="text" 
              placeholder="Username" 
              className="w-full p-4 md:p-5 bg-slate-50 rounded-2xl outline-none border-2 border-transparent focus:border-slate-900 font-bold transition-all" 
              onChange={(e) => setCredentials({ ...credentials, user: e.target.value })} 
            />
            <input 
              type="password" 
              placeholder="Password" 
              className="w-full p-4 md:p-5 bg-slate-50 rounded-2xl outline-none border-2 border-transparent focus:border-slate-900 font-bold transition-all" 
              onChange={(e) => setCredentials({ ...credentials, pass: e.target.value })} 
            />
            <button 
              disabled={loading}
              className="w-full bg-slate-900 text-white py-4 md:py-5 rounded-2xl font-black text-lg active:scale-95 transition-all flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 className="animate-spin" /> : "Authenticate"}
            </button>
          </form>
        </motion.div>
      </div>
    );

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 md:py-10 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-4 md:mb-8">
        <div className="flex items-center gap-3 md:gap-4">
          {view !== "dashboard" && (
            <button 
              onClick={() => { setView("dashboard"); setSelectedIds([]); }} 
              className="p-2.5 md:p-3 bg-white rounded-xl md:rounded-2xl shadow-sm text-slate-900 active:scale-90 transition-transform border border-slate-100"
            >
              <ArrowLeft size={20} />
            </button>
          )}
          <div>
            <h2 className="text-xl md:text-2xl font-black text-slate-900 leading-tight">
              {view === "dashboard" ? "Admin Portal" : view === "requests" ? "Transaction Audit" : "User Queue"}
            </h2>
            {view === "requests" && (
              <p className="text-[10px] md:text-xs font-bold text-slate-400 uppercase tracking-widest">
                Managing {subView}s
              </p>
            )}
          </div>
        </div>
      </div>

      {/* DASHBOARD VIEW */}
      {view === "dashboard" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button 
            onClick={loadRequests} 
            className="bg-emerald-600 p-6 md:p-8 rounded-[28px] md:rounded-[32px] text-white flex justify-between items-center group active:scale-95 transition-all shadow-lg shadow-emerald-900/20"
          >
            <div className="text-left">
              <ListChecks size={32} className="mb-4 opacity-50" />
              <h3 className="text-lg md:text-xl font-black">Pending Requests</h3>
              <p className="text-[10px] md:text-xs opacity-70 font-bold">Approve Deposits & Withdrawals</p>
            </div>
            <ArrowRight className="group-hover:translate-x-2 transition-transform" />
          </button>
          
          <button 
            onClick={loadPotentials} 
            className="bg-slate-900 p-6 md:p-8 rounded-[28px] md:rounded-[32px] text-white flex justify-between items-center group active:scale-95 transition-all shadow-lg shadow-slate-900/20"
          >
            <div className="text-left">
              <Users size={32} className="mb-4 opacity-50" />
              <h3 className="text-lg md:text-xl font-black">Onboarding Queue</h3>
              <p className="text-[10px] md:text-xs opacity-70 font-bold">Review potential investors</p>
            </div>
            <ArrowRight className="group-hover:translate-x-2 transition-transform" />
          </button>
        </div>
      )}

      {/* REQUESTS VIEW */}
      {view === "requests" && (
        <div className="space-y-4">
          <div className="flex bg-slate-100 p-1 rounded-2xl w-full sm:max-w-xs">
            <button 
              onClick={() => { setSubView("deposit"); setSelectedIds([]); }}
              className={`flex-1 py-2.5 md:py-3 rounded-xl text-[10px] md:text-xs font-black uppercase transition-all flex items-center justify-center gap-2 ${subView === "deposit" ? "bg-white text-emerald-600 shadow-sm" : "text-slate-500"}`}
            >
              <ArrowDownLeft size={14} /> Deposits
            </button>
            <button 
              onClick={() => { setSubView("withdrawal"); setSelectedIds([]); }}
              className={`flex-1 py-2.5 md:py-3 rounded-xl text-[10px] md:text-xs font-black uppercase transition-all flex items-center justify-center gap-2 ${subView === "withdrawal" ? "bg-white text-rose-600 shadow-sm" : "text-slate-500"}`}
            >
              <ArrowUpRight size={14} /> Withdrawals
            </button>
          </div>

          <div className="bg-white rounded-[28px] md:rounded-[32px] overflow-hidden border border-slate-100 shadow-xl min-h-[50vh] flex flex-col">
            <div className="p-5 md:p-6 border-b border-slate-50 bg-slate-50/30">
              <h4 className="text-xs font-black text-slate-800 uppercase tracking-widest">
                {loading ? "Refreshing..." : `Pending ${subView}s (${filteredRequests.length})`}
              </h4>
            </div>

            <div className="flex-1 divide-y divide-slate-50 overflow-y-auto">
              {loading ? (
                // Show 5 Skeletons while loading
                [...Array(5)].map((_, i) => <SkeletonItem key={i} />)
              ) : filteredRequests.length === 0 ? (
                <div className="p-20 text-center text-slate-300 font-bold italic">No pending {subView} requests</div>
              ) : (
                filteredRequests.map((item) => (
                  <label key={item.id} className="p-4 md:p-5 flex items-center gap-4 hover:bg-slate-50 transition-colors cursor-pointer group">
                    <input
                      type="checkbox"
                      className="w-5 h-5 md:w-6 md:h-6 accent-emerald-500 rounded-lg border-2 border-slate-200"
                      checked={selectedIds.includes(item.id)}
                      onChange={(e) => {
                        if (e.target.checked) setSelectedIds([...selectedIds, item.id]);
                        else setSelectedIds(selectedIds.filter((id) => id !== item.id));
                      }}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-center gap-2">
                        <p className="font-black text-slate-800 text-sm md:text-base truncate">{item.plan_name || "Standard Plan"}</p>
                        <span className="shrink-0 text-[9px] bg-slate-100 px-2 py-1 rounded-md font-black text-slate-500">#{item.id}</span>
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <p className="text-base md:text-lg font-black text-emerald-600">₹{item.amount.toLocaleString()}</p>
                        <span className="w-1 h-1 bg-slate-200 rounded-full"></span>
                        <p className="text-[10px] text-slate-400 font-bold uppercase truncate">User: {item.user_id}</p>
                      </div>
                    </div>
                  </label>
                ))
              )}
            </div>

            <AnimatePresence>
              {selectedIds.length > 0 && (
                <motion.div 
                  initial={{ y: 100 }} animate={{ y: 0 }} exit={{ y: 100 }}
                  className="p-4 bg-white border-t border-slate-100 sticky bottom-0"
                >
                  <button
                    onClick={handleBatchResolve}
                    disabled={loading}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-4 rounded-2xl font-black shadow-lg flex items-center justify-center gap-3 transition-all active:scale-95 disabled:opacity-50"
                  >
                    {loading ? <Loader2 className="animate-spin" /> : <><CheckCircle size={20} /> Approve Selected ({selectedIds.length})</>}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* POTENTIAL USERS VIEW */}
      {view === "potential" && (
        <div className="bg-white rounded-[28px] md:rounded-[32px] border border-slate-100 shadow-xl min-h-[50vh] overflow-hidden">
          <div className="p-5 border-b border-slate-50 bg-slate-50/30">
            <span className="text-xs font-black uppercase tracking-widest text-slate-400">Onboarding Queue</span>
          </div>
          <div className="divide-y divide-slate-50">
            {loading ? (
                [...Array(5)].map((_, i) => <SkeletonItem key={i} />)
            ) : potentials.map((item) => (
              <div key={item.id} className="p-4 md:p-5 flex items-center gap-4 hover:bg-slate-50 transition-colors">
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start gap-2">
                    <p className="font-black text-slate-800 text-sm md:text-base capitalize truncate">{item.full_name}</p>
                    <span className="shrink-0 text-[9px] bg-slate-100 px-1.5 py-0.5 rounded font-black text-slate-500">ID {item.id}</span>
                  </div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase mt-1 truncate">{item.email} • {item.plan_selected}</p>
                </div>
                <button 
                  onClick={() => setModal({ show: true, user: item, pass: "Monki@123" })} 
                  className="p-3 bg-slate-900 text-white rounded-xl active:scale-90 transition-transform flex-shrink-0"
                >
                  <UserPlus size={18} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODAL */}
      <AnimatePresence>
        {modal.show && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white rounded-[32px] md:rounded-[40px] p-6 md:p-8 max-w-sm w-full shadow-2xl relative">
              <button onClick={() => setModal({ ...modal, show: false })} className="absolute right-6 top-6 text-slate-400 hover:text-slate-900"><X size={24}/></button>
              <h3 className="text-xl font-black mb-6">Member Setup</h3>
              <div className="space-y-4">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <p className="text-[10px] font-black text-slate-400 uppercase">Target User</p>
                  <p className="font-bold text-slate-800 truncate">{modal.user?.full_name}</p>
                </div>
                <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase block mb-1 ml-1">Assign Ledger Password</label>
                    <input 
                      value={modal.pass} 
                      onChange={(e) => setModal({ ...modal, pass: e.target.value })} 
                      className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl font-black text-slate-900 outline-none focus:border-slate-900 transition-all" 
                    />
                </div>
                <button
                  onClick={async () => {
                    setLoading(true);
                    const ok = await createActualUser(modal.user.id, modal.pass);
                    if (ok) { setModal({ ...modal, show: false }); loadPotentials(); }
                    setLoading(false);
                  }}
                  className="w-full bg-slate-900 text-white py-4 md:py-5 rounded-2xl font-black shadow-xl active:scale-95 transition-all flex items-center justify-center gap-2"
                >
                  {loading ? <Loader2 className="animate-spin" /> : "Complete Registration"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminPanel;