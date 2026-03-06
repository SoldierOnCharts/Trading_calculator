import React, { useState } from "react";
import useAuthStore from "../../store/useAuthStore";
import useAppStore from "../../store/useAppStore";

const Navbar = ({ showBack, onBack }) => {
  const { token, logout } = useAuthStore();
  const { setStep } = useAppStore();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setStep("login");
    setIsOpen(false);
  };

  return (
    <nav className="fixed top-0 left-0 right-0 h-20 bg-white/80 backdrop-blur-md z-50 px-6 flex items-center justify-between border-b border-gray-100">
      <div className="flex items-center gap-4">
      
        <div className="font-black text-2xl tracking-tighter text-[#0a261a]">
          <img src="./splashlogo.svg" alt="" />{" "}
        </div>
      </div>

      <div className="relative">
        {!token ? (
          <button
            onClick={() => setStep("login")}
            className="bg-[#0a261a] text-white px-6 py-2 rounded-full font-bold text-sm"
          >
            Login
          </button>
        ) : (
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="w-10 h-10 flex flex-col justify-center items-center gap-1.5 bg-slate-100 rounded-xl"
          >
            <div
              className={`h-0.5 w-5 bg-slate-800 transition-all ${isOpen ? "rotate-45 translate-y-2" : ""}`}
            />
            <div
              className={`h-0.5 w-5 bg-slate-800 ${isOpen ? "opacity-0" : ""}`}
            />
            <div
              className={`h-0.5 w-5 bg-slate-800 transition-all ${isOpen ? "-rotate-45 -translate-y-2" : ""}`}
            />
          </button>
        )}

        {isOpen && token && (
          <>
            <div className="fixed inset-0" onClick={() => setIsOpen(false)} />
            <div className="absolute right-0 mt-4 w-48 bg-white rounded-2xl shadow-2xl border border-gray-50 py-2 z-50 overflow-hidden animate-in fade-in zoom-in duration-200">
              <button
                onClick={() => {
                  setStep("manage_pass");
                  setIsOpen(false);
                }}
                className="w-full text-left px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 transition-colors"
              >
                Manage Password
              </button>
              <button
                onClick={handleLogout}
                className="w-full text-left px-5 py-3 text-sm font-bold text-red-500 hover:bg-red-50 transition-colors"
              >
                Logout
              </button>
            </div>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
