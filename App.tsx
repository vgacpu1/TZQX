
import React, { useState, useEffect, useMemo } from 'react';
import { 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Area, 
  AreaChart 
} from 'recharts';
import { 
  Plus, 
  TrendingUp, 
  TrendingDown, 
  History, 
  LayoutDashboard,
  X,
  Trash2,
  Wallet,
  Info,
  Check,
  Edit2,
  ChevronUp,
  ChevronDown,
  Settings2,
  Download,
  Palette
} from 'lucide-react';
import { DailyEntry, InvestmentProfile, PerformanceStats, AppTheme } from './types';

const STORAGE_KEY = 'invest_track_pro_data_v2';
const APP_VERSION = 'v2.8.0-Local';

const formatCurrency = (value: number): string => {
  const absValue = Math.abs(value);
  if (absValue >= 10000) {
    const formatted = (value / 10000).toFixed(2);
    return parseFloat(formatted).toString() + '万';
  }
  return value.toLocaleString();
};

const THEMES: Record<AppTheme, { 
  name: string;
  primary: string; 
  secondary: string; 
  gradient: string; 
  shadow: string; 
  light: string; 
  text: string; 
  border: string; 
  chart: string; 
  accent: string;
  bg: string;
}> = {
  emerald: {
    name: '翡翠绿',
    primary: 'bg-emerald-600',
    secondary: 'bg-emerald-700',
    gradient: 'from-emerald-600/90 to-emerald-800/90',
    shadow: 'shadow-emerald-500/20 dark:shadow-emerald-900/40',
    light: 'bg-emerald-400/10',
    text: 'text-emerald-400',
    border: 'border-emerald-500/20',
    chart: '#10b981',
    accent: 'bg-emerald-400/20',
    bg: 'bg-[#02120b]'
  },
  violet: {
    name: '极光紫',
    primary: 'bg-violet-600',
    secondary: 'bg-violet-700',
    gradient: 'from-violet-600/90 to-violet-800/90',
    shadow: 'shadow-violet-500/20 dark:shadow-violet-900/40',
    light: 'bg-violet-400/10',
    text: 'text-violet-400',
    border: 'border-violet-500/20',
    chart: '#8b5cf6',
    accent: 'bg-violet-400/20',
    bg: 'bg-[#0a0514]'
  },
  rose: {
    name: '玫瑰红',
    primary: 'bg-rose-600',
    secondary: 'bg-rose-700',
    gradient: 'from-rose-600/90 to-rose-800/90',
    shadow: 'shadow-rose-500/20 dark:shadow-rose-900/40',
    light: 'bg-rose-400/10',
    text: 'text-rose-400',
    border: 'border-rose-500/20',
    chart: '#e11d48',
    accent: 'bg-rose-400/20',
    bg: 'bg-[#120208]'
  },
  slate: {
    name: '深海蓝',
    primary: 'bg-slate-700',
    secondary: 'bg-slate-800',
    gradient: 'from-slate-600/90 to-slate-800/90',
    shadow: 'shadow-slate-500/20 dark:shadow-slate-900/40',
    light: 'bg-slate-400/10',
    text: 'text-slate-300',
    border: 'border-slate-500/20',
    chart: '#94a3b8',
    accent: 'bg-slate-400/20',
    bg: 'bg-[#0f172a]'
  },
  amber: {
    name: '落日金',
    primary: 'bg-amber-600',
    secondary: 'bg-amber-700',
    gradient: 'from-amber-600/90 to-amber-800/90',
    shadow: 'shadow-amber-500/20 dark:shadow-amber-900/40',
    light: 'bg-amber-400/10',
    text: 'text-amber-400',
    border: 'border-amber-500/20',
    chart: '#d97706',
    accent: 'bg-amber-400/20',
    bg: 'bg-[#120b02]'
  }
};

const WeChatIcon = ({ size = 20, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} xmlns="http://www.w3.org/2000/svg">
    <path d="M11.23,2.44C6.35,2.44,2.4,5.63,2.4,9.56c0,2.18,1.21,4.12,3.09,5.43c-0.18,0.59-0.74,2.12-0.74,2.12 l2.32-1.22c0.69,0.18,1.43,0.28,2.2,0.28c0.3,0,0.59-0.02,0.88-0.05c-0.21-0.49-0.34-1.02-0.34-1.58c0-2.31,2.09-4.18,4.66-4.18 c0.37,0,0.72,0.04,1.06,0.12C15.2,6.46,13.4,2.44,11.23,2.44z M8.21,6.56c0.5,0,0.9,0.4,0.9,0.9s-0.4,0.9-0.9,0.9s-0.9-0.4-0.9-0.9 S7.71,6.56,8.21,6.56z M14.25,10.54c-2.14,0-3.88,1.52-3.88,3.4c0,1,0.51,1.91,1.31,2.54c-0.08,0.26-0.32,0.92-0.32,0.92l1.01-0.53 c0.3,0.08,0.62,0.12,0.96,0.12c2.14,0,3.88-1.52,3.88-3.4S16.39,10.54,14.25,10.54z M12.87,12.5c0.33,0,0.6,0.27,0.6,0.6 c0,0.33-0.27,0.6-0.6,0.6s-0.6-0.27-0.6-0.6C12.27,12.77,12.54,12.5,12.87,12.5z M15.63,12.5c0.33,0,0.6,0.27,0.6,0.6 c0,0.33-0.27,0.6-0.6,0.6s-0.6-0.27-0.6-0.6C15.03,12.77,15.3,12.5,15.63,12.5z"/>
  </svg>
);

const App: React.FC = () => {
  const [data, setData] = useState<InvestmentProfile>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    const defaultData = saved ? JSON.parse(saved) : { initialCapital: 10000, entries: [], theme: 'emerald', darkMode: true };
    if (!THEMES[defaultData.theme as AppTheme]) {
        defaultData.theme = 'emerald';
    }
    return { ...defaultData, darkMode: true };
  });

  const currentTheme = THEMES[data.theme || 'emerald'];
  const darkMode = true;

  const [activeTab, setActiveTab] = useState<'dashboard' | 'history'>('dashboard');
  const [isEntryModalOpen, setIsEntryModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [isAboutModalOpen, setIsAboutModalOpen] = useState(false);
  const [isThemeModalOpen, setIsThemeModalOpen] = useState(false);
  const [entryDate, setEntryDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...data, darkMode: true }));
    document.documentElement.classList.add('dark');
  }, [data]);

  useEffect(() => {
    if (isEntryModalOpen) {
      setEntryDate(new Date().toISOString().split('T')[0]);
    }
  }, [isEntryModalOpen]);

  const stats: PerformanceStats = useMemo(() => {
    const sorted = [...data.entries].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    const latest = sorted[sorted.length - 1]?.value || data.initialCapital;
    const previous = sorted[sorted.length - 2]?.value || data.initialCapital;
    
    const totalGain = latest - data.initialCapital;
    const gainPercentage = (totalGain / data.initialCapital) * 100;
    const dailyChange = latest - previous;
    const dailyChangePercentage = previous !== 0 ? (dailyChange / previous) * 100 : 0;

    return {
      currentValue: latest,
      totalGain,
      gainPercentage,
      dailyChange,
      dailyChangePercentage
    };
  }, [data]);

  const handleAddEntry = (value: number, date: string) => {
    const newEntry: DailyEntry = {
      id: Math.random().toString(36).substr(2, 9),
      date,
      value
    };
    setData(prev => ({
      ...prev,
      entries: [...prev.entries, newEntry].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    }));
    setIsEntryModalOpen(false);
  };

  const handleDeleteEntry = (id: string) => {
    setData(prev => ({
      ...prev,
      entries: prev.entries.filter(e => e.id !== id)
    }));
  };

  const handleUpdateInitial = (initial: number) => {
    setData(prev => ({ ...prev, initialCapital: initial }));
    setIsSettingsModalOpen(false);
  };

  const handleExportData = () => {
    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `InvestTrack_Export_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const toggleTheme = (theme: AppTheme) => {
    setData(prev => ({ ...prev, theme }));
    setIsThemeModalOpen(false);
  };

  const adjustDate = (days: number) => {
    const d = new Date(entryDate);
    d.setDate(d.getDate() + days);
    setEntryDate(d.toISOString().split('T')[0]);
  };

  return (
    <div className={`flex flex-col h-screen ${currentTheme.bg} text-slate-100 transition-all duration-700 overflow-hidden relative`}>
      {/* Hierarchy Background Effects */}
      <div className={`absolute top-[-10%] left-[-10%] w-[120%] h-[70%] rounded-full blur-[180px] opacity-[0.12] pointer-events-none transition-all duration-1000 ${currentTheme.primary}`} />
      <div className={`absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/40 pointer-events-none`} />
      <div className={`absolute bottom-[-5%] right-[-5%] w-[70%] h-[40%] rounded-full blur-[150px] opacity-[0.08] pointer-events-none transition-all duration-1000 bg-white`} />

      {/* Glass Header */}
      <header className={`px-6 pt-5 pb-3 z-30 transition-all duration-500 bg-black/30 border-white/5 backdrop-blur-3xl border-b flex flex-col shrink-0`}>
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className={`w-9 h-9 rounded-[12px] ${currentTheme.primary} flex items-center justify-center shadow-2xl shadow-current/20 transform rotate-3 active:scale-90 transition-all cursor-pointer`}>
              <TrendingUp size={18} className="text-white" />
            </div>
            <div>
              <h1 className={`text-lg font-black tracking-tighter ${currentTheme.text} transition-colors duration-300 leading-none`}>投资追踪 Pro</h1>
              <p className="text-[8px] text-slate-500 font-bold uppercase tracking-[0.2em] mt-1 opacity-60">Smart Tracker</p>
            </div>
          </div>
          <div className="flex items-center space-x-1.5">
            <button 
              onClick={() => setIsThemeModalOpen(true)}
              title="切换皮肤"
              className={`p-2 rounded-xl hover:bg-white/10 transition-all active:scale-90 ${currentTheme.text}`}
            >
              <Palette size={20} />
            </button>
            <button 
              onClick={handleExportData}
              title="导出记录"
              className={`p-2 rounded-xl hover:bg-white/10 transition-all active:scale-90 text-slate-400`}
            >
              <Download size={18} />
            </button>
            <button 
              onClick={() => setIsAboutModalOpen(true)}
              title="关于"
              className={`p-2 rounded-xl hover:bg-white/10 transition-all active:scale-90 text-slate-400`}
            >
              <Info size={18} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto no-scrollbar pb-24 z-10">
        {activeTab === 'dashboard' && (
          <div className="p-4 space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-700">
            
            {/* Asset Status Card */}
            <div className={`relative overflow-hidden bg-gradient-to-br ${currentTheme.gradient} rounded-[2.5rem] p-8 text-white shadow-2xl ${currentTheme.shadow} transition-all duration-500`}>
              <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 blur-3xl rounded-full translate-x-16 -translate-y-16" />
              
              <div className="relative z-10">
                <div className="flex justify-between items-start mb-6">
                  <div className="space-y-2">
                    <span className="text-white/80 text-[13px] font-black uppercase tracking-[0.2em]">当前资产净值</span>
                    <div className="flex items-center space-x-2">
                      <div className={`px-2 py-0.5 rounded-full text-[10px] font-black ${stats.dailyChange >= 0 ? 'bg-red-500/40 text-red-100' : 'bg-emerald-500/30 text-emerald-100'} backdrop-blur-lg border border-white/5`}>
                        {stats.dailyChange >= 0 ? 'UP 涨' : 'DOWN 跌'}
                      </div>
                    </div>
                  </div>
                  <div className={`flex items-center space-x-2 px-4 py-1.5 rounded-full text-[13px] font-black ${stats.dailyChange >= 0 ? 'bg-red-600/70 text-white' : 'bg-emerald-600/60 text-emerald-50'} backdrop-blur-xl border border-white/10`}>
                    {stats.dailyChange >= 0 ? <TrendingUp size={14} strokeWidth={3} /> : <TrendingDown size={14} strokeWidth={3} />}
                    <span>{stats.dailyChange >= 0 ? '+' : ''}{stats.dailyChangePercentage.toFixed(2)}%</span>
                  </div>
                </div>
                
                <div className="text-7xl font-black mb-14 tracking-tighter drop-shadow-2xl">
                  <span className="text-3xl mr-1 font-bold opacity-70">¥</span>
                  {formatCurrency(stats.currentValue)}
                </div>
                
                <div className="grid grid-cols-2 gap-4 border-t border-white/20 pt-8">
                  <div className="space-y-2">
                    <div className="text-white/60 text-[12px] font-black uppercase tracking-widest">累计收益总额</div>
                    <div className={`text-2xl font-black tracking-tight ${stats.totalGain >= 0 ? 'text-red-100' : 'text-emerald-100'}`}>
                      {stats.totalGain >= 0 ? '+' : ''}{formatCurrency(stats.totalGain)}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="text-white/60 text-[12px] font-black uppercase tracking-widest">总收益回报率</div>
                    <div className={`text-2xl font-black tracking-tight ${stats.gainPercentage >= 0 ? 'text-red-100' : 'text-emerald-100'}`}>
                      {stats.gainPercentage >= 0 ? '+' : ''}{stats.gainPercentage.toFixed(2)}%
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Split Action Row */}
            <div className="flex gap-3 w-full">
              <button 
                onClick={() => setIsSettingsModalOpen(true)}
                className={`bg-white/5 border-white/5 flex-1 py-3 px-5 rounded-[1.6rem] border backdrop-blur-xl shadow-sm transition-all active:scale-[0.96] text-left group relative overflow-hidden`}
              >
                <div className="flex items-center space-x-3">
                   <div className={`w-9 h-9 rounded-xl ${currentTheme.light} flex items-center justify-center ${currentTheme.text} shadow-inner`}>
                      <Settings2 size={18} />
                   </div>
                   <div className="overflow-hidden">
                      <div className="text-slate-500 text-[8px] font-black uppercase tracking-widest opacity-60 truncate">资产设置</div>
                      <div className={`font-black text-lg tracking-tight`}>
                        <span className="text-slate-400 font-bold text-xs mr-1 opacity-70">初始资金:</span>
                        <span className="text-rose-500">¥{formatCurrency(data.initialCapital)}</span>
                      </div>
                   </div>
                </div>
              </button>

              <button 
                onClick={() => setIsEntryModalOpen(true)}
                className={`${currentTheme.primary} px-6 py-3 rounded-[1.6rem] shadow-xl transition-all active:scale-[0.96] flex items-center justify-center gap-2 group hover:shadow-current/30 flex-none`}
              >
                <div className="bg-white/20 p-1.5 rounded-lg">
                  <Plus size={18} strokeWidth={3} className="text-white" />
                </div>
                <span className="text-white font-black text-sm uppercase tracking-widest">添加最新金额</span>
              </button>
            </div>

            {/* Fund Curve Chart */}
            <div className={`bg-white/5 border-white/5 p-6 rounded-[2.5rem] border backdrop-blur-xl shadow-sm transition-all`}>
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center space-x-2.5">
                  <div className={`w-2 h-2 rounded-full ${currentTheme.primary} animate-pulse shadow-sm`} />
                  <h3 className={`text-[11px] font-black uppercase tracking-[0.2em] text-slate-400`}>资金曲线</h3>
                </div>
              </div>
              
              <div className="h-64 w-full">
                {data.entries.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data.entries}>
                      <defs>
                        <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={currentTheme.chart} stopOpacity={0.5}/>
                          <stop offset="95%" stopColor={currentTheme.chart} stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="6 6" vertical={false} stroke="rgba(255,255,255,0.06)" />
                      <XAxis dataKey="date" hide />
                      <YAxis hide domain={['auto', 'auto']} />
                      <Tooltip 
                        contentStyle={{ 
                          borderRadius: '24px', 
                          border: 'none', 
                          boxShadow: '0 25px 50px -12px rgba(0,0,0,0.6)',
                          backgroundColor: 'rgba(15, 23, 42, 0.98)',
                          backdropFilter: 'blur(30px)',
                          color: '#f1f5f9',
                          padding: '16px'
                        }}
                        itemStyle={{ color: currentTheme.chart, fontWeight: '900', fontSize: '14px' }}
                        labelStyle={{ color: '#94a3b8', fontSize: '10px', marginBottom: '8px', textTransform: 'uppercase', fontWeight: '900', letterSpacing: '0.1em' }}
                        formatter={(value: number) => [`¥${formatCurrency(value)}`, 'NET ASSETS']}
                        labelFormatter={(label) => new Date(label).toLocaleDateString()}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="value" 
                        stroke={currentTheme.chart} 
                        strokeWidth={5}
                        fillOpacity={1} 
                        fill="url(#colorValue)" 
                        animationDuration={1500}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-6">
                    <div className={`p-8 rounded-[2.2rem] ${currentTheme.light} border ${currentTheme.border} shadow-inner`}>
                      <TrendingUp size={48} className="opacity-30" />
                    </div>
                    <p className="text-[10px] font-black uppercase tracking-[0.4em] opacity-40">暂无动态，请点击添加</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'history' && (
          <div className="p-4 space-y-4 animate-in slide-in-from-right-8 duration-500">
            <div className="flex items-center justify-between px-2 mb-2">
              <h2 className={`text-lg font-black tracking-tight text-slate-100`}>资产历史</h2>
              <div className={`px-4 py-1.5 rounded-full ${currentTheme.light} text-[10px] font-black uppercase tracking-widest ${currentTheme.text} border border-white/5`}>
                {data.entries.length} RECORDS
              </div>
            </div>
            <div className="space-y-3.5">
              {[...data.entries].reverse().map((entry, index) => (
                <div key={entry.id} className={`bg-white/5 border-white/5 p-5 rounded-[1.8rem] border backdrop-blur-xl shadow-sm flex justify-between items-center group animate-in slide-in-from-bottom-4 transition-all hover:scale-[1.01]`} style={{ animationDelay: `${index * 30}ms` }}>
                  <div className="flex items-center space-x-5">
                    <div className={`w-12 h-12 rounded-xl ${currentTheme.light} flex items-center justify-center ${currentTheme.text} shadow-inner`}>
                      <Wallet size={20} />
                    </div>
                    <div>
                      <div className={`text-lg font-black tracking-tight text-slate-200`}>¥{formatCurrency(entry.value)}</div>
                      <div className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mt-0.5">{new Date(entry.date).toLocaleDateString()}</div>
                    </div>
                  </div>
                  <button 
                    onClick={() => handleDeleteEntry(entry.id)}
                    className="w-11 h-11 flex items-center justify-center text-rose-500/40 hover:text-rose-500 hover:bg-rose-500/10 rounded-xl transition-all active:scale-90"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              ))}
              {data.entries.length === 0 && (
                <div className="text-center py-24 text-slate-400 opacity-20">
                  <div className="mb-6"><History size={80} className="mx-auto" /></div>
                  <p className="text-[11px] font-black uppercase tracking-[0.6em]">NO DATA</p>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Bottom Nav */}
      <nav className={`fixed bottom-0 left-0 right-0 h-22 z-30 transition-all duration-500 bg-black/50 border-white/5 backdrop-blur-3xl border-t flex justify-around items-center px-10 pb-4`}>
        <button 
          onClick={() => setActiveTab('dashboard')}
          className={`flex flex-col items-center space-y-1.5 transition-all ${activeTab === 'dashboard' ? `${currentTheme.text} scale-110` : 'text-slate-500 opacity-40'}`}
        >
          <div className={`p-2.5 rounded-2xl ${activeTab === 'dashboard' ? currentTheme.accent : 'bg-transparent'}`}>
            <LayoutDashboard size={22} strokeWidth={activeTab === 'dashboard' ? 3 : 2} />
          </div>
          <span className="text-[9px] font-black uppercase tracking-tighter">概览</span>
        </button>
        <button 
          onClick={() => setActiveTab('history')}
          className={`flex flex-col items-center space-y-1.5 transition-all ${activeTab === 'history' ? `${currentTheme.text} scale-110` : 'text-slate-500 opacity-40'}`}
        >
          <div className={`p-2.5 rounded-2xl ${activeTab === 'history' ? currentTheme.accent : 'bg-transparent'}`}>
            <History size={22} strokeWidth={activeTab === 'history' ? 3 : 2} />
          </div>
          <span className="text-[9px] font-black uppercase tracking-tighter">明细</span>
        </button>
      </nav>

      {/* Entry Modal */}
      {isEntryModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center p-0 sm:p-4 animate-in fade-in duration-300">
          <div className="absolute inset-0 bg-black/85 backdrop-blur-md" onClick={() => setIsEntryModalOpen(false)} />
          <div className={`relative bg-[#0f172a] border-white/10 w-full sm:max-w-md rounded-t-[3rem] sm:rounded-[3rem] p-9 shadow-2xl border animate-in slide-in-from-bottom-20 duration-500`}>
            <div className="flex justify-between items-center mb-8">
              <h3 className={`text-2xl font-black tracking-tight text-slate-100`}>添加今日结算</h3>
              <button onClick={() => setIsEntryModalOpen(false)} className="p-2.5 text-slate-500 hover:bg-white/5 rounded-full transition-all"><X size={22} /></button>
            </div>
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.currentTarget);
              handleAddEntry(Number(formData.get('value')), entryDate);
            }} className="space-y-7">
              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">结算金额</label>
                <div className="relative group">
                  <span className={`absolute left-6 top-1/2 -translate-y-1/2 text-2xl font-black transition-colors ${currentTheme.text}`}>¥</span>
                  <input 
                    name="value" type="number" step="0.01" required autoFocus placeholder="0.00"
                    className={`w-full pl-12 pr-7 py-6 bg-white/5 text-white rounded-[1.8rem] border-2 border-transparent focus:border-indigo-500/50 outline-none text-4xl font-black transition-all shadow-inner`}
                  />
                </div>
              </div>
              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">结算日期</label>
                <div className="flex items-center space-x-4">
                  <input 
                    name="date" 
                    type="date" 
                    value={entryDate}
                    onChange={(e) => setEntryDate(e.target.value)}
                    required 
                    className={`flex-1 px-7 py-5 bg-white/5 text-white rounded-[1.8rem] border-2 border-transparent focus:border-indigo-500/50 outline-none font-black transition-all shadow-inner`}
                  />
                  <div className="flex flex-col space-y-1.5">
                    <button type="button" onClick={() => adjustDate(1)} className={`p-2 rounded-xl bg-white/10 text-slate-300 active:scale-90`}><ChevronUp size={18} /></button>
                    <button type="button" onClick={() => adjustDate(-1)} className={`p-2 rounded-xl bg-white/10 text-slate-300 active:scale-90`}><ChevronDown size={18} /></button>
                  </div>
                </div>
              </div>
              <button className={`w-full ${currentTheme.primary} text-white py-6 rounded-[1.8rem] font-black text-lg uppercase tracking-widest shadow-2xl active:scale-95 transition-all mt-4`}>
                确认并添加
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Settings Modal */}
      {isSettingsModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-5 animate-in fade-in duration-300">
          <div className="absolute inset-0 bg-black/85 backdrop-blur-md" onClick={() => setIsSettingsModalOpen(false)} />
          <div className={`relative bg-[#0f172a] border-white/10 w-full max-w-sm rounded-[3rem] p-9 shadow-2xl border animate-in zoom-in-95`}>
            <div className="flex justify-between items-center mb-8">
              <h3 className={`text-2xl font-black tracking-tight text-slate-100`}>资产配置</h3>
              <button onClick={() => setIsSettingsModalOpen(false)} className="p-2.5 text-slate-500"><X size={22} /></button>
            </div>
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.currentTarget);
              handleUpdateInitial(Number(formData.get('initial')));
            }} className="space-y-8">
              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">初始入金资本</label>
                <input 
                  name="initial" type="number" step="0.01" defaultValue={data.initialCapital} required 
                  className={`w-full px-7 py-6 bg-white/5 text-white rounded-[1.8rem] border-2 border-transparent focus:border-indigo-500/50 outline-none text-2xl font-black transition-all shadow-inner`}
                />
              </div>
              <div className={`p-6 rounded-[1.6rem] border bg-amber-950/40 border-amber-900/50 text-amber-500`}>
                <p className="text-[11px] leading-relaxed font-black uppercase tracking-tight">
                  警告: 修改初始资本将导致全量收益数据重算，请确认数据的真实性。
                </p>
              </div>
              <button className={`w-full ${currentTheme.primary} text-white py-6 rounded-[1.8rem] font-black uppercase tracking-widest active:scale-95 transition-all shadow-2xl`}>
                应用核心变更
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Theme Modal */}
      {isThemeModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-5 animate-in fade-in duration-300">
          <div className="absolute inset-0 bg-black/85 backdrop-blur-md" onClick={() => setIsThemeModalOpen(false)} />
          <div className={`relative bg-[#0f172a] border-white/10 w-full max-w-sm rounded-[3rem] p-9 shadow-2xl border animate-in zoom-in-95`}>
            <div className="flex justify-between items-center mb-8">
              <h3 className={`text-2xl font-black tracking-tight text-slate-100`}>皮肤定制</h3>
              <button onClick={() => setIsThemeModalOpen(false)} className="p-2.5 text-slate-500"><X size={22} /></button>
            </div>
            <div className="grid grid-cols-1 gap-4">
              {(Object.keys(THEMES) as AppTheme[]).map((t) => (
                <button
                  key={t}
                  onClick={() => toggleTheme(t)}
                  className={`flex items-center justify-between p-5 rounded-[1.8rem] transition-all active:scale-95 group ${data.theme === t ? 'bg-white/10 border-white/20' : 'bg-white/5 border-transparent hover:bg-white/10'} border`}
                >
                  <div className="flex items-center space-x-5">
                    <div className={`w-12 h-12 rounded-2xl ${THEMES[t].primary} shadow-lg shadow-current/20 flex items-center justify-center text-white`}>
                      {data.theme === t && <Check size={20} strokeWidth={3} />}
                    </div>
                    <div>
                      <div className="text-slate-100 font-black tracking-tight">{THEMES[t].name}</div>
                      <div className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">{t} aesthetic</div>
                    </div>
                  </div>
                  <div className={`w-3 h-3 rounded-full ${THEMES[t].primary} ${data.theme === t ? 'opacity-100' : 'opacity-20 group-hover:opacity-60'}`} />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* About Modal */}
      {isAboutModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-5 animate-in fade-in duration-300">
          <div className="absolute inset-0 bg-black/85 backdrop-blur-md" onClick={() => setIsAboutModalOpen(false)} />
          <div className={`relative bg-[#0f172a] border-white/10 w-full max-w-sm rounded-[3.5rem] p-12 shadow-2xl border animate-in zoom-in-95 text-center`}>
            <button onClick={() => setIsAboutModalOpen(false)} className="absolute top-10 right-10 p-2.5 text-slate-500 hover:rotate-90 transition-transform"><X size={24} /></button>
            <div className={`w-24 h-24 mx-auto rounded-[2rem] ${currentTheme.primary} shadow-2xl flex items-center justify-center text-white mb-8 transform hover:scale-105 transition-all`}>
              <TrendingUp size={48} strokeWidth={3} />
            </div>
            <h3 className={`text-3xl font-black text-slate-100 mb-2`}>InvestTrack Pro</h3>
            <p className="text-slate-500 text-[11px] font-black uppercase tracking-[0.4em] mb-10">{APP_VERSION}</p>
            <div className="space-y-5 text-left">
              <div className={`bg-white/5 border-white/5 p-6 rounded-[1.8rem] flex items-center justify-between border transition-all hover:bg-white/10`}>
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 rounded-xl bg-[#07C160] flex items-center justify-center text-white shadow-2xl">
                    <WeChatIcon size={24} />
                  </div>
                  <div>
                    <span className={`block text-[9px] font-black uppercase tracking-widest text-slate-500 mb-0.5`}>专属客服</span>
                    <span className={`text-base font-black tracking-tight text-slate-200`}>vgacpu</span>
                  </div>
                </div>
                <div className="px-3 py-1.5 rounded-lg bg-white/10 text-[9px] font-black uppercase text-slate-400 select-all cursor-pointer">COPY</div>
              </div>
            </div>
            <div className="mt-12 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] opacity-30">
              © 2024 InvestTrack Studio
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
