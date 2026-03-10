import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Hotel, Building2, Coins, TrendingUp, Cpu, 
  Lightbulb, ChevronDown, ChevronUp, Globe 
} from "lucide-react";

const investmentAreas = [
  { title: "Hospitality & Hotels", icon: <Hotel size={18} />, desc: "Strategic investments in high-growth tourism and premium hotel projects." },
  { title: "Real Estate (REITs)", icon: <Building2 size={18} />, desc: "Commercial real estate assets that generate consistent rental dividends." },
  { title: "Sovereign Gold Bonds", icon: <Coins size={18} />, desc: "Government-backed security with gold appreciation plus fixed interest." },
  { title: "Gold ETFs", icon: <TrendingUp size={18} />, desc: "Highly liquid, transparent, and secure exposure to the gold market." },
  { title: "AI Projects", icon: <Cpu size={18} />, desc: "Backing the next generation of automation and digital infrastructure." },
  { title: "Startups & Innovation", icon: <Lightbulb size={18} />, desc: "Early-stage backing for businesses with high long-term value creation." }
];

const InvestmentSection = () => {
  const [expandedArea, setExpandedArea] = useState(null);

  return (
    <div className="space-y-6 lg:space-y-8 animate-in fade-in slide-in-from-left-8 duration-1000">
      {/* Top Heading Group */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <span className="w-6 h-[2px] bg-emerald-600"></span>
          <h2 className="text-emerald-600 font-black tracking-widest uppercase text-[10px] md:text-xs">
            Private Investor Network
          </h2>
        </div>
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-slate-900 leading-[1.1] tracking-tight">
          Wealth Through <br />
          <span className="text-emerald-600">Discipline.</span>
        </h1>
        <p className="text-slate-500 text-sm md:text-base max-w-md font-medium leading-relaxed">
          We build stable, asset-backed, and long-term passive income opportunities for our private members.
        </p>
      </div>

      {/* Interactive Bento List */}
      <div className="bg-white/40 backdrop-blur-sm rounded-[24px] md:rounded-[32px] p-4 md:p-6 border border-slate-100 shadow-sm space-y-1">
        <h3 className="text-slate-400 font-black text-[10px] uppercase tracking-[0.2em] mb-3 px-2">
          Investment Verticals
        </h3>
        
        {investmentAreas.map((item, index) => (
          <div 
            key={index} 
            className={`transition-all duration-300 border-b border-slate-50 last:border-0 ${expandedArea === index ? "bg-white shadow-sm rounded-2xl p-2 md:p-3 -mx-2 md:-mx-3" : ""}`}
          >
            <button 
              onClick={() => setExpandedArea(expandedArea === index ? null : index)}
              className="w-full flex items-center justify-between py-2 md:py-3 px-2 group"
            >
              <div className="flex items-center gap-4">
                <div className={`p-2 rounded-xl transition-all ${expandedArea === index ? "bg-emerald-600 text-white" : "bg-emerald-50 text-emerald-600 group-hover:bg-emerald-100"}`}>
                  {item.icon}
                </div>
                <span className={`font-bold text-sm md:text-base transition-colors ${expandedArea === index ? "text-emerald-700" : "text-slate-700 group-hover:text-emerald-600"}`}>
                  {item.title}
                </span>
              </div>
              <div className="text-[10px] font-black text-slate-300 group-hover:text-emerald-600 transition-colors">
                {expandedArea === index ? <ChevronUp size={16}/> : <ChevronDown size={16}/>}
              </div>
            </button>
            
            <AnimatePresence>
              {expandedArea === index && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3, ease: "easeInOut" }}
                  className="overflow-hidden"
                >
                  <p className="pb-3 pl-14 pr-4 text-slate-500 font-medium text-xs md:text-sm leading-relaxed max-w-sm">
                    {item.desc}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>

    </div>
  );
};

export default InvestmentSection;