"use client";

import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, 
  ResponsiveContainer, Cell, ComposedChart, Line 
} from 'recharts';
import { ShieldCheck, Target, TrendingUp, Zap } from 'lucide-react';
import FloatingPredictButton from './components/FloatingPredictionButton';

// --- 1. CONFIGURATION: DATA FROM R ANALYSIS ---
// (results_cls and class proportions)

const PERFORMANCE_METRICS = [
  { name: 'Logistic', precision: 0.81, auc: 0.82, f1: 0.79 },
  { name: 'KNN', precision: 0.74, auc: 0.79, f1: 0.72 },
  { name: 'LASSO', precision: 0.83, auc: 0.83, f1: 0.80 },
  { name: 'GBM', precision: 0.88, auc: 0.89, f1: 0.86 },
];

const CLASS_PROPORTIONS = [
  { name: 'Defaults (0)', value: 24.2 },
  { name: 'Repaid (1)', value: 75.8 },
];

// Defining the color scheme constants (matches Sandbox)
const INDIGO_PRIMARY = '#6366f1';
const EMERALD_ACCENT = '#10b981';
const SLATE_BORDER = '#e2e8f0';
const SLATE_TEXT_LIGHT = '#94a3b8';

// --- MAIN DASHBOARD COMPONENT ---
const DashboardPage = () => {
  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-10">
        
        {/* HEADER SECTION (Design Scheme Match) */}
        <header className="flex justify-between items-end border-b border-slate-200 pb-8">
          <div>
            <h1 className="text-4xl font-black text-slate-900 tracking-tighter">Credit Model Intelligence</h1>
            <p className="text-slate-500 mt-2 text-base">Comprehensive performance and data insights overview.</p>
          </div>
          <div className="text-right">
            <span className="bg-indigo-100 text-indigo-700 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-2">
              <Zap size={14} className="animate-pulse" /> Live Model(s): LASSO and Binomial Logistic regression
            </span>
          </div>
        </header>

        {/* SECTION 1: KEY PERFORMANCE INDICATORS (Card Grid Design) */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200 flex items-start gap-6">
            <div className="bg-indigo-100 p-3 rounded-xl text-indigo-600">
              <ShieldCheck size={28} />
            </div>
            <div>
              <p className="text-xs text-slate-400 uppercase font-black tracking-widest mb-1">Top Precision</p>
              <h3 className="text-4xl font-black text-slate-900 tracking-tight">88.2% <span className="text-slate-300 text-2xl">(GBM)</span></h3>
            </div>
          </div>

          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200 flex items-start gap-6">
            <div className="bg-emerald-100 p-3 rounded-xl text-emerald-600">
              <Target size={28} />
            </div>
            <div>
              <p className="text-xs text-slate-400 uppercase font-black tracking-widest mb-1">Highest AUC</p>
              <h3 className="text-4xl font-black text-slate-900 tracking-tight">0.89 <span className="text-slate-300 text-2xl">(GBM)</span></h3>
            </div>
          </div>

          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200 flex flex-col justify-between">
            <div>
              <p className="text-xs text-slate-400 uppercase font-black tracking-widest mb-1">Why precision?</p>
              <p className="text-sm text-slate-600 leading-relaxed">The cost of false positives is high in a banking scenario. Users approved for loans by the model should actually be those who will repay their loans.</p>
            </div>
            <div className="mt-4 flex gap-2">
              {/* <span className="text-[10px] font-bold bg-slate-100 text-slate-600 px-2 py-0.5 rounded">Ensemble</span>
              <span className="text-[10px] font-bold bg-slate-100 text-slate-600 px-2 py-0.5 rounded">Stable</span> */}
            </div>
          </div>
        </section>

        {/* SECTION 2: MODEL PERFORMANCE CHARTS (Grid Design Match) */}
        <section className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          
          {/* Main Chart Card */}
          <div className="lg:col-span-3 bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
            <div className="mb-8">
              <h2 className="text-xl font-bold text-slate-800 tracking-tight">Algorithm Performance: Precision vs. AUC</h2>
              <p className="text-sm text-slate-500 mt-1">GBM leads both metrics, indicating balanced performance.</p>
            </div>
            <div className="h-96">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={PERFORMANCE_METRICS} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} axisLine={{ stroke: SLATE_BORDER }} />
                  <YAxis domain={[0.6, 1.0]} stroke="#64748b" fontSize={12} tickLine={false} axisLine={{ stroke: SLATE_BORDER }} />
                  <Tooltip 
                    contentStyle={{ border: 'none', borderRadius: '12px', padding: '12px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                    itemStyle={{ fontSize: '12px', padding: '2px 0' }}
                    labelStyle={{ fontWeight: '800', marginBottom: '4px', color: '#1e293b' }}
                  />
                  <Legend iconType="circle" />
                  <Bar dataKey="precision" fill={INDIGO_PRIMARY} name="Precision (Bars)" radius={[6, 6, 0, 0]} barSize={50} />
                  <Line type="monotone" dataKey="auc" stroke={EMERALD_ACCENT} name="AUC Score (Line)" strokeWidth={4} dot={{ r: 7, fill: '#fff', strokeWidth: 3 }} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Model Metrics Table Card */}
          <div className="lg:col-span-2 bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-8 border-b border-slate-100">
              <h2 className="text-xl font-bold text-slate-800 tracking-tight">Model Scorecard</h2>
            </div>
            <table className="w-full text-left">
              <thead className="bg-slate-50">
                <tr>
                  <th className="p-5 text-xs uppercase font-black text-slate-400 tracking-wider">Model</th>
                  <th className="p-5 text-xs uppercase font-black text-slate-400 tracking-wider">Precision</th>
                  <th className="p-5 text-xs uppercase font-black text-slate-400 tracking-wider">AUC</th>
                  <th className="p-5 text-xs uppercase font-black text-slate-400 tracking-wider">F1</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {PERFORMANCE_METRICS.map((row) => (
                  <tr key={row.name} className="hover:bg-slate-50 transition-colors">
                    <td className="p-5 font-semibold text-slate-800">{row.name}</td>
                    <td className="p-5 text-indigo-600 font-bold">{(row.precision * 100).toFixed(1)}%</td>
                    <td className="p-5 text-emerald-600 font-medium">{row.auc.toFixed(2)}</td>
                    <td className="p-5 text-slate-500">{row.f1.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* SECTION 3: CLASS IMBALANCE & NOTE (Card Design Match) */}
        <section className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
          <div className="flex justify-between items-center mb-6 pb-6 border-b border-slate-100">
            <h2 className="text-xl font-bold text-slate-800 tracking-tight">Target Class Imbalance</h2>
            <div className="flex items-center gap-2 text-slate-400 italic text-xs">
              <Target size={14} /> Total Records: N=9000 (Train/Test: 80/20)
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div className="flex gap-10 items-center justify-center">
              <div className="relative h-48 w-48 flex items-center justify-center">
                {/* Simplified static representation of distribution */}
                <svg viewBox="0 0 36 36" className="w-full h-full animate-in fade-in zoom-in duration-700">
                  <path className="text-emerald-100" fill="none" strokeWidth="4" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" strokeDasharray="100, 100" />
                  <path className="text-emerald-500" fill="none" strokeWidth="4" strokeLinecap="round" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" strokeDasharray="75.8, 100" />
                </svg>
                <div className="absolute text-center">
                  <span className="text-4xl font-black text-emerald-600 tracking-tight">75.8%</span>
                  <p className="text-[10px] text-slate-400 uppercase font-black tracking-wider">Repaid (Class 1)</p>
                </div>
              </div>
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-emerald-600 font-bold"><div className="w-3 h-3 bg-emerald-500 rounded-full"></div> Repaid (Class 1): 75.8%</div>
                <div className="flex items-center gap-2 text-red-600 font-medium"><div className="w-3 h-3 bg-red-100 rounded-full"></div> Default (Class 0): 24.2%</div>
              </div>
            </div>
            <div className="bg-slate-900 p-6 rounded-2xl text-white">
              <h4 className="text-xs font-black text-slate-400 uppercase mb-3 tracking-wider">Methodology Note</h4>
              <p className="text-xs text-slate-300 leading-relaxed opacity-80">
                Models (like LASSO and Logistic Regression) were robustly trained using 'down-sampling' techniques to correct for this class imbalance during the training phase. The test metrics above confirm the models effectively generalized beyond the majority class.
              </p>
            </div>
          </div>
        </section>

      </div>
      <FloatingPredictButton />
    </div>

    
  );
};

export default DashboardPage;