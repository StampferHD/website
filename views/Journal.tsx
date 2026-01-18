import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useTrading } from '../store/TradingContext';
import { translations } from '../translations';
import { 
  Plus, X, BarChart3, List as ListIcon, Calendar as CalendarIcon, 
  Lock, Zap, Check, ImageIcon, AlertCircle, ArrowUpRight, 
  ArrowDownRight, Search, ArrowRight, Info, ChevronRight, LayoutGrid,
  TrendingUp, TrendingDown, RefreshCcw, Target, ChevronLeft, Trash2, Camera
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trade } from '../types';

const ASSETS = {
  Forex: ['EURUSD', 'GBPUSD', 'USDJPY'],
  Index: ['NAS100', 'US30', 'DAX40'],
  Crypto: ['BTCUSD', 'ETHUSD', 'SOLUSD'],
  Metals: ['XAUUSD', 'XAGUSD', 'XPTUSD']
};

const THEME_COLORS = {
  win: {
    main: '#16C784',
    dark: '#0E9F6E',
    light: '#ECFDF3'
  },
  lose: {
    main: '#FF3B30', 
    dark: '#D70015',
    light: '#FFEBEE'
  }
};

const Journal: React.FC = () => {
  const { state, addTrade } = useTrading();
  const t = translations[state.user.language] || translations.en;
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [isAdding, setIsAdding] = useState(false);
  const [selectedTrade, setSelectedTrade] = useState<Trade | null>(null);
  const [isSearchingAsset, setIsSearchingAsset] = useState(false);

  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());

  const activeAccount = useMemo(() => {
    return state.accounts.find(a => a.id === state.activeAccountId);
  }, [state.accounts, state.activeAccountId]);

  const accountTrades = useMemo(() => {
    return state.trades.filter(t => t.accountId === state.activeAccountId);
  }, [state.trades, state.activeAccountId]);

  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);

  const [formData, setFormData] = useState({
    result: 'WIN' as 'WIN' | 'LOSE',
    market: 'Forex' as 'Forex' | 'Index' | 'Crypto' | 'Metals',
    symbol: 'EURUSD',
    type: 'Long' as 'Long' | 'Short',
    profitInput: '',
    percentage: 0,
    date: todayStr,
    positivesText: '',
    negativesText: '',
    improveText: '',
    image: null as string | null,
    customSymbol: null as string | null
  });

  const todayPnL = useMemo(() => {
    return accountTrades
      .filter(t => t.date === todayStr)
      .reduce((sum, t) => sum + t.profit, 0);
  }, [accountTrades, todayStr]);

  const todayPercent = useMemo(() => {
    const balance = activeAccount?.initialBalance || 160000;
    return (todayPnL / balance) * 100;
  }, [todayPnL, activeAccount]);

  useEffect(() => {
    const balance = activeAccount?.initialBalance || 160000;
    const profitValue = parseFloat(formData.profitInput) || 0;
    const calculatedPercentage = (profitValue / balance) * 100;
    setFormData(prev => ({ ...prev, percentage: calculatedPercentage }));
  }, [formData.profitInput, activeAccount]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (state.user.isDemo) return;
    if (!formData.symbol || !formData.profitInput || !formData.result) return;

    const finalProfit = parseFloat(formData.profitInput) * (formData.result === 'WIN' ? 1 : -1);

    addTrade({
      date: formData.date,
      symbol: formData.symbol,
      market: formData.market === 'Index' ? 'Index' : (formData.market as any),
      type: formData.type,
      result: formData.result,
      profit: finalProfit,
      percentage: formData.percentage,
      chartImage: formData.image || undefined,
      signals: [],
      ratings: {
        positives: formData.positivesText ? [formData.positivesText] : [],
        negatives: formData.negativesText ? [formData.negativesText] : []
      },
      notes: {
        perfect: '',
        good: '',
        wrong: '',
        improve: formData.improveText
      }
    });

    setIsAdding(false);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      result: 'WIN',
      market: 'Forex',
      symbol: 'EURUSD',
      type: 'Long',
      profitInput: '',
      percentage: 0,
      date: todayStr,
      positivesText: '',
      negativesText: '',
      improveText: '',
      image: null,
      customSymbol: null
    });
    setIsSearchingAsset(false);
  };

  const fileInputRef = useRef<HTMLInputElement>(null);
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setFormData(prev => ({ ...prev, image: reader.result as string }));
      reader.readAsDataURL(file);
    }
  };

  const currentTop3 = useMemo(() => {
    return ASSETS[formData.market] || [];
  }, [formData.market]);

  const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = (year: number, month: number) => {
    const day = new Date(year, month, 1).getDay();
    return day === 0 ? 6 : day - 1; 
  };

  const calendarDays = useMemo(() => {
    const days = [];
    const totalDays = daysInMonth(currentYear, currentMonth);
    const firstDay = firstDayOfMonth(currentYear, currentMonth);

    for (let i = 0; i < firstDay; i++) {
      days.push(null);
    }

    for (let i = 1; i <= totalDays; i++) {
      const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
      const dayTrades = accountTrades.filter(t => t.date === dateStr);
      const dayPnL = dayTrades.reduce((sum, t) => sum + t.profit, 0);
      days.push({ day: i, date: dateStr, profit: dayPnL, trades: dayTrades });
    }
    return days;
  }, [currentYear, currentMonth, accountTrades]);

  const changeMonth = (offset: number) => {
    let nextMonth = currentMonth + offset;
    let nextYear = currentYear;
    if (nextMonth < 0) {
      nextMonth = 11;
      nextYear--;
    } else if (nextMonth > 11) {
      nextMonth = 0;
      nextYear++;
    }
    setCurrentMonth(nextMonth);
    setCurrentYear(nextYear);
  };

  const monthNames = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];

  return (
    <div className="flex flex-col h-full max-w-7xl mx-auto animate-in fade-in duration-700 relative pb-10">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 px-2 gap-4 shrink-0 relative z-10">
        <div className="space-y-1">
          <h1 className="text-3xl font-black text-white tracking-tighter uppercase italic leading-none text-glow-cyan">{t.journal}</h1>
          <p className="text-zinc-600 text-[10px] font-black uppercase tracking-[0.4em] ml-0.5">Terminal Performance Protocol</p>
        </div>

        <div className="flex items-center gap-4">
          <div className="bg-zinc-950 p-1 rounded-2xl flex border border-zinc-900 shadow-glow-white">
            <button onClick={() => setViewMode('list')} className={`flex items-center gap-2 px-6 py-2 rounded-xl text-[10px] font-black uppercase italic transition-all ${viewMode === 'list' ? 'bg-zinc-800 text-white shadow-glow-cyan border border-zinc-700' : 'text-zinc-500 hover:text-zinc-300'}`}>
              <ListIcon size={14} /> {t.list}
            </button>
            <button onClick={() => setViewMode('calendar')} className={`flex items-center gap-2 px-6 py-2 rounded-xl text-[10px] font-black uppercase italic transition-all ${viewMode === 'calendar' ? 'bg-zinc-800 text-white shadow-glow-cyan border border-zinc-700' : 'text-zinc-500 hover:text-zinc-300'}`}>
              <CalendarIcon size={14} /> {t.calendar}
            </button>
          </div>
          <button 
            disabled={state.user.isDemo}
            onClick={() => setIsAdding(true)} 
            className={`px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest active:scale-95 transition-all italic flex items-center gap-2 ${state.user.isDemo ? 'bg-zinc-900 text-zinc-700 cursor-not-allowed border border-zinc-800' : 'bg-white hover:bg-zinc-100 text-zinc-950 shadow-glow-white animate-pulse-glow'}`}
          >
            {state.user.isDemo ? <Lock size={14} /> : <Plus size={16} strokeWidth={4} />} {t.newTrade}
          </button>
        </div>
      </div>

      <div className="flex-1 min-h-0 relative z-10 px-2 overflow-y-auto no-scrollbar">
        {viewMode === 'list' ? (
          accountTrades.length > 0 ? (
            <div className="space-y-4">
              {accountTrades.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(trade => (
                <TradeCard key={trade.id} trade={trade} onClick={() => setSelectedTrade(trade)} lang={t} />
              ))}
            </div>
          ) : (
            <div className="py-32 flex flex-col items-center justify-center text-zinc-800 opacity-20">
               <BarChart3 size={64} className="animate-bounce" />
               <span className="text-xs font-black uppercase tracking-widest mt-4">No Protocol Captured</span>
            </div>
          )
        ) : (
          <div className="bg-zinc-900/20 border border-zinc-800/60 rounded-[2.5rem] p-8 flex flex-col gap-8 shadow-2xl backdrop-blur-md">
            <div className="flex items-center justify-between px-2">
              <div className="flex items-center gap-4">
                <h2 className="text-2xl font-black italic uppercase text-white tracking-tighter leading-none">{monthNames[currentMonth]} {currentYear}</h2>
              </div>
              <div className="flex bg-zinc-950 p-1 rounded-xl border border-zinc-900 shadow-glow-white">
                <button onClick={() => changeMonth(-1)} className="p-2 text-zinc-500 hover:text-white transition-colors"><ChevronLeft size={20}/></button>
                <div className="w-[1px] h-6 bg-zinc-800 my-auto" />
                <button onClick={() => changeMonth(1)} className="p-2 text-zinc-500 hover:text-white transition-colors"><ChevronRight size={20}/></button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-2">
              {['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map(day => (
                <div key={day} className="text-center text-[9px] font-black uppercase tracking-[0.3em] text-zinc-600 mb-2">{day}</div>
              ))}
              
              {calendarDays.map((item, idx) => (
                <div 
                  key={idx} 
                  className={`relative min-h-[100px] rounded-2xl border transition-all flex flex-col p-3 ${
                    !item ? 'bg-transparent border-transparent' : 
                    'bg-zinc-950/40 border-zinc-900 hover:border-zinc-700'
                  }`}
                >
                  {item && (
                    <>
                      <span className="text-[10px] font-black text-zinc-700 uppercase italic mb-auto">{item.day}</span>
                      {item.profit !== 0 && (
                        <div 
                          style={{ 
                            backgroundColor: item.profit > 0 ? 'rgba(22, 199, 132, 0.1)' : 'rgba(255, 59, 48, 0.1)', 
                            color: item.profit > 0 ? '#16C784' : THEME_COLORS.lose.main,
                            borderColor: item.profit > 0 ? 'rgba(22, 199, 132, 0.2)' : 'rgba(255, 59, 48, 0.2)' 
                          }}
                          className={`mt-2 px-2 py-1 rounded-lg text-[10px] font-black italic tracking-tighter text-center shadow-inner border`}
                        >
                          {item.profit > 0 ? '+' : ''}{item.profit.toLocaleString()} {activeAccount?.currency}
                        </div>
                      )}
                      {item.trades.length > 0 && (
                        <div className="mt-1 text-[7px] font-black text-zinc-700 uppercase tracking-widest text-center">
                          {item.trades.length} Trades
                        </div>
                      )}
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <AnimatePresence>
        {isAdding && (
          <div className="fixed inset-0 z-[500] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsAdding(false)} className="absolute inset-0 bg-black/98 backdrop-blur-sm" />
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 10 }} 
              animate={{ opacity: 1, scale: 1, y: 0 }} 
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className={`relative w-full max-w-xl bg-[#08080a] border-2 rounded-[2rem] shadow-3xl overflow-hidden flex flex-col transition-all duration-500 ${formData.result === 'WIN' ? 'border-[#16C784]/60 shadow-glow-emerald-lg' : 'border-[#FF3B30]/60 shadow-glow-rose-lg'}`}
            >
              <header className="px-6 py-4 flex items-center justify-between border-b border-white/5 bg-zinc-950 shrink-0">
                <div className="flex items-center gap-3">
                  <div 
                    style={{ backgroundColor: formData.result === 'WIN' ? THEME_COLORS.win.main : THEME_COLORS.lose.main }}
                    className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all shadow-xl ${formData.result === 'WIN' ? 'shadow-glow-emerald' : 'shadow-glow-rose'}`}
                  >
                     <Zap size={16} strokeWidth={3} className="text-zinc-950" />
                  </div>
                  <div>
                    <h2 className="text-[11px] font-black italic text-white uppercase tracking-tighter leading-none">Fast Commit Terminal</h2>
                    <span className="text-[8px] font-bold text-zinc-600 uppercase tracking-widest italic">Protocol ID: {Math.random().toString(36).substr(2, 5).toUpperCase()}</span>
                  </div>
                </div>
                
                <div className="flex bg-zinc-900 p-0.5 rounded-xl border border-zinc-800">
                  <button 
                    type="button" 
                    onClick={() => setFormData({...formData, result: 'WIN'})} 
                    className={`px-5 py-2 rounded-lg text-[9px] font-black uppercase italic transition-all ${formData.result === 'WIN' ? 'bg-[#16C784] text-zinc-950 shadow-glow-emerald' : 'text-zinc-600 hover:text-zinc-400'}`}
                  >
                    WIN
                  </button>
                  <button 
                    type="button" 
                    onClick={() => setFormData({...formData, result: 'LOSE'})} 
                    className={`px-5 py-2 rounded-lg text-[9px] font-black uppercase italic transition-all ${formData.result === 'LOSE' ? 'bg-[#FF3B30] text-zinc-950 shadow-glow-rose' : 'text-zinc-600 hover:text-zinc-400'}`}
                  >
                    LOSE
                  </button>
                </div>
              </header>

              <main className="flex-1 overflow-y-auto no-scrollbar p-6">
                <form onSubmit={handleSubmit} className="space-y-6">
                  
                  {/* PRICE INPUT */}
                  <div 
                    style={{ 
                      backgroundColor: formData.result === 'WIN' ? 'rgba(22, 199, 132, 0.08)' : 'rgba(255, 59, 48, 0.08)',
                      borderColor: formData.result === 'WIN' ? '#16C784' : '#FF3B30'
                    }}
                    className={`p-6 rounded-[2rem] border-2 flex items-center justify-between gap-6 transition-all duration-500 shadow-inner`}
                  >
                    <div className="flex-1 space-y-1">
                       <label className="text-[9px] font-black uppercase tracking-widest italic block text-zinc-500 leading-tight">Net Profit/Loss ({activeAccount?.currency})</label>
                       <div className="flex items-center gap-2">
                         <span className={`text-4xl font-black italic leading-none ${formData.result === 'WIN' ? 'text-[#16C784]' : 'text-[#FF3B30]'}`}>
                            {formData.result === 'WIN' ? '+' : '-'}
                         </span>
                         <input 
                           autoFocus
                           type="number" 
                           step="0.01" 
                           value={formData.profitInput} 
                           onChange={e => setFormData({...formData, profitInput: e.target.value})} 
                           className={`w-full bg-transparent text-5xl font-black italic outline-none placeholder:text-zinc-800 leading-none ${formData.result === 'WIN' ? 'text-[#16C784]' : 'text-[#FF3B30]'}`} 
                           placeholder="0.00" 
                         />
                       </div>
                    </div>
                    <div className="text-right border-l border-zinc-800/50 pl-6">
                       <span className="text-[9px] font-black uppercase italic block mb-1 text-zinc-600 leading-tight">ROI %</span>
                       <span className={`text-3xl font-black italic tracking-tighter leading-none ${formData.result === 'WIN' ? 'text-[#16C784]' : 'text-[#FF3B30]'}`}>
                         {formData.percentage.toFixed(2)}%
                       </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-3">
                       <label className="text-[8px] font-black text-zinc-600 uppercase tracking-widest italic flex items-center gap-1.5"><LayoutGrid size={10}/> Market Terminal</label>
                       <div className="flex bg-zinc-950 p-1 rounded-xl border border-zinc-900 shadow-glow-white">
                          {(['Forex', 'Index', 'Crypto', 'Metals'] as const).map(m => (
                            <button 
                              key={m} 
                              type="button" 
                              onClick={() => setFormData({...formData, market: m, symbol: ASSETS[m][0], customSymbol: null})} 
                              className={`flex-1 py-2 rounded-lg text-[9px] font-black uppercase italic tracking-wider transition-all ${formData.market === m ? 'bg-zinc-800 text-cyan-400 border border-zinc-700 shadow-glow-cyan' : 'text-zinc-600 hover:text-zinc-500'}`}
                            >
                               {m}
                            </button>
                          ))}
                       </div>
                    </div>
                    
                    <div className="space-y-3">
                       <label className="text-[8px] font-black text-zinc-600 uppercase tracking-widest italic flex items-center gap-1.5"><Target size={10}/> {t.symbol}</label>
                       <div className="grid grid-cols-4 gap-1.5">
                          {currentTop3.map(s => (
                            <button 
                              key={s} 
                              type="button" 
                              onClick={() => setFormData({...formData, symbol: s})} 
                              className={`py-2 rounded-lg border text-[9px] font-black uppercase italic transition-all ${formData.symbol === s ? 'bg-white text-zinc-950 border-white shadow-glow-white' : 'bg-zinc-950 border-zinc-900 text-zinc-600 hover:border-zinc-800'}`}
                            >
                              {s}
                            </button>
                          ))}
                          <div className="relative">
                            <button 
                              type="button" 
                              onClick={() => setIsSearchingAsset(!isSearchingAsset)} 
                              className={`w-full py-2 rounded-lg border flex items-center justify-center transition-all ${
                                 (formData.customSymbol && formData.symbol === formData.customSymbol) 
                                 ? 'bg-white text-zinc-950 border-white shadow-glow-white' 
                                 : 'bg-zinc-950 border-dashed border-zinc-800 text-cyan-500 hover:border-cyan-400'
                              }`}
                            >
                              {formData.customSymbol && formData.symbol === formData.customSymbol ? (
                                 <span className="text-[8px] font-black uppercase italic truncate px-1">{formData.customSymbol}</span>
                              ) : (
                                 <Plus size={14} strokeWidth={3} />
                              )}
                            </button>
                          </div>
                       </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <label className="text-[8px] font-black text-zinc-600 uppercase tracking-widest italic block">Session Feedback Loop</label>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div className="space-y-1.5">
                         <label className="text-[8px] font-black text-[#16C784] uppercase tracking-widest italic flex items-center gap-1.5"><Check size={10} strokeWidth={4}/> {t.good}</label>
                         <textarea 
                           rows={2} 
                           value={formData.positivesText} 
                           onChange={e => setFormData({...formData, positivesText: e.target.value})} 
                           className="w-full bg-zinc-950 border border-zinc-900 rounded-xl px-4 py-2.5 text-[10px] font-bold text-zinc-200 italic outline-none focus:border-[#16C784]/40 focus:shadow-glow-emerald transition-all shadow-inner resize-none" 
                           placeholder="Edge execution..." 
                         />
                      </div>
                      <div className="space-y-1.5">
                         <label className="text-[8px] font-black text-[#FF3B30] uppercase tracking-widest italic flex items-center gap-1.5"><X size={10} strokeWidth={4}/> {t.bad}</label>
                         <textarea 
                           rows={2} 
                           value={formData.negativesText} 
                           onChange={e => setFormData({...formData, negativesText: e.target.value})} 
                           className="w-full bg-zinc-950 border border-zinc-900 rounded-xl px-4 py-2.5 text-[10px] font-bold text-zinc-200 italic outline-none focus:border-[#FF3B30]/40 focus:shadow-glow-rose transition-all shadow-inner resize-none" 
                           placeholder="Failure reason..." 
                         />
                      </div>
                      <div className="space-y-1.5">
                         <label className="text-[8px] font-black text-cyan-400 uppercase tracking-widest italic flex items-center gap-1.5"><RefreshCcw size={10} strokeWidth={4}/> {t.improve}</label>
                         <textarea 
                           rows={2} 
                           value={formData.improveText} 
                           onChange={e => setFormData({...formData, improveText: e.target.value})} 
                           className="w-full bg-zinc-950 border border-zinc-900 rounded-xl px-4 py-2.5 text-[10px] font-bold text-zinc-200 italic outline-none focus:border-cyan-500/40 focus:shadow-glow-cyan transition-all shadow-inner resize-none" 
                           placeholder="Strategic adjustment..." 
                         />
                      </div>
                    </div>
                    
                    {/* IMAGE UPLOAD MODULE */}
                    <div className="space-y-3 pt-2">
                       <label className="text-[8px] font-black text-zinc-600 uppercase tracking-widest italic flex items-center gap-1.5"><ImageIcon size={10}/> Visual Protocol (Chart Evidence)</label>
                       
                       <input 
                         type="file" 
                         ref={fileInputRef} 
                         className="hidden" 
                         accept="image/*" 
                         onChange={handleImageUpload} 
                       />

                       {!formData.image ? (
                         <button 
                           type="button"
                           onClick={() => fileInputRef.current?.click()}
                           className="w-full py-8 border-2 border-dashed border-zinc-900 rounded-[2rem] bg-zinc-950/40 hover:bg-zinc-900 hover:border-zinc-800 transition-all flex flex-col items-center justify-center gap-2 group"
                         >
                           <Camera size={24} className="text-zinc-800 group-hover:text-cyan-500 transition-colors" />
                           <span className="text-[9px] font-black text-zinc-800 uppercase italic tracking-widest group-hover:text-zinc-600">Attach Signal Capture</span>
                         </button>
                       ) : (
                         <div className="relative group rounded-[2rem] overflow-hidden border border-zinc-800 bg-zinc-950 aspect-video">
                            <img src={formData.image} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity" />
                            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/60">
                               <button 
                                 type="button" 
                                 onClick={() => setFormData({...formData, image: null})} 
                                 className="bg-rose-500 text-white p-3 rounded-2xl shadow-glow-rose hover:scale-110 active:scale-95 transition-all"
                               >
                                 <Trash2 size={20} />
                               </button>
                            </div>
                         </div>
                       )}
                    </div>
                  </div>

                  <button 
                    type="submit" 
                    style={{ backgroundColor: formData.result === 'WIN' ? THEME_COLORS.win.main : THEME_COLORS.lose.main }}
                    className={`w-full py-4 rounded-2xl text-[12px] font-black text-zinc-950 uppercase tracking-[0.3em] shadow-3xl active:scale-95 transition-all italic flex items-center justify-center gap-3 animate-pulse-glow ${
                      formData.result === 'WIN' ? 'shadow-glow-emerald' : 'shadow-glow-rose'
                    }`}
                  >
                    COMMIT PROTOCOL <ArrowRight size={18} strokeWidth={3} />
                  </button>
                </form>
              </main>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedTrade && (
          <div className="fixed inset-0 z-[600] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }} 
              onClick={() => setSelectedTrade(null)} 
              className="absolute inset-0 bg-black/95 backdrop-blur-md" 
            />
            
            <motion.div 
              initial={{ scale: 0.97, opacity: 0, y: 10 }} 
              animate={{ scale: 1, opacity: 1, y: 0 }} 
              exit={{ scale: 0.97, opacity: 0, y: 10 }}
              transition={{ type: 'spring', damping: 30, stiffness: 400 }}
              className={`bg-[#0c0c0e] border-2 rounded-[3.5rem] w-full max-w-4xl p-0 shadow-3xl relative overflow-hidden max-h-[90vh] flex flex-col will-change-transform ${selectedTrade.result === 'WIN' ? 'border-[#16C784]/30 shadow-glow-emerald-lg' : 'border-[#FF3B30]/30 shadow-glow-rose-lg'}`}
            >
               <div 
                 style={{ backgroundColor: selectedTrade.result === 'WIN' ? '#16C784' : '#FF3B30' }}
                 className="h-3 w-full" 
               />
               <button onClick={() => setSelectedTrade(null)} className="absolute top-10 right-10 text-zinc-700 hover:text-white z-10 p-2"><X size={36} /></button>
               
               <div className="flex-1 overflow-y-auto p-12 space-y-12 no-scrollbar">
                  <div className="flex items-center justify-between">
                    <div className="space-y-2">
                      <span className="text-[12px] font-black text-cyan-500 uppercase tracking-[0.5em] italic block text-glow-cyan">{selectedTrade.market} TERMINAL PROTOCOL</span>
                      <h3 className="text-7xl font-black text-white italic uppercase tracking-tighter leading-none">{selectedTrade.symbol}</h3>
                      <div className="flex items-center gap-4 mt-2">
                        <span className="text-[11px] font-black text-zinc-600 uppercase tracking-widest italic">{selectedTrade.date}</span>
                        <span className="px-3 py-1 bg-zinc-900 rounded-lg text-[9px] font-black text-zinc-400 italic uppercase">{(selectedTrade as any).type} EXECUTION</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div 
                        style={{ color: selectedTrade.result === 'WIN' ? '#16C784' : '#FF3B30' }}
                        className={`text-7xl font-black italic tracking-tighter leading-none`}
                      >
                        {selectedTrade.result === 'WIN' ? '+' : ''}{selectedTrade.profit.toLocaleString()} {activeAccount?.currency}
                      </div>
                      <span className="text-[14px] font-black text-zinc-600 uppercase tracking-widest italic mt-2 block">{selectedTrade.percentage.toFixed(2)}% ROI PERFORMANCE</span>
                    </div>
                  </div>

                  {selectedTrade.chartImage && (
                    <div className="flex justify-center">
                      <div className="rounded-[2rem] border border-zinc-800 overflow-hidden shadow-2xl bg-zinc-950 max-w-2xl w-full">
                         <img src={selectedTrade.chartImage} className="w-full h-auto max-h-[400px] object-contain" loading="lazy" />
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                     <div className="space-y-6">
                        <span 
                          style={{ color: '#16C784' }}
                          className="text-[11px] font-black uppercase tracking-widest italic flex items-center gap-2 text-glow-emerald"
                        >
                          <Check size={14} strokeWidth={4} /> {t.good}
                        </span>
                        <div className="space-y-3">
                           {selectedTrade.ratings.positives.map((s, i) => (
                             <div key={i} className="px-6 py-5 rounded-3xl bg-[#16C784]/5 border border-[#16C784]/20 text-[#16C784] text-[12px] font-bold italic shadow-inner">
                               {s}
                             </div>
                           ))}
                        </div>
                     </div>
                     <div className="space-y-6">
                        <span 
                          style={{ color: '#FF3B30' }}
                          className="text-[11px] font-black uppercase tracking-widest italic flex items-center gap-2"
                        >
                          <AlertCircle size={14} strokeWidth={4} /> {t.bad}
                        </span>
                        <div className="space-y-3">
                           {selectedTrade.ratings.negatives.map((s, i) => (
                             <div key={i} className="px-6 py-5 rounded-3xl bg-[#FF3B30]/5 border border-[#FF3B30]/20 text-[#FF3B30] text-[12px] font-bold italic shadow-inner">
                               {s}
                             </div>
                           ))}
                        </div>
                     </div>
                     <div className="space-y-6">
                        <span 
                          className="text-[11px] font-black text-cyan-400 uppercase tracking-widest italic flex items-center gap-2 text-glow-cyan"
                        >
                          <RefreshCcw size={14} strokeWidth={4} /> {t.improve}
                        </span>
                        <div className="px-6 py-5 rounded-3xl bg-cyan-500/5 border border-cyan-500/20 text-cyan-400 text-[12px] font-bold italic shadow-inner">
                          {selectedTrade.notes.improve || 'No improvements noted.'}
                        </div>
                     </div>
                  </div>
               </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const TradeCard: React.FC<{ trade: Trade, onClick: () => void, lang: any }> = ({ trade, onClick, lang }) => {
  const isWin = trade.result === 'WIN';
  const { state } = useTrading();
  const activeAccount = state.accounts.find(a => a.id === state.activeAccountId);

  return (
    <motion.div 
      whileHover={{ y: -8, scale: 1.01, backgroundColor: 'rgba(24, 24, 27, 0.7)' }}
      onClick={onClick}
      className={`bg-zinc-900/40 border-2 ${isWin ? 'border-[#16C784]/10 hover:border-[#16C784]/40 hover:shadow-glow-emerald' : 'border-[#FF3B30]/10 hover:border-[#FF3B30]/40 hover:shadow-glow-rose'} p-8 rounded-[2.5rem] flex items-center justify-between cursor-pointer transition-all shadow-2xl group`}
    >
      <div className="flex items-center gap-8">
        <div 
          style={{ backgroundColor: isWin ? '#16C784' : '#FF3B30', borderColor: isWin ? '#0E9F6E' : '#D70015' }}
          className={`w-16 h-16 rounded-[1.5rem] flex items-center justify-center border-2 transition-all text-zinc-950 ${isWin ? 'shadow-glow-emerald' : 'shadow-glow-rose'}`}
        >
          {isWin ? <ArrowUpRight size={32} strokeWidth={3} /> : <ArrowDownRight size={32} strokeWidth={3} />}
        </div>
        <div>
          <h4 className="text-3xl font-black text-white italic uppercase tracking-tighter leading-none">{trade.symbol}</h4>
          <div className="flex items-center gap-3 mt-1.5">
            <span className="text-[10px] font-black text-zinc-600 uppercase tracking-widest italic">{trade.date}</span>
            <span className="w-1.5 h-1.5 rounded-full bg-zinc-800" />
            <span className={`text-[10px] font-black uppercase italic tracking-widest ${trade.type === 'Long' ? 'text-cyan-500 text-glow-cyan' : 'text-orange-500'}`}>{trade.type === 'Long' ? lang.long : lang.short}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-12">
        <div className="text-right">
          <div 
            style={{ color: isWin ? '#16C784' : '#FF3B30' }}
            className={`text-4xl font-black italic tracking-tighter leading-none`}
          >
            {isWin ? '+' : ''}{trade.profit.toLocaleString()} {activeAccount?.currency}
          </div>
          <span className="text-[10px] font-black text-zinc-600 uppercase tracking-widest italic mt-1 block">{trade.percentage.toFixed(2)}% ROI</span>
        </div>
        <div className="p-3 rounded-2xl bg-zinc-950 border border-zinc-800 text-zinc-600 group-hover:text-cyan-400 group-hover:bg-zinc-900 group-hover:shadow-glow-cyan transition-all shadow-xl">
          <Info size={20} />
        </div>
      </div>
    </motion.div>
  );
};

export default Journal;