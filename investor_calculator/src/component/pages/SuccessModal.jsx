import React from 'react';
import { motion } from 'framer-motion';

const SuccessModal = ({ onHome }) => (
  <div className="fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-[100] p-4">
    <motion.div 
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className="bg-white rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl"
    >
      <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6 text-4xl">
        ✓
      </div>
      <h2 className="text-2xl font-black text-slate-900">Success!</h2>
      <p className="text-gray-600 mt-4 leading-relaxed">
        Your application has been received. Our team will contact you shortly to complete the process.
      </p>
      <button 
        onClick={onHome}
        className="w-full mt-8 bg-emerald-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-emerald-700 transition-all"
      >
        Return to Home
      </button>
    </motion.div>
  </div>
);

export default SuccessModal;