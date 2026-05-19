/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { 
  BarChart3, 
  LineChart, 
  PieChart as PieChartIcon, 
  Upload, 
  FileText, 
  Database, 
  LayoutDashboard,
  BrainCircuit,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar, Line, Pie } from 'react-chartjs-2';
import ReactMarkdown from 'react-markdown';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Utility for glassmorphism classes
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

interface AnalysisData {
  chart_type: 'bar' | 'line' | 'pie';
  labels: string[];
  datasets: {
    label: string;
    data: number[];
  }[];
  executive_summary: string;
}

export default function App() {
  const [inputData, setInputData] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      setInputData(text);
    };
    reader.readAsText(file);
  };

  const runAnalysis = async () => {
    if (!inputData.trim()) {
      setError('分析するデータを入力またはアップロードしてください。');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dataInput: inputData }),
      });

      if (!response.ok) {
        throw new Error('分析中にエラーが発生しました。');
      }

      const data = await response.json();
      setResult(data);
    } catch (err: any) {
      setError(err.message || 'データ解析に失敗しました。');
    } finally {
      setLoading(false);
    }
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          font: { family: 'Inter', size: 12 },
          color: '#64748b'
        }
      },
    },
    scales: result?.chart_type !== 'pie' ? {
      y: {
        beginAtZero: true,
        grid: { color: '#f1f5f9' },
        ticks: { color: '#94a3b8' }
      },
      x: {
        grid: { display: false },
        ticks: { color: '#94a3b8' }
      }
    } : undefined,
  };

  const chartData = {
    labels: result?.labels || [],
    datasets: (result?.datasets || []).map((ds, i) => ({
      ...ds,
      backgroundColor: i === 0 ? 'rgba(79, 70, 229, 0.8)' : 'rgba(148, 163, 184, 0.8)',
      borderColor: i === 0 ? 'rgba(79, 70, 229, 1)' : 'rgba(148, 163, 184, 1)',
      borderWidth: 1,
      borderRadius: 4,
    })),
  };

  return (
    <div className="h-screen flex flex-col bg-slate-50 font-sans overflow-hidden">
      {/* Header Navigation */}
      <header className="bg-white border-b border-slate-200 h-16 flex items-center justify-between px-8 shrink-0 z-10 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-indigo-600 rounded flex items-center justify-center">
            <BrainCircuit className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-slate-800 text-lg tracking-tight">
            INTEGRA ANALYTICS 
            <span className="text-slate-400 font-medium text-xs ml-2 uppercase tracking-widest hidden sm:inline">
              v2.4.8 CORE BRAIN
            </span>
          </span>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">System Active</span>
          </div>
          <div className="hidden md:block px-3 py-1 bg-slate-100 border border-slate-200 rounded text-[10px] font-mono text-slate-600 uppercase">
            Source: AWS_REDSHIFT_UAT
          </div>
        </div>
      </header>

      {/* Main Content Layout */}
      <main className="flex-1 flex overflow-hidden p-6 gap-6">
        {/* Left Column: Input and Chart */}
        <div className="flex-[3] flex flex-col gap-6 overflow-y-auto pr-2">
          {/* Metric Placeholder (Mock based on design) */}
          <div className="grid grid-cols-3 gap-6 shrink-0">
            {[
              { label: 'Customer LTV', value: '¥142,500', trend: '+12.4%', up: true },
              { label: 'Retention Rate', value: '88.2%', trend: '+3.1%', up: true },
              { label: 'Monthly Revenue', value: '¥4.28M', trend: '-0.8%', up: false }
            ].map((m, i) => (
              <div key={i} className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.1em] mb-1 block">{m.label}</span>
                <div className="flex items-baseline gap-2">
                  <span className="text-xl font-bold text-slate-800">{m.value}</span>
                  <span className={cn("text-[10px] font-bold", m.up ? "text-emerald-600" : "text-rose-600")}>
                    {m.trend}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Action Area */}
          <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-6 shrink-0">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Database className="w-4 h-4 text-indigo-600" />
                <h2 className="text-xs font-bold text-slate-700 uppercase tracking-widest">Data Input Terminal</h2>
              </div>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="text-[10px] flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-600 rounded border border-slate-200 transition-colors font-bold uppercase tracking-wider"
              >
                <Upload className="w-3 h-3" />
                Upload CSV
              </button>
              <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept=".csv,.txt" className="hidden" />
            </div>

            <div className="relative">
              <textarea
                value={inputData}
                onChange={(e) => setInputData(e.target.value)}
                placeholder="Paste DBeaver CSV export or database snapshot here..."
                className="w-full h-32 p-4 text-[11px] font-mono bg-slate-50 border border-slate-200 rounded focus:ring-1 focus:ring-indigo-500 focus:border-transparent outline-none transition-all resize-none placeholder:text-slate-400"
              />
              <div className="absolute bottom-3 right-3 flex gap-2">
                <button
                  onClick={runAnalysis}
                  disabled={loading}
                  className={cn(
                    "px-4 py-2 rounded text-[10px] font-bold tracking-widest uppercase transition-all shadow-sm flex items-center gap-2",
                    loading 
                      ? "bg-slate-100 text-slate-400 cursor-not-allowed" 
                      : "bg-indigo-600 text-white hover:bg-indigo-700"
                  )}
                >
                  {loading ? <Loader2 className="w-3 h-3 animate-spin" /> : <TrendingUp className="w-3 h-3" />}
                  Execute Analysis
                </button>
              </div>
            </div>

            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="mt-3 p-2 rounded bg-rose-50 border border-rose-100 text-rose-600 text-[10px] font-medium flex items-center gap-2"
                >
                  <AlertCircle className="w-3 h-3" />
                  {error}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Chart Section */}
          <div className="bg-white border border-slate-200 rounded-lg p-6 min-h-[300px] flex flex-col shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-slate-700 font-bold uppercase text-[10px] tracking-[0.2em]">
                {result ? (result.datasets[0]?.label || 'Analysis Visualization') : 'Analysis Preview'}
              </h3>
              <div className="flex gap-2">
                <div className="w-2.5 h-2.5 bg-indigo-500 rounded-full"></div>
                <div className="w-2.5 h-2.5 bg-slate-200 rounded-full"></div>
              </div>
            </div>
            
            <div className="flex-1 min-h-[250px] relative">
              {loading ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/50 backdrop-blur-sm z-10">
                  <div className="w-8 h-8 border-2 border-indigo-100 border-t-indigo-600 rounded-full animate-spin" />
                  <p className="mt-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Processing Payload...</p>
                </div>
              ) : result ? (
                <div className="h-full">
                  {result.chart_type === 'bar' && <Bar data={chartData} options={chartOptions} />}
                  {result.chart_type === 'line' && <Line data={chartData} options={chartOptions} />}
                  {result.chart_type === 'pie' && <Pie data={chartData} options={chartOptions} />}
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-slate-300 border-2 border-dashed border-slate-100 rounded">
                  <LayoutDashboard className="w-8 h-8 mb-2 opacity-20" />
                  <p className="text-[10px] font-bold uppercase tracking-widest">Awaiting Data Execution</p>
                </div>
              )}
            </div>

            <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between items-center whitespace-nowrap">
              <div className="text-[10px] font-mono text-slate-500">
                <span className="text-indigo-600 font-bold uppercase mr-2">Status:</span>
                {result ? 'ANALYSIS_READY' : 'PENDING_INPUT'}
              </div>
              <div className="text-[10px] text-right font-mono text-slate-400 uppercase hidden sm:block">
                Schema: DBeaver_Export_Standard_v2
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Executive Summary */}
        <div className="flex-[2] flex flex-col bg-slate-800 rounded-lg shadow-xl text-white overflow-hidden border border-slate-700">
          <div className="p-8 h-full flex flex-col">
            <div className="flex items-center gap-2 mb-6 shrink-0">
              <div className="p-1 bg-indigo-500/20 rounded">
                <BrainCircuit className="w-4 h-4 text-indigo-400" />
              </div>
              <h2 className="text-[11px] font-bold uppercase tracking-[0.2em] text-indigo-300">Executive Summary</h2>
            </div>
            
            <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
              {result ? (
                <div className="markdown-body">
                  <ReactMarkdown>{result.executive_summary}</ReactMarkdown>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-slate-500 opacity-50 px-6 text-center">
                  <FileText className="w-10 h-10 mb-4 stroke-1" />
                  <p className="text-xs italic leading-relaxed">
                    Once data is processed, the system integration engine will generate a professional Japanese summary for executive review.
                  </p>
                </div>
              )}
            </div>

            <div className="mt-8 pt-6 border-t border-slate-700 shrink-0">
              <div className="bg-slate-900/50 p-4 rounded border border-slate-700">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Intelligence Link</span>
                  {result && <span className="text-[9px] font-mono text-emerald-400">SYNC_COMPLETE</span>}
                </div>
                <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: result ? '100%' : '20%' }}
                    className="bg-indigo-500 h-full transition-all duration-1000"
                  ></motion.div>
                </div>
              </div>
              <div className="mt-4 flex flex-col gap-1.5">
                <span className="text-[9px] text-slate-500 uppercase font-bold tracking-tighter">Payload ID: {result ? 'AIS-88291-TX' : 'PENDING'}</span>
                <div className="text-[10px] italic text-slate-500 leading-tight">
                  本要約はシステム統合エンジンにより自動生成されました。
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Bottom Bar */}
      <footer className="bg-white border-t border-slate-200 h-10 flex items-center px-8 shrink-0">
        <div className="flex gap-6 w-full overflow-hidden">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest whitespace-nowrap">
            JSON Output Mode: <span className="text-indigo-600">Enabled</span>
          </span>
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest border-l border-slate-200 pl-6 whitespace-nowrap hidden sm:inline">
            Encryption: <span className="text-indigo-600 uppercase">AES-256</span>
          </span>
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest border-l border-slate-200 pl-6 whitespace-nowrap hidden md:inline ml-auto">
            Node: <span className="text-slate-600">Primary-Cluster-01</span>
          </span>
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest border-l border-slate-200 pl-6 whitespace-nowrap hidden lg:inline">
            Runtime: <span className="text-slate-600">V8_STRICT_MODE</span>
          </span>
        </div>
      </footer>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: rgba(255,255,255,0.05); }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.2); }
      `}</style>
    </div>
  );
}

