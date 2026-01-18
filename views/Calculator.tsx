import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useTrading } from '../store/TradingContext';
import { 
  Activity, ArrowRight, ShieldCheck, LayoutGrid, Info, Percent, Plus, X, Search, ChevronDown, Target, Zap
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const ASSETS_BASE = {
  Forex: ['EURUSD', 'GBPUSD', 'USDJPY'],
  Index: ['NAS100', 'US30', 'DAX40'],
  Crypto: ['BTCUSD', 'ETHUSD', 'SOLUSD'],
  Metals: ['XAUUSD', 'XAGUSD', 'XPTUSD']
};

const MARKET_LIBRARY = {
  Forex: ['USDCAD', 'USDCHF', 'NZDUSD', 'EURGBP', 'EURJPY', 'GBPJPY', 'AUDJPY', 'EURAUD', 'GBPAUD', 'EURNZD', 'GBPNZD', 'EURCAD', 'GBPCAD'],
  Index: ['UK100', 'FRA40', 'JP225', 'HK50', 'US2000', 'GER40', 'EUSTX50', 'US500', 'DE40'],
  Crypto: ['XRPUSD', 'ADAUSD', 'DOGEUSD', 'MATICUSD', 'DOTUSD', 'LTCUSD', 'TRXUSD', 'AVAXUSD', 'LINKUSD', 'UNIUSD', 'SHIBUSD'],
  Metals: ['XCUUSD', 'XAUGBP', 'XAUEUR', 'XAGGBP', 'XAGEUR', 'PLATINUM', 'PALLADIUM']
};

const Calculator: React.FC = () => {
  const { state } = useTrading();
  const activeAccount = state.accounts.find(a => a.id === state.activeAccountId);
  const currentBalance = activeAccount?.initialBalance || 160000;
  const currency = activeAccount?.currency || 'EUR';

  const [market, setMarket] = useState<'Forex' | 'Index' | 'Crypto' | 'Metals'>('Forex');
  const [customAssets, setCustomAssets] = useState<Record<string, string[]>>({
    Forex: [], Index: [], Crypto: [], Metals: []
  });
  const [symbol, setSymbol] = useState(ASSETS_BASE.Forex[0]);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [riskType, setRiskType] = useState<'percent' | 'currency'>('percent');
  const [riskValue, setRiskValue] = useState('1');
  
  const [stopLossPips, setStopLossPips] = useState('20');
  const [takeProfitRR, setTakeProfitRR] = useState('2.5');

  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSearch(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const currentAssets = useMemo(() => {
    // Only show the base top 3 assets + any custom added assets for visual selection
    return [...ASSETS_BASE[market], ...(customAssets[market] || [])];
  }, [market, customAssets]);

  const filteredLibrary = useMemo(() => {
    const lib = MARKET_LIBRARY[market] || [];
    return lib.filter(s => 
      s.toLowerCase().includes(searchQuery.toLowerCase()) && 
      !currentAssets.includes(s)
    );
  }, [market, searchQuery, currentAssets]);

  useEffect(() => {
    setSymbol(ASSETS_BASE[market][0]);
    setShowSearch(false);
    setSearchQuery('');
  }, [market]);

  const handleAddSymbol = (newSym: string) => {
    const upper = newSym.trim().toUpperCase();
    if (upper && !currentAssets.includes(upper)) {
      setCustomAssets(prev => ({
        ...prev,
        [market]: [...(prev[market] || []), upper]
      }));
      setSymbol(upper);
    } else if (currentAssets.includes(upper)) {
      setSymbol(upper);
    }
    setSearchQuery('');
    setShowSearch(false);
  };

  const toggleRiskType = (type: 'percent' | 'currency') => {
    if (type === riskType) return;
    
    const val = parseFloat(riskValue) || 0;
    if (type === 'currency') {
      const amt = (currentBalance * val) / 100;
      setRiskValue(amt.toFixed(2));
    } else {
      const pct = (val / currentBalance) * 100;
      setRiskValue(pct.toFixed(2));
    }
    setRiskType(type);
  };

  const results = useMemo(() => {
    const slPips = parseFloat(stopLossPips) || 0;
    const val = parseFloat(riskValue) || 0;
    const rr = parseFloat(takeProfitRR) || 0;

    let riskAmt = 0;
    let riskPct = 0;

    if (riskType === 'percent') {
      riskPct = val;
      riskAmt = (currentBalance * val) / 100;
    } else {
      riskAmt = val;
      riskPct = (val / currentBalance) * 100;
    }

    let lotSize = 0;
    if (slPips > 0) {
      if (market === 'Forex' || market === 'Metals') {
        lotSize = riskAmt / (slPips * 10);
      } else {
        lotSize = riskAmt / slPips;
      }
    }

    const rewardAmt = riskAmt * rr;

    return { 
      lotSize: lotSize.toFixed(2), 
      rewardAmt: rewardAmt.toFixed(2), 
      actualRisk: riskAmt.toFixed(2),
      riskPercent: riskPct.toFixed(2)
    };
  }, [stopLossPips, riskValue, riskType, market, takeProfitRR, currentBalance]);

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500 pb-16 px-2">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 px-2">
        <div className="space-y-1">
          <h1 className="text-3xl font-black text-white italic uppercase tracking-tighter leading-none text-glow-cyan">Risk Calculator</h1>
          <p className="text-zinc-600 text-[10px] font-black uppercase tracking-[0.4em] ml-0.5">Lot Distribution Protocol</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* INPUT PANEL */}
        <div className="lg:col-span-7 bg-[#0c0c0e] border border-zinc-800/50 rounded-[2.5rem] px-8 pt-6 pb-8 space-y-8 shadow-2xl relative overflow-visible group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 blur-[50px] pointer-events-none group-hover:bg-cyan-500/10 transition-all" />

          {/* ASSET COMMAND CENTER - TOP POSITION */}
          <div className="space-y-6 relative z-[60]">
            
            {/* LARGER MARKET SELECTOR - TOP ALIGNED */}
            <div className="flex bg-zinc-950 p-2 rounded-[2rem] border border-zinc-900 shadow-glow-white">
              {(['Forex', 'Index', 'Crypto', 'Metals'] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setMarket(m)}
                  className={`flex-1 py-4 rounded-3xl text-[12px] font-black uppercase italic tracking-[0.2em] transition-all ${
                    market === m ? 'bg-zinc-800 text-white shadow-glow-cyan border border-zinc-700' : 'text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  {m === 'Index' ? 'Indices' : m}
                </button>
              ))}
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between px-1 mb-2">
                <span className="text-[9px] font-black text-zinc-600 uppercase tracking-[0.4em] italic flex items-center gap-2">
                  <Target size={12} /> Execution Target
                </span>
              </div>
              <div className="flex flex-wrap gap-2.5 items-center">
                {/* Only showing the top assets (limited to top 3 base assets or any selected custom) */}
                {currentAssets.map(s => (
                  <button 
                    key={s} 
                    onClick={() => setSymbol(s)} 
                    className={`px-6 py-3.5 rounded-2xl border text-[11px] font-black uppercase italic transition-all ${symbol === s ? 'bg-white text-zinc-950 border-white shadow-glow-white scale-105' : 'bg-zinc-950 border-zinc-900 text-zinc-600 hover:border-zinc-800'}`}
                  >
                    {s}
                  </button>
                ))}
                
                {/* Plus button next to top assets */}
                <div className="relative" ref={searchRef}>
                  <button 
                    onClick={() => setShowSearch(!showSearch)}
                    className={`w-12 h-12 flex items-center justify-center rounded-2xl border transition-all ${showSearch ? 'bg-cyan-500 text-zinc-950 border-cyan-400 shadow-glow-cyan' : 'border-dashed border-zinc-800 text-zinc-600 hover:border-cyan-500 hover:text-cyan-500'}`}
                  >
                    <Plus size={20} />
                  </button>

                  {/* SEARCH TERMINAL OVERLAY */}
                  <AnimatePresence>
                    {showSearch && (
                      <motion.div 
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        className="absolute top-full left-0 mt-4 w-80 bg-zinc-950 border-2 border-zinc-800 rounded-[2rem] shadow-3xl z-[100] overflow-hidden flex flex-col"
                      >
                        <div className="p-4 border-b border-zinc-900 bg-zinc-900/50 flex items-center gap-3">
                          <Search size={14} className="text-cyan-500" />
                          <input 
                            autoFocus
                            type="text"
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && searchQuery && handleAddSymbol(searchQuery)}
                            placeholder="Search Terminal Symbols..."
                            className="bg-transparent text-[11px] font-black text-white uppercase italic outline-none flex-1 placeholder:text-zinc-800"
                          />
                        </div>
                        
                        <div className="max-h-72 overflow-y-auto custom-scrollbar divide-y divide-zinc-900/30">
                          {filteredLibrary.map(s => (
                            <button 
                              key={s}
                              onClick={() => handleAddSymbol(s)}
                              className="w-full text-left px-5 py-3.5 text-[10px] font-black text-zinc-500 uppercase italic hover:bg-zinc-900 hover:text-white transition-all flex items-center justify-between group"
                            >
                              <div className="flex items-center gap-3">
                                <Zap size={10} className="text-zinc-800 group-hover:text-cyan-500 transition-colors" />
                                {s}
                              </div>
                              <ChevronDown size={12} className="-rotate-90 opacity-0 group-hover:opacity-100 transition-opacity" />
                            </button>
                          ))}
                          
                          {searchQuery && !currentAssets.includes(searchQuery.toUpperCase()) && !filteredLibrary.includes(searchQuery.toUpperCase()) && (
                            <button 
                              onClick={() => handleAddSymbol(searchQuery)}
                              className="w-full text-left px-5 py-4 text-[10px] font-black text-cyan-400 uppercase italic bg-cyan-500/5 hover:bg-cyan-500/10 transition-colors flex items-center justify-between"
                            >
                              <span>Add Custom: "{searchQuery.toUpperCase()}"</span>
                              <Plus size={14} />
                            </button>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-8 relative z-10">
            <div className="space-y-3">
              <label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest italic ml-1">Risk Amount</label>
              <div className="relative group">
                <input 
                  type="number" 
                  value={riskValue} 
                  onChange={e => setRiskValue(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-3xl pl-8 pr-32 py-5 text-3xl font-black italic text-white outline-none focus:border-cyan-500 transition-all shadow-inner group-hover:border-zinc-700" 
                  placeholder="0.00"
                />
                
                <div className="absolute right-4 top-1/2 -translate-y-1/2 bg-zinc-900 p-1.5 rounded-2xl border border-zinc-800 flex gap-1.5 shadow-2xl">
                  <button 
                    onClick={() => toggleRiskType('currency')}
                    className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${riskType === 'currency' ? 'bg-cyan-500 text-zinc-950 shadow-glow-cyan' : 'text-zinc-600 hover:text-zinc-400'}`}
                  >
                    <span className="text-sm font-black">€</span>
                  </button>
                  <button 
                    onClick={() => toggleRiskType('percent')}
                    className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${riskType === 'percent' ? 'bg-cyan-500 text-zinc-950 shadow-glow-cyan' : 'text-zinc-600 hover:text-zinc-400'}`}
                  >
                    <Percent size={16} strokeWidth={3} />
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10">
              <div className="space-y-3">
                <label className="text-[9px] font-black text-rose-500 uppercase tracking-widest italic ml-1">Stop Loss (Pips/Points)</label>
                <input 
                  type="number" 
                  value={stopLossPips} 
                  onChange={e => setStopLossPips(e.target.value)}
                  className="w-full bg-zinc-950 border border-rose-500/20 rounded-[2rem] px-8 py-6 text-3xl font-black italic text-rose-500 outline-none focus:border-rose-500 focus:shadow-glow-rose transition-all shadow-inner" 
                  placeholder="20"
                />
              </div>
              <div className="space-y-3">
                <label className="text-[9px] font-black text-emerald-500 uppercase tracking-widest italic ml-1">Reward Multiplier (RR)</label>
                <input 
                  type="number" 
                  step="0.1"
                  value={takeProfitRR} 
                  onChange={e => setTakeProfitRR(e.target.value)}
                  className="w-full bg-zinc-950 border border-emerald-500/20 rounded-[2rem] px-8 py-6 text-3xl font-black italic text-emerald-500 outline-none focus:border-emerald-500 focus:shadow-glow-emerald transition-all shadow-inner" 
                  placeholder="2.5"
                />
              </div>
            </div>
          </div>

          <button className="w-full bg-white text-zinc-950 py-7 rounded-[2.5rem] text-[15px] font-black uppercase tracking-[0.4em] shadow-glow-white hover:scale-[1.01] hover:shadow-glow-cyan active:scale-95 transition-all flex items-center justify-center gap-4 italic animate-pulse-glow">
             COMMIT TO STRATEGY <ArrowRight size={22} strokeWidth={4} />
          </button>
        </div>

        {/* OUTPUT PANEL */}
        <div className="lg:col-span-5 bg-[#0c0c0e] border border-zinc-800 rounded-[2.5rem] p-8 flex flex-col justify-between shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-8 opacity-5">
             <Activity size={240} className="text-cyan-500" />
          </div>
          <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-cyan-500/5 blur-[80px] pointer-events-none" />

          <div className="space-y-12 relative z-10">
            <div className="text-center space-y-1">
              <span className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.4em] italic block">Computed Metrics</span>
              <h3 className="text-sm font-black text-white italic uppercase tracking-widest">Active {symbol} Distribution</h3>
            </div>

            <div className="flex flex-col items-center gap-2">
               <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest italic">Calculated Volume</span>
               <div className="flex items-baseline gap-2">
                  <span className="text-8xl font-black italic text-white tracking-tighter tabular-nums leading-none text-glow-cyan">
                    {results.lotSize}
                  </span>
                  <span className="text-2xl font-black text-cyan-500 uppercase italic">Lots</span>
               </div>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-6">
              <div className="bg-zinc-950/80 p-6 rounded-3xl border border-rose-500/20 space-y-1">
                 <span className="text-[9px] font-black text-rose-500 uppercase tracking-widest italic block text-glow-rose">Risk on Protocol</span>
                 <div className="text-2xl font-black italic text-rose-500 tabular-nums leading-none">
                   -{results.actualRisk} {currency}
                 </div>
              </div>
              <div className="bg-zinc-950/80 p-6 rounded-3xl border border-emerald-500/20 space-y-1">
                 <span className="text-[9px] font-black text-emerald-400 uppercase tracking-widest italic block text-glow-emerald">Target Objective</span>
                 <div className="text-2xl font-black italic text-emerald-400 tabular-nums leading-none">
                   +{results.rewardAmt} {currency}
                 </div>
              </div>
            </div>

            <div className="flex items-center justify-between px-6 py-4 bg-zinc-950/60 rounded-2xl border border-zinc-800 shadow-inner">
               <div className="flex items-center gap-3">
                  <ShieldCheck size={14} className="text-cyan-500" />
                  <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest italic">Equity Exposure</span>
               </div>
               <span className="text-xs font-black text-white italic tabular-nums text-glow-cyan">{results.riskPercent}% Threshold</span>
            </div>
          </div>

          <div className="mt-8 flex items-center justify-between opacity-30">
             <div className="flex items-center gap-2">
                <LayoutGrid size={14} />
                <span className="text-[8px] font-black uppercase italic tracking-widest">Cluster: {market}</span>
             </div>
             <div className="flex items-center gap-2">
                <Info size={12} />
                <span className="text-[8px] font-black uppercase italic tracking-widest">Auth: Protocol v5.4</span>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Calculator;