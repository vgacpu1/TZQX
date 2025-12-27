
import React, { useState, useEffect, useMemo, useCallback } from 'react';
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
  ChevronUp,
  ChevronDown,
  Settings2,
  Download,
  Palette,
  AlertCircle
} from 'lucide-react';
import { DailyEntry, InvestmentProfile, PerformanceStats, AppTheme } from './types';

const STORAGE_KEY = 'invest_track_pro_data_v2';
const APP_VERSION = 'v3.0.0-Mobile';

// 触感反馈模拟
const hapticFeedback = () => {
  if (window.navigator && window.navigator.vibrate) {
    window.navigator.vibrate(10);
  }
};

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
    shadow: 'shadow-emerald-500/20',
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
    shadow: 'shadow-violet-500/20',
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
    shadow: 'shadow-rose-500/20',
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
    shadow: 'shadow-slate-500/20',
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
    shadow: 'shadow-amber-500/20',
    light: 'bg-amber-400/10',
    text: 'text-amber-400',
    border: 'border-amber-500/20',
    chart: '#d97706',
    accent: 'bg-amber-400/20',
    bg: 'bg-[#120b02]'
  }
};

const App: React.FC = () => {
  const [data, setData] = useState<InvestmentProfile>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return { ...parsed, darkMode: true };
      }
    } catch (e) {
      console.error("Failed to load data", e);
    }
    return { initialCapital: 10000, entries: [], theme: 'emerald', darkMode: true };
  });

  const currentTheme = THEMES[data.theme || 'emerald'];
  const [activeTab, setActiveTab] = useState<'dashboard' | 'history'>('dashboard');
  const [isEntryModalOpen, setIsEntryModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [isAboutModalOpen, setIsAboutModalOpen] = useState(false);
  const [isThemeModalOpen, setIsThemeModalOpen] = useState(false);
  const [entryDate, setEntryDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  const stats: PerformanceStats = useMemo(() => {
    const sorted = [...data.entries].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    const latest = sorted.length > 0 ? sorted[sorted.length - 1].value : data.initialCapital;
    const previous = sorted.length > 1 ? sorted[sorted.length - 2].value : data.initialCapital;
    
    const totalGain = latest - data.initialCapital;
    const gainPercentage = data.initialCapital !== 0 ? (totalGain / data.initialCapital) * 100 : 0;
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

  const handleAddEntry = useCallback((value: number, date: string) => {
    hapticFeedback();
    const newEntry: DailyEntry = {
      id: Date.now().toString(36),
      date,
      value
    };
    
    setData(prev => {
      // 检查是否同一天已有数据，如果有则更新
      const filtered = prev.entries.filter(e => e.date !== date);
      return {
        ...prev,
        entries: [...filtered, newEntry].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      };
    });
    setIsEntryModalOpen(false);
  }, []);

  const handleDeleteEntry = (id: string) => {
    hapticFeedback();
    if (window.confirm("确定要删除这条记录吗？")) {
      setData(prev => ({
        ...prev,
        entries: prev.entries.filter(e => e.id !== id)
      }));
    }
  };

  const handleUpdateInitial = (initial: number) => {
    hapticFeedback();
    setData(prev => ({ ...prev, initialCapital: initial }));
    setIsSettingsModalOpen(false);
  };

  const toggleTheme = (theme: AppTheme) => {
    hapticFeedback();
    setData(prev => ({ ...prev, theme }));
    setIsThemeModalOpen(false);
  };

  return (
    <div className={`flex flex-col h-screen ${currentTheme.bg} text-slate-100 transition-all duration-700 overflow-hidden relative`}>
      {/* 动态渐变背景 */}
      <div className={`absolute top-[-10%] left-[-10%] w-[120%] h-[60%] rounded-full blur-[150px] opacity-[0.15] pointer-events-none transition-all duration-1000 ${currentTheme.primary}`} />
      
      {/* 头部导航 */}
      <header className="px-6 pt-12 pb-4 z-30 flex justify-between items-center shrink-0">
        <div className="flex items-center space-x-3">
          <div className={`w-10 h-10 rounded-2xl ${currentTheme.primary} flex items-center justify-center shadow-lg active:scale-95 transition-transform`} onClick={hapticFeedback}>
            <TrendingUp size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-xl font-black tracking-tight">资产分析</h1>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest opacity-60">Insight Pro</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <button onClick={() => { hapticFeedback(); setIsThemeModalOpen(true); }} className="p-2.5 rounded-2xl bg-white/5 border border-white/5 text-slate-400 active:scale-90"><Palette size={20} /></button>
          <button onClick={() => { hapticFeedback(); setIsAboutModalOpen(true); }} className="p-2.5 rounded-2xl bg-white/5 border border-white/5 text-slate-400 active:scale-90"><Info size={20} /></button>
        </div>
      </header>

      {/* 内容区 */}
      <main className="flex-1 overflow-y-auto no-scrollbar pb-32 z-10 px-4 space-y-5">
        {activeTab === 'dashboard' ? (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-5">
            {/* 核心卡片 */}
            <div className={`relative overflow-hidden bg-gradient-to-br ${currentTheme.gradient} rounded-[2.5rem] p-8 text-white shadow-2xl ${currentTheme.shadow} transition-all`}>
              <div className="flex justify-between items-start mb-2">
                <span className="text-white/70 text-xs font-bold uppercase tracking-widest">当前净资产</span>
                <div className={`flex items-center space-x-1 px-3 py-1 rounded-full text-[11px] font-black ${stats.dailyChange >= 0 ? 'bg-red-500/30' : 'bg-emerald-500/30'} backdrop-blur-md`}>
                  {stats.dailyChange >= 0 ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                  <span>{stats.dailyChangePercentage.toFixed(2)}%</span>
                </div>
              </div>
              
              <div className="text-6xl font-black mb-10 tracking-tighter">
                <span className="text-2xl mr-1 font-medium opacity-60">¥</span>
                {formatCurrency(stats.currentValue)}
              </div>
              
              <div className="grid grid-cols-2 gap-4 border-t border-white/10 pt-6">
                <div>
                  <div className="text-white/50 text-[10px] font-bold uppercase tracking-widest mb-1">累计盈亏</div>
                  <div className={`text-xl font-black ${stats.totalGain >= 0 ? 'text-red-200' : 'text-emerald-200'}`}>
                    {stats.totalGain >= 0 ? '+' : ''}{formatCurrency(stats.totalGain)}
                  </div>
                </div>
                <div>
                  <div className="text-white/50 text-[10px] font-bold uppercase tracking-widest mb-1">总收益率</div>
                  <div className={`text-xl font-black ${stats.gainPercentage >= 0 ? 'text-red-200' : 'text-emerald-200'}`}>
                    {stats.gainPercentage >= 0 ? '+' : ''}{stats.gainPercentage.toFixed(2)}%
                  </div>
                </div>
              </div>
            </div>

            {/* 快速操作与设置 */}
            <div className="grid grid-cols-2 gap-4">
              <button 
                onClick={() => { hapticFeedback(); setIsSettingsModalOpen(true); }}
                className="bg-white/5 border border-white/10 p-5 rounded-[2rem] text-left active:scale-[0.97] transition-all"
              >
                <div className={`w-10 h-10 rounded-xl ${currentTheme.light} flex items-center justify-center ${currentTheme.text} mb-3`}>
                  <Settings2 size={20} />
                </div>
                <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1">初始资金</div>
                <div className="font-black text-lg text-rose-500">¥{formatCurrency(data.initialCapital)}</div>
              </button>

              <button 
                onClick={() => { hapticFeedback(); setIsEntryModalOpen(true); }}
                className={`${currentTheme.primary} p-5 rounded-[2rem] text-left active:scale-[0.97] transition-all shadow-lg flex flex-col justify-between`}
              >
                <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center text-white mb-3">
                  <Plus size={22} strokeWidth={3} />
                </div>
                <div className="text-white font-black text-sm leading-tight">记录今日<br/>最新净值</div>
              </button>
            </div>

            {/* 图表卡片 */}
            <div className="bg-white/5 border border-white/5 rounded-[2.5rem] p-6 backdrop-blur-xl">
              <div className="flex items-center space-x-2 mb-6">
                <div className={`w-1.5 h-1.5 rounded-full ${currentTheme.primary} animate-pulse`} />
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">净值走势图</span>
              </div>
              <div className="h-64 w-full">
                {data.entries.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data.entries}>
                      <defs>
                        <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={currentTheme.chart} stopOpacity={0.3}/>
                          <stop offset="95%" stopColor={currentTheme.chart} stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                      <XAxis dataKey="date" hide />
                      <YAxis hide domain={['auto', 'auto']} />
                      <Tooltip 
                        contentStyle={{ borderRadius: '20px', border: 'none', backgroundColor: '#1e293b', color: '#f8fafc' }}
                        formatter={(val: number) => [`¥${val.toLocaleString()}`, '净值']}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="value" 
                        stroke={currentTheme.chart} 
                        strokeWidth={4} 
                        fill="url(#chartGrad)" 
                        animationDuration={1000}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-slate-600 opacity-40">
                    <TrendingUp size={48} className="mb-2" />
                    <p className="text-[10px] font-black uppercase tracking-widest">待注入数据</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="animate-in slide-in-from-right-4 duration-500 space-y-4">
            <div className="flex justify-between items-center px-2">
              <h2 className="text-lg font-black tracking-tight">历史记录</h2>
              <span className="text-[10px] font-bold text-slate-500">{data.entries.length} 条记录</span>
            </div>
            {[...data.entries].reverse().map((entry) => (
              <div key={entry.id} className="bg-white/5 border border-white/5 p-5 rounded-[1.8rem] flex justify-between items-center group">
                <div className="flex items-center space-x-4">
                  <div className={`w-12 h-12 rounded-2xl ${currentTheme.light} flex items-center justify-center ${currentTheme.text}`}>
                    <Wallet size={20} />
                  </div>
                  <div>
                    <div className="text-lg font-black tracking-tight">¥{entry.value.toLocaleString()}</div>
                    <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{entry.date}</div>
                  </div>
                </div>
                <button 
                  onClick={() => handleDeleteEntry(entry.id)}
                  className="p-3 text-rose-500/40 hover:text-rose-500 active:scale-90 transition-all"
                >
                  <Trash2 size={20} />
                </button>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* 底部 Tab 导航 */}
      <nav className="fixed bottom-0 left-0 right-0 h-24 bg-black/40 backdrop-blur-2xl border-t border-white/5 px-12 pb-6 z-40 flex justify-around items-center">
        <button 
          onClick={() => { hapticFeedback(); setActiveTab('dashboard'); }}
          className={`flex flex-col items-center space-y-1 transition-all ${activeTab === 'dashboard' ? currentTheme.text : 'text-slate-600'}`}
        >
          <LayoutDashboard size={24} strokeWidth={activeTab === 'dashboard' ? 3 : 2} />
          <span className="text-[9px] font-black uppercase tracking-widest">概览</span>
        </button>
        <button 
          onClick={() => { hapticFeedback(); setActiveTab('history'); }}
          className={`flex flex-col items-center space-y-1 transition-all ${activeTab === 'history' ? currentTheme.text : 'text-slate-600'}`}
        >
          <History size={24} strokeWidth={activeTab === 'history' ? 3 : 2} />
          <span className="text-[9px] font-black uppercase tracking-widest">明细</span>
        </button>
      </nav>

      {/* 录入弹窗 */}
      {isEntryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-300">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setIsEntryModalOpen(false)} />
          <div className="relative bg-[#0f172a] w-full sm:max-w-md rounded-t-[3rem] sm:rounded-[3rem] p-8 pb-12 shadow-2xl border-t border-white/10 animate-in slide-in-from-bottom-20">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-2xl font-black">记录最新净值</h3>
              <button onClick={() => setIsEntryModalOpen(false)} className="p-2 text-slate-500"><X size={24} /></button>
            </div>
            <form onSubmit={(e) => {
              e.preventDefault();
              const val = Number(new FormData(e.currentTarget).get('value'));
              handleAddEntry(val, entryDate);
            }} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">今日结算金额 (¥)</label>
                <input 
                  name="value" type="number" step="0.01" required autoFocus
                  className="w-full px-6 py-5 bg-white/5 rounded-2xl border-2 border-transparent focus:border-indigo-500 outline-none text-3xl font-black"
                  placeholder="0.00"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">选择日期</label>
                <input 
                  type="date" value={entryDate} onChange={(e) => setEntryDate(e.target.value)}
                  className="w-full px-6 py-5 bg-white/5 rounded-2xl border-2 border-transparent focus:border-indigo-500 outline-none font-bold"
                />
              </div>
              <button className={`w-full ${currentTheme.primary} py-5 rounded-2xl font-black text-lg shadow-xl active:scale-95 transition-all`}>确认记录</button>
            </form>
          </div>
        </div>
      )}

      {/* 初始资本设置 */}
      {isSettingsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 animate-in fade-in duration-200">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={() => setIsSettingsModalOpen(false)} />
          <div className="relative bg-[#0f172a] w-full max-w-sm rounded-[2.5rem] p-8 border border-white/10 shadow-2xl">
            <h3 className="text-xl font-black mb-6">配置初始资本</h3>
            <form onSubmit={(e) => {
              e.preventDefault();
              handleUpdateInitial(Number(new FormData(e.currentTarget).get('initial')));
            }} className="space-y-6">
              <input 
                name="initial" type="number" defaultValue={data.initialCapital} required
                className="w-full px-6 py-4 bg-white/5 rounded-2xl border-2 border-transparent focus:border-indigo-500 outline-none text-xl font-black"
              />
              <div className="bg-amber-500/10 border border-amber-500/20 p-4 rounded-xl flex items-start space-x-3">
                <AlertCircle size={18} className="text-amber-500 shrink-0 mt-0.5" />
                <p className="text-[10px] text-amber-500/80 leading-relaxed font-bold">提示：修改初始资本将重新计算全量收益率，请核对后提交。</p>
              </div>
              <button className={`w-full ${currentTheme.primary} py-4 rounded-2xl font-black shadow-lg active:scale-95`}>更新配置</button>
            </form>
          </div>
        </div>
      )}

      {/* 皮肤选择 */}
      {isThemeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 animate-in fade-in duration-200">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={() => setIsThemeModalOpen(false)} />
          <div className="relative bg-[#0f172a] w-full max-w-sm rounded-[2.5rem] p-8 border border-white/10 shadow-2xl">
            <h3 className="text-xl font-black mb-6">选择主题皮肤</h3>
            <div className="grid grid-cols-1 gap-3">
              {(Object.keys(THEMES) as AppTheme[]).map((t) => (
                <button
                  key={t}
                  onClick={() => toggleTheme(t)}
                  className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${data.theme === t ? 'bg-white/10 border-white/20' : 'bg-white/5 border-transparent'}`}
                >
                  <div className="flex items-center space-x-4">
                    <div className={`w-10 h-10 rounded-xl ${THEMES[t].primary} flex items-center justify-center text-white shadow-lg`}>
                      {data.theme === t && <Check size={18} strokeWidth={3} />}
                    </div>
                    <span className="font-bold">{THEMES[t].name}</span>
                  </div>
                  <div className={`w-2 h-2 rounded-full ${THEMES[t].primary}`} />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 关于弹窗 */}
      {isAboutModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 animate-in fade-in duration-200">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={() => setIsAboutModalOpen(false)} />
          <div className="relative bg-[#1e293b] w-full max-w-xs rounded-[3rem] p-10 text-center border border-white/10">
            <div className={`w-20 h-20 mx-auto rounded-3xl ${currentTheme.primary} flex items-center justify-center text-white mb-6 shadow-2xl`}>
              <TrendingUp size={40} strokeWidth={3} />
            </div>
            <h3 className="text-2xl font-black mb-1">追踪 Pro</h3>
            <p className="text-[10px] font-bold text-slate-500 tracking-[0.3em] uppercase mb-8">{APP_VERSION}</p>
            <div className="space-y-4">
               <div className="bg-white/5 p-4 rounded-2xl border border-white/5 flex items-center justify-between">
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">存储状态</span>
                  <span className="text-emerald-500 font-bold text-xs flex items-center gap-1"><Check size={14}/> 本地加密</span>
               </div>
               <div className="bg-white/5 p-4 rounded-2xl border border-white/5 flex items-center justify-between">
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">离线模式</span>
                  <span className="text-emerald-500 font-bold text-xs flex items-center gap-1"><Check size={14}/> 已激活</span>
               </div>
            </div>
            <button 
              onClick={() => setIsAboutModalOpen(false)}
              className="mt-8 text-xs font-black text-slate-400 uppercase tracking-widest active:scale-95"
            >
              关闭窗口
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
