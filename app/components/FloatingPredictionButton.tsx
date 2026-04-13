"use client";

import React from 'react';
import Link from 'next/link';
import { Zap } from 'lucide-react';

const FloatingPredictButton = () => {
  return (
    <div className="fixed bottom-10 right-10 z-50 group">
      {/* Tooltip that appears on hover */}
      <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none whitespace-nowrap shadow-xl">
        Calculate risk worthiness
      </div>

      <Link href="/risk-prediction">
        <button className="bg-indigo-600 text-white p-5 rounded-3xl shadow-2xl shadow-indigo-300 hover:bg-indigo-700 hover:-translate-y-1 active:scale-95 transition-all duration-300 flex items-center justify-center border-b-4 border-indigo-800">
          <Zap size={28} className="fill-current" /> Proceed to prediction
        </button>
      </Link>
    </div>
  );
};

export default FloatingPredictButton;