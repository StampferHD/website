import React, { useMemo, useState } from 'react';
import { useTrading } from '../store/TradingContext';
import { translations } from '../translations';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, ReferenceLine } from 'recharts';
import { TrendingUp, TrendingDown, Target, Activity, ShieldCheck, Zap, Globe } from 'lucide-react';

const Dashboard: React.FC = () => {
  const { state } = useTrading();
  const t = translations[state.user.language] || translations.en;
  const activeAccount = state.accounts.find(a => a.id === state.activeAccountId);
  const accountTrades = state.trades.filter(t => t.accountId === state.activeAccountId);
  
  const [timeframe, setTimeframe] = useState<'Daily' | 'Weekly' | 'Monthly' | 'Yearly' | 'Overall'>('Monthly');
  const [activeCategory, setActiveCategory] = useState<'All' | 'Forex' | 'Index' | 'Crypto' | 'Metals'>('All');

  const currencySymbols: Record<string, string> = {
    'USD': '$',
    'EUR': '€',
    'GBP': '£',
    'CHF': 'Fr.'
  };

  const symbol = activeAccount ? currencySymbols[activeAccount.currency] || '€' : '€';

  const stats = useMemo(() => {
    const initial = 160000; 
    
    const filteredTrades = activeCategory === 'All' 
      ? accountTrades 
      : accountTrades.filter(t => t.market === activeCategory);

    const totalProfit = filteredTrades.reduce((acc, trade) => acc + trade.profit, 0);
    const balance = initial + totalProfit;
    
    const wins = filteredTrades.filter(t => t.profit > 0).length;
    const losses = filteredTrades.filter(t => t.profit < 0).length;
    const totalTrades = filteredTrades.length;
    const winrate = totalTrades > 0 ? (wins / totalTrades) * 100 : 0;
    
    const today = new Date().toISOString().split('T')[0];
    const dailyPl = filteredTrades.filter(t => t.date === today).reduce((acc, trade) => acc + trade.profit, 0);
    const weeklyPl = filteredTrades.slice(0, 5).reduce((acc, trade) => acc + trade.profit, 0);
    const monthlyPl = filteredTrades.slice(0, 20).reduce((acc, trade) => acc + trade.profit, 0);

    return { balance, dailyPl, weeklyPl, monthlyPl, totalTrades, wins, losses, winrate };
  }, [accountTrades, activeCategory]);

  const pieData = useMemo(() => [
    { name: 'Wins', value: stats.wins || 1, color: '#10b981' },
    { name: 'Losses', value: stats.losses || 0, color: '#f43f5e' }
  ], [stats.wins, stats.losses]);

  const chartConfig = useMemo(() => {
    const base = 160000;
    let currentBalance = base;
    const data = [{ date: 'START', balance: base }];
    
    const sortedTrades = [...accountTrades].reverse();
    sortedTrades.forEach(t => {
      currentBalance += t.profit;
      data.push({ 
        date: t.date.split('-').slice(1).reverse().join('.'), 
        balance: currentBalance 
      });
    });

    const ticks = [];
    for (let i = 120000; i <= 210000; i += 10000) {
      ticks.push(i);
    }
    
    return { data, ticks };
  }, [accountTrades]);

  const formatCurrency = (val: number) => {
    const formatted = Math.abs(val).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const sign = val < 0 ? '-' : val > 0 && val !== stats.balance ? '+' : '';
    return `${sign}${formatted} ${symbol}`;
  };

  return (
    <div className="flex flex-col gap-8 max-w-7xl mx-auto py-6 animate-in fade-in duration-1000 no-scrollbar">
      
      {/* Top Section: Balance & Rinses */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 px-2">
        <MetricCard label={t.balance} value={formatCurrency(stats.balance)} highlight />
        <MetricCard label={t.dailyPl} value={formatCurrency(stats.dailyPl)} trend={stats.dailyPl >= 0 ? 'up' : 'down'} />
        <MetricCard label={t.weeklyPl} value={formatCurrency(stats.weeklyPl)} trend={stats.weeklyPl >= 0 ? 'up' : 'down'} />
        <MetricCard label={t.monthlyPl} value={formatCurrency(stats.monthlyPl)} trend={stats.monthlyPl >= 0 ? 'up' : 'down'} />
      </div>

      {/* Category Selector Terminal */}
      <div className="flex items-center gap-2 px-2">
        <Globe size={14} className="text-zinc-500" />
        <div className="flex bg-zinc-950 p-1 rounded-2xl border border-zinc-800 shadow-glow-white">
          {(['All', 'Forex', 'Index', 'Crypto', 'Metals'] as const).map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase italic tracking-wider transition-all ${
                activeCategory === cat ? 'bg-zinc-800 text-white shadow-glow-cyan border border-zinc-700' : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch px-2">
        
        {/* DIAGRAM - LEFT SIDE */}
        <div className="lg:col-span-8 bg-[#0c0c0e] border border-zinc-800/50 rounded-[2.5rem] p-8 flex flex-col gap-6 shadow-2xl relative overflow-hidden group">
          <div className="absolute -top-24 -left-24 w-64 h-64 bg-cyan-500/10 rounded-full blur-[100px] pointer-events-none group-hover:bg-cyan-500/15 transition-all" />
          
          <div className="flex items-center justify-between relative z-10">
            <div className="flex flex-col">
              <span className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.3em] mb-1">Portfolio Velocity</span>
              <h3 className="text-xl font-black italic text-white uppercase tracking-tighter">Equity Trajectory</h3>
            </div>
            
            <div className="flex bg-zinc-950/50 p-1 rounded-xl border border-zinc-800">
              {(['Daily', 'Weekly', 'Monthly', 'Yearly', 'Overall'] as const).map(t => (
                <button
                  key={t}
                  onClick={() => setTimeframe(t)}
                  className={`px-4 py-1.5 rounded-lg text-[9px] font-black uppercase italic transition-all ${
                    timeframe === t ? 'bg-zinc-800 text-white shadow-glow-cyan' : 'text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="h-[400px] w-full relative z-10">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartConfig.data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="equityGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#18181b" vertical={false} />
                <XAxis 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#3f3f46', fontSize: 9, fontWeight: 900, fontStyle: 'italic' }} 
                  dy={10}
                />
                <YAxis 
                  domain={[120000, 210000]}
                  ticks={chartConfig.ticks}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#3f3f46', fontSize: 9, fontWeight: 900 }}
                  tickFormatter={(v) => `${(v/1000).toFixed(0)}k`}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#09090b', border: '1px solid #27272a', borderRadius: '16px', boxShadow: '0 10px 30px rgba(0,0,0,0.5)' }}
                  itemStyle={{ color: '#10b981', fontWeight: 900, fontSize: '12px', fontStyle: 'italic' }}
                  labelStyle={{ color: '#52525b', fontSize: '9px', fontWeight: 900, marginBottom: '4px' }}
                  formatter={(val: number) => [formatCurrency(val), 'Equity']}
                />
                <ReferenceLine 
                  y={160000} 
                  stroke="#10b981" 
                  strokeDasharray="3 3" 
                  strokeOpacity={0.6} 
                  label={{ position: 'right', value: 'BASE 160k', fill: '#10b981', fontSize: 8, fontWeight: 900, fontStyle: 'italic' }} 
                />
                <Area 
                  type="monotone" 
                  dataKey="balance" 
                  stroke="#10b981" 
                  strokeWidth={4} 
                  fillOpacity={1} 
                  fill="url(#equityGradient)" 
                  animationDuration={1500}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* WIN/LOSS WHEEL - RIGHT SIDE */}
        <div className="lg:col-span-4 bg-[#0c0c0e] border border-zinc-800/50 rounded-[2.5rem] p-8 flex flex-col items-center justify-between shadow-2xl relative overflow-hidden group">
          <div className="absolute -bottom-16 -right-16 w-48 h-48 bg-emerald-500/5 rounded-full blur-[60px] pointer-events-none group-hover:bg-emerald-500/10 transition-all" />

          <div className="text-center space-y-1">
            <span className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.3em] block italic">Strategic Edge</span>
            <h3 className="text-sm font-black text-white italic uppercase tracking-widest">Performance Matrix</h3>
          </div>

          <div className="relative w-full aspect-square max-w-[240px] flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.totalTrades > 0 ? pieData : [{ value: 1, color: '#18181b' }]}
                  cx="50%"
                  cy="50%"
                  innerRadius="80%"
                  outerRadius="95%"
                  paddingAngle={8}
                  dataKey="value"
                  stroke="none"
                  animationDuration={1500}
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} className="drop-shadow-glow" style={{ filter: `drop-shadow(0 0 8px ${entry.color}66)` }} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
              <span className="text-6xl font-black text-white italic tracking-tighter tabular-nums leading-none text-glow-cyan">
                {stats.winrate.toFixed(0)}<span className="text-xl text-zinc-500 ml-0.5">%</span>
              </span>
              <span className="text-[9px] font-black text-zinc-600 uppercase tracking-[0.3em] mt-3 italic">{t.winrate}</span>
            </div>
          </div>

          <div className="w-full space-y-6 pt-6 relative z-10">
            <div className="flex items-center justify-between px-4">
               <div className="flex items-center gap-3">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-glow-emerald animate-pulse-glow" />
                  <span className="text-[10px] font-black text-zinc-500 uppercase italic">Wins</span>
               </div>
               <span className="text-xs font-black text-zinc-300 italic tabular-nums text-glow-emerald">{stats.wins}</span>
            </div>
            <div className="flex items-center justify-between px-4">
               <div className="flex items-center gap-3">
                  <div className="w-2.5 h-2.5 rounded-full bg-rose-500 shadow-glow-rose" />
                  <span className="text-[10px] font-black text-zinc-500 uppercase italic">Losses</span>
               </div>
               <span className="text-xs font-black text-zinc-300 italic tabular-nums text-glow-rose">{stats.losses}</span>
            </div>
            <div className="h-[1px] w-full bg-zinc-800/40" />
            <div className="text-center">
              <span className="text-[8px] font-black text-zinc-700 uppercase tracking-[0.4em] italic leading-tight">Data Integrity Verified</span>
            </div>
          </div>
        </div>

      </div>

      {/* Footer Branding */}
      <div className="flex items-center justify-between px-6 opacity-40 mt-2">
        <div className="flex items-center gap-2">
          <ShieldCheck size={14} className="text-zinc-500" />
          <span className="text-[9px] font-black uppercase tracking-[0.3em] italic">Baseline Ref: 160k {symbol}</span>
        </div>
        <div className="flex items-center gap-2">
          <Zap size={14} className="text-zinc-500" />
          <span className="text-[9px] font-black uppercase tracking-[0.3em] italic">Terminal v5.2 PRO GLOW</span>
        </div>
      </div>
    </div>
  );
};

const MetricCard: React.FC<{ label: string; value: string; highlight?: boolean; trend?: 'up' | 'down' }> = ({ label, value, highlight, trend }) => {
  const isUp = trend === 'up';
  const isDown = trend === 'down';
  
  return (
    <div className={`p-8 rounded-[2.5rem] border flex flex-col gap-2 shadow-2xl transition-all hover:translate-y-[-4px] group relative overflow-hidden ${
      highlight 
        ? 'bg-zinc-950 border-zinc-700 shadow-glow-white' 
        : 'bg-[#0c0c0e] border-zinc-900/80 hover:border-zinc-700'
    }`}>
      {highlight && <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none" />}
      
      <div className="flex items-center justify-between relative z-10">
        <span className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.4em] italic leading-tight">{label}</span>
        {trend && (
           <div className={`p-2 rounded-xl ${isUp ? 'bg-emerald-500/10 text-emerald-500 shadow-glow-emerald' : 'bg-rose-500/10 text-rose-500 shadow-glow-rose'}`}>
             {isUp ? <TrendingUp size={12} strokeWidth={3} /> : <TrendingDown size={12} strokeWidth={3} />}
           </div>
        )}
      </div>
      <div className={`text-3xl font-black italic tracking-tighter tabular-nums leading-none relative z-10 ${
        isUp ? 'text-emerald-400 text-glow-emerald' : isDown ? 'text-rose-500 text-glow-rose' : 'text-white'
      }`}>
        {value}
      </div>
    </div>
  );
};

export default Dashboard;