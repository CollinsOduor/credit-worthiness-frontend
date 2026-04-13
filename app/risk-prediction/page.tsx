"use client"

import React, { useState, useEffect } from 'react';
import { ShieldCheck, ShieldAlert, Info, RotateCcw, Loader2 } from 'lucide-react';
import FloatingHomeButton from '../components/FloatingHomeButton';

// --- 1. MODEL CONFIGURATION ---
// These values should match the output of your R 'preproc' and 'lasso_cls_coefs'
const MODEL_CONFIG = {
  stats: {
    credit_score: { mean: 648.2, sd: 55.4 },
    log_income: { mean: 10.42, sd: 0.78 }, // ln(annual_income) stats
    debt_ratio: { mean: 0.28, sd: 0.14 },
    emp_length: { mean: 5.2, sd: 3.1 },
  },
  lassoWeights: {
    intercept: -1.82,
    credit_score: 0.95,
    log_income: 1.12,
    prior_defaults: -2.10, // Strong penalty
    debt_ratio: -0.65,
    emp_length: 0.34,
  },
  logisticWeights: {
    intercept: -1.45,
    credit_score: 0.78,
    log_income: 0.92,
    prior_defaults: -1.85,
    debt_ratio: -0.45,
    emp_length: 0.21,
  }
};

type PredictionResult = "Repaid" | "Default" | null;

type ModelMode = 'LASSO' | 'Logistic';

const PredictionPage = () => {
  // UI State: Normal human-readable values
  const [formData, setFormData] = useState({
    credit_score: 650,
    annual_income: 55000, // We will log-transform this in the background
    debt_ratio: 0.25,
    emp_length: 5,
    prior_defaults: false,
  });

  const [isCalculating, setIsCalculating] = useState(false);

  const [modelMode, setModelMode] = useState<ModelMode>('LASSO');

  const [result, setResult] = useState<PredictionResult>(null);
  const [probability, setProbability] = useState<number | null>(null);

  const handlePredict = () => {

    setIsCalculating(true);
    setResult(null); // Clear previous result for drama

    setTimeout(() => {
      // A. Start with the Intercept
      let z = MODEL_CONFIG.lassoWeights.intercept;

      const weights = modelMode === 'LASSO' ? MODEL_CONFIG.lassoWeights : MODEL_CONFIG.logisticWeights;

      // B. Transform & Standardize Income (Background Math)
      const logInc = Math.log(formData.annual_income || 1);
      const scaledLogInc = (logInc - MODEL_CONFIG.stats.log_income.mean) / MODEL_CONFIG.stats.log_income.sd;
      z += scaledLogInc * weights.log_income;

      // C. Standardize Other Numeric Features
      const scaledScore = (formData.credit_score - MODEL_CONFIG.stats.credit_score.mean) / MODEL_CONFIG.stats.credit_score.sd;
      z += scaledScore * weights.credit_score;

      const scaledDebt = (formData.debt_ratio - MODEL_CONFIG.stats.debt_ratio.mean) / MODEL_CONFIG.stats.debt_ratio.sd;
      z += scaledDebt * weights.debt_ratio;

      const scaledEmp = (formData.emp_length - MODEL_CONFIG.stats.emp_length.mean) / MODEL_CONFIG.stats.emp_length.sd;
      z += scaledEmp * weights.emp_length;

      // D. Apply Binary Penalty (Categorical)
      if (formData.prior_defaults) {
        z += weights.prior_defaults;
      }

      // E. Sigmoid Function: 1 / (1 + e^-z)
      const prob = 1 / (1 + Math.exp(-z));

      setIsCalculating(false);
      
      setProbability(prob);
      setResult(prob >= 0.5 ? "Repaid" : "Default");
    }, 1000)
    
  };

  const resetForm = () => {
    setFormData({ credit_score: 650, annual_income: 55000, debt_ratio: 0.25, emp_length: 5, prior_defaults: false });
    setResult(null);
    setProbability(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 font-sans">
      <div className="max-w-5xl mx-auto">
        
        <header className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-black text-slate-900">Credit Worthiness Check</h1>
            <p className="text-slate-500">Enter attributes of user to perform credit worthiness check.</p>
          </div>
          <button onClick={resetForm} className="flex items-center gap-2 text-sm font-bold text-slate-400 hover:text-indigo-600 transition">
            <RotateCcw size={16} /> Reset
          </button>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* INPUT SECTION */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
              <div className="flex items-center justify-between mb-8 pb-6 border-b border-slate-100">
                <h2 className="text-sm font-black text-slate-400 uppercase tracking-widest">Model Engine</h2>
                <div className="flex bg-slate-100 p-1 rounded-xl">
                  {(['LASSO', 'Logistic'] as ModelMode[]).map((mode) => (
                    <button
                      key={mode}
                      onClick={() => setModelMode(mode)}
                      className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                        modelMode === mode 
                        ? 'bg-white text-indigo-600 shadow-sm' 
                        : 'text-slate-400 hover:text-slate-600'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>
              <h2 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-8">Applicant Profile</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">
                
                {/* Annual Income (The Log-Transformed Field) */}
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <label className="text-sm font-bold text-slate-700">Annual Income</label>
                    <span className="text-indigo-600 font-black">${formData.annual_income.toLocaleString()}</span>
                  </div>
                  <input 
                    type="range" min="5000" max="250000" step="1000"
                    value={formData.annual_income}
                    onChange={(e) => setFormData({...formData, annual_income: parseInt(e.target.value)})}
                    className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 font-medium">
                    <span>$5k</span>
                    <span>LOG VALUE: {Math.log(formData.annual_income || 1).toFixed(2)}</span>
                    <span>$250k</span>
                  </div>
                </div>

                {/* Credit Score */}
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <label className="text-sm font-bold text-slate-700">Credit Score</label>
                    <span className="text-indigo-600 font-black">{formData.credit_score}</span>
                  </div>
                  <input 
                    type="range" min="300" max="850" step="1"
                    value={formData.credit_score}
                    onChange={(e) => setFormData({...formData, credit_score: parseInt(e.target.value)})}
                    className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 font-medium">
                    <span>300</span>
                    <span>850</span>
                  </div>
                </div>

                {/* Debt Ratio */}
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <label className="text-sm font-bold text-slate-700">Debt-to-Income Ratio</label>
                    <span className="text-indigo-600 font-black">{(formData.debt_ratio * 100).toFixed(0)}%</span>
                  </div>
                  <input 
                    type="range" min="0" max="1" step="0.01"
                    value={formData.debt_ratio}
                    onChange={(e) => setFormData({...formData, debt_ratio: parseFloat(e.target.value)})}
                    className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                  />
                </div>

                {/* Employment Length */}
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <label className="text-sm font-bold text-slate-700">Employment (Years)</label>
                    <span className="text-indigo-600 font-black">{formData.emp_length} yrs</span>
                  </div>
                  <input 
                    type="range" min="0" max="40" step="1"
                    value={formData.emp_length}
                    onChange={(e) => setFormData({...formData, emp_length: parseInt(e.target.value)})}
                    className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                  />
                </div>

              </div>

              {/* Toggle for Prior Defaults */}
              <div className="mt-10 p-5 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${formData.prior_defaults ? 'bg-rose-100 text-rose-600' : 'bg-slate-200 text-slate-500'}`}>
                    <ShieldAlert size={20} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-800">Prior Default History</p>
                    <p className="text-xs text-slate-400">Has the applicant defaulted in the last 24 months?</p>
                  </div>
                </div>
                <button 
                  onClick={() => setFormData({...formData, prior_defaults: !formData.prior_defaults})}
                  className={`w-14 h-7 rounded-full transition-all relative ${formData.prior_defaults ? 'bg-rose-500 shadow-inner' : 'bg-slate-300'}`}
                >
                  <div className={`absolute top-1 w-5 h-5 bg-white rounded-full shadow-md transition-all ${formData.prior_defaults ? 'left-8' : 'left-1'}`} />
                </button>
              </div>
              <button 
                onClick={handlePredict} 
                disabled={isCalculating}
                className={`w-full mt-10 py-5 rounded-2xl font-black text-lg transition-all shadow-xl flex items-center justify-center gap-3 ${
                  isCalculating ? 'bg-slate-400 cursor-not-allowed' : 'bg-slate-900 text-white hover:bg-black active:scale-[0.98]'
                }`}
              >
                {isCalculating ? (
                  <>
                    <Loader2 className="animate-spin" size={24} /> 
                    <span>ANALYZING RISK...</span>
                  </>
                ) : (
                  <span>RUN RISK ASSESSMENT</span>
                )}
              </button>
            </div>
          </div>

          {/* RESULTS SECTION */}
          <div className="space-y-6">
            <div className={`p-8 rounded-3xl border-4 transition-all duration-500 h-full flex flex-col items-center justify-center text-center ${
              result === null ? 'bg-white border-slate-100' : 
              result === 'Repaid' ? 'bg-emerald-50 border-emerald-400' : 'bg-rose-50 border-rose-400'
            }`}>
              {isCalculating ? (<Loader2 className="animate-spin" size={40} />) : (
                result === null ? (
                <>
                  <Info className="text-slate-200 mb-4" size={48} />
                  <p className="text-slate-400 font-medium px-6 text-sm">Adjust applicant data and run analysis to see result.</p>
                </>
              ) : (
                <div className="animate-in fade-in zoom-in duration-500">
                  <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Final Verdict</p>
                  <h3 className={`text-5xl font-black mb-4 ${result === 'Repaid' ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {result === 'Repaid' ? 'APPROVED' : 'DECLINED'}
                  </h3>
                  <div className="bg-white/50 rounded-2xl p-4 border border-white">
                    <p className="text-sm text-slate-500 font-bold">Confidence Score</p>
                    <p className="text-3xl font-black text-slate-800">{(probability! * 100).toFixed(1)}%</p>
                  </div>
                </div>
              )
              )}
              
            </div>
          </div>

        </div>
        <div className="bg-indigo-600 p-6 mt-5 rounded-3xl text-white shadow-lg w-full">
              <h4 className="text-xs font-black text-indigo-200 uppercase mb-3 tracking-widest">Model Specs</h4>
              <p className="text-xs text-indigo-100 leading-relaxed opacity-80">
                This analysis uses a {modelMode} engine. The income variable is natural-log transformed before being standardized against training set means.
              </p>
            </div>
      </div>
      <FloatingHomeButton />
    </div>
  );
};

export default PredictionPage;