
import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useTrading } from '../store/TradingContext';
import { 
  PlayCircle, StopCircle, FastForward, Rewind, RefreshCcw, MousePointer2, 
  ShieldCheck, LayoutGrid, Layers, Maximize2, Minimize2, Lock, Target as TargetIcon, Clock
} from 'lucide-react';

const MARKETS = {
  Forex: ['GBPUSD', 'EURUSD', 'USDJPY'],
  Indices: ['NAS100', 'US30'],
  Crypto: ['BTCUSD', 'ETHUSD']
};

const PRICE_BASELINES: Record<string, number> = {
  'GBPUSD': 1.3463, 'EURUSD': 1.0924, 'USDJPY': 150.15,
  'NAS100': 19280, 'US30': 41200,
  'BTCUSD': 89450, 'ETHUSD': 2950,
};

const TIMEFRAMES = { '5m': 5, '15m': 15, '1h': 60 };

const getHistoricalData = (symbol: string, date: string, timeframe: keyof typeof TIMEFRAMES, count: number = 2000) => {
  const seed = new Date(date).getTime() + (symbol.split('').reduce((a,b) => a + b.charCodeAt(0), 0)) + TIMEFRAMES[timeframe];
  const random = (s: number) => {
    const x = Math.sin(s) * 10000;
    return x - Math.floor(x);
  };

  let candles = [];
  let currentPrice = PRICE_BASELINES[symbol] || 1.0;
  const startTime = new Date(date).getTime();
  const minutes = TIMEFRAMES[timeframe];
  
  for (let i = 0; i < count; i++) {
    const s = seed + i;
    const vol = (PRICE_BASELINES[symbol] * 0.0005) * Math.sqrt(minutes / 5);
    const open = currentPrice;
    const change = (random(s) - 0.5) * vol;
    const close = open + change;
    const high = Math.max(open, close) + random(s + 1) * (vol * 0.3);
    const low = Math.min(open, close) - random(s + 2) * (vol * 0.3);
    const time = new Date(startTime + i * minutes * 60000);
    
    candles.push({
      id: i,
      time: time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }),
      timestamp: time.getTime(),
      open, high, low, close
    });
    currentPrice = close;
  }
  return candles;
};

const Replay: React.FC = () => {
  const { state } = useTrading();
  const isDemo = state.user.isDemo;

  const [symbol, setSymbol] = useState('GBPUSD');
  const [marketType, setMarketType] = useState<keyof typeof MARKETS>('Forex');
  const [timeframe, setTimeframe] = useState<keyof typeof TIMEFRAMES>('5m');
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [currentIdx, setCurrentIdx] = useState(500); 
  const [zoom, setZoom] = useState(120); 
  
  const [activeTool, setActiveTool] = useState<'rect' | 'fvg' | 'liquidity' | 'cursor'>('cursor');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const chartData = useMemo(() => getHistoricalData(symbol, selectedDate, timeframe), [symbol, selectedDate, timeframe]);

  useEffect(() => {
    setCurrentIdx(500);
    setIsPlaying(false);
  }, [selectedDate, symbol, timeframe]);

  useEffect(() => {
    let interval: any;
    if (isPlaying && currentIdx < chartData.length - 1 && !isDemo) {
      interval = setInterval(() => {
        setCurrentIdx(prev => prev + 1);
      }, 1000 / speed);
    }
    return () => clearInterval(interval);
  }, [isPlaying, speed, currentIdx, chartData, isDemo]);

  const renderChart = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height } = canvas;
    const start = Math.max(0, currentIdx - zoom);
    const end = Math.min(chartData.length, currentIdx);
    const visibleData = chartData.slice(start, end);

    ctx.clearRect(0, 0, width, height);
    if (visibleData.length === 0) return;

    const minP = Math.min(...visibleData.map(c => c.low));
    const maxP = Math.max(...visibleData.map(c => c.high));
    const range = (maxP - minP) * 1.1 || 0.001;
    const baseline = minP - (range * 0.05);

    const getY = (p: number) => height - ((p - baseline) / range) * height;
    const getX = (i: number) => (i / visibleData.length) * width;

    // Grid
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 0.5;
    for (let i = 1; i < 6; i++) {
      const y = (height / 6) * i;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
    }

    // Candles
    visibleData.forEach((c, i) => {
      const x = getX(i) + (width / zoom) / 2;
      const cWidth = (width / zoom) * 0.8;
      const col = c.close >= c.open ? '#10b981' : '#f43f5e';
      
      ctx.strokeStyle = col;
      ctx.beginPath(); ctx.moveTo(x, getY(c.high)); ctx.lineTo(x, getY(c.low)); ctx.stroke();
      ctx.fillStyle = col;
      ctx.fillRect(x - cWidth/2, getY(Math.max(c.open, c.close)), cWidth, Math.max(1, Math.abs(getY(c.open) - getY(c.close))));
    });

    // Price Line
    const lastC = visibleData[visibleData.length - 1];
    if (lastC) {
      const py = getY(lastC.close);
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = '#06b6d440';
      ctx.beginPath(); ctx.moveTo(0, py); ctx.lineTo(width, py); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#06b6d4';
      ctx.fillRect(width - 60, py - 10, 60, 20);
      ctx.fillStyle = '#000';
      ctx.font = 'bold 10px monospace';
      ctx.fillText(lastC.close.toFixed(5), width - 55, py + 4);
    }
  }, [currentIdx, chartData, zoom]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      renderChart();
    }
  }, [renderChart, currentIdx, zoom]);

  return (
    <div className="flex flex-col h-full gap-4 animate-in fade-in duration-500 overflow-hidden pb-4">
      {/* HUD Header */}
      <div className={`flex items-center gap-6 bg-zinc-900/40 p-4 rounded-[2rem] border border-zinc-800 backdrop-blur-md shrink-0 transition-opacity ${isDemo ? 'opacity-40' : ''}`}>
         <div className="flex items-center gap-3 px-4 border-r border-zinc-800">
            <div className={`p-2 rounded-xl ${isDemo ? 'bg-zinc-800 text-zinc-600' : 'bg-cyan-500/10 text-cyan-500 shadow-glow-cyan'}`}><ShieldCheck size={18} /></div>
            <div>
               <span className="text-[8px] font-black text-zinc-600 uppercase tracking-widest italic block">Terminal Status</span>
               <span className="text-sm font-black text-white italic tracking-tighter uppercase">{isDemo ? 'LOCKED' : (isPlaying ? 'Running' : 'Paused')}</span>
            </div>
         </div>
         <div className="flex items-center gap-3 bg-zinc-950 px-4 py-2 rounded-xl border border-zinc-800">
            <Clock size={14} className="text-cyan-500" />
            <span className="text-xs font-black text-white italic font-mono">{chartData[currentIdx]?.time}</span>
         </div>
         <div className="flex-1" />
         <div className="flex items-center gap-3">
            <button disabled={isDemo} onClick={() => setCurrentIdx(500)} className="p-2.5 bg-zinc-950 rounded-xl text-zinc-600 hover:text-white border border-zinc-800 transition-all"><RefreshCcw size={16} /></button>
            <div className="h-6 w-[1px] bg-zinc-800" />
            <div className="flex gap-1.5">
               {['5m', '15m', '1h'].map(t => (
                 <button key={t} disabled={isDemo} onClick={() => setTimeframe(t as any)} className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase border transition-all ${timeframe === t ? 'bg-cyan-500 text-zinc-950 border-cyan-400' : 'bg-zinc-950 text-zinc-500 border-zinc-800'}`}>{t}</button>
               ))}
            </div>
         </div>
      </div>

      <div className="flex-1 grid grid-cols-12 gap-4 min-h-0 relative">
        {/* Tools Sidebar */}
        <div className={`col-span-1 bg-zinc-900/40 rounded-[2.5rem] border border-zinc-800 p-3 flex flex-col items-center gap-4 shrink-0 transition-opacity ${isDemo ? 'opacity-40 pointer-events-none' : ''}`}>
           <ToolBtn active={activeTool === 'cursor'} onClick={() => setActiveTool('cursor')} icon={MousePointer2} />
           <div className="w-8 h-[1px] bg-zinc-800" />
           <ToolBtn active={activeTool === 'rect'} onClick={() => setActiveTool('rect')} icon={LayoutGrid} />
           <ToolBtn active={activeTool === 'fvg'} onClick={() => setActiveTool('fvg')} icon={Layers} />
           <ToolBtn active={activeTool === 'liquidity'} onClick={() => setActiveTool('liquidity')} icon={TargetIcon} />
           <div className="mt-auto flex flex-col gap-2">
              <button disabled={isDemo} onClick={() => setZoom(z => Math.max(10, z - 10))} className="p-2.5 bg-zinc-950 rounded-xl text-zinc-600 hover:text-white border border-zinc-800"><Maximize2 size={16}/></button>
              <button disabled={isDemo} onClick={() => setZoom(z => Math.min(500, z + 10))} className="p-2.5 bg-zinc-950 rounded-xl text-zinc-600 hover:text-white border border-zinc-800"><Minimize2 size={16}/></button>
           </div>
        </div>

        {/* Chart Viewport */}
        <div className="col-span-11 flex flex-col gap-4 min-h-0 relative">
           <div className={`flex-1 bg-zinc-950/20 rounded-[3rem] border border-zinc-800 relative group overflow-hidden shadow-inner ${isDemo ? 'opacity-50' : ''}`}>
              {!isDemo && (
                <div className="absolute top-6 left-6 z-10 flex gap-3">
                  <select value={symbol} onChange={e => setSymbol(e.target.value)} className="bg-zinc-900/90 border border-zinc-800 rounded-xl px-4 py-2 text-[10px] font-black text-white italic outline-none uppercase tracking-widest cursor-pointer shadow-xl">
                      {MARKETS[marketType].map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <input type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} className="bg-zinc-900/90 border border-zinc-800 rounded-xl px-4 py-2 text-[10px] font-black text-white italic outline-none uppercase tracking-widest cursor-pointer shadow-xl" />
                </div>
              )}
              <canvas ref={canvasRef} className="w-full h-full cursor-crosshair" />
              
              {/* Overlay Lock for Demo */}
              {isDemo && (
                <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/30 backdrop-blur-sm pointer-events-none">
                  <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 flex flex-col items-center gap-3 shadow-2xl">
                    <Lock className="text-zinc-600" size={40} />
                    <span className="text-[10px] font-black text-white uppercase tracking-[0.3em] italic">Replay Protocol Locked</span>
                  </div>
                </div>
              )}

              <div className={`absolute bottom-6 left-1/2 -translate-x-1/2 z-10 flex items-center gap-6 bg-zinc-900/90 p-4 rounded-[2rem] border border-zinc-800 shadow-2xl backdrop-blur-xl ${isDemo ? 'pointer-events-none grayscale opacity-30' : ''}`}>
                 <div className="flex items-center gap-4">
                    <button onClick={() => setCurrentIdx(prev => Math.max(0, prev - 1))} className="p-2 text-zinc-600 hover:text-white"><Rewind size={20} /></button>
                    <button onClick={() => setIsPlaying(!isPlaying)} className="w-12 h-12 bg-white text-zinc-950 rounded-2xl flex items-center justify-center shadow-glow-white active:scale-95 transition-all">
                       {isPlaying ? <StopCircle size={24} /> : <PlayCircle size={24} className="ml-0.5" />}
                    </button>
                    <button onClick={() => setCurrentIdx(prev => Math.min(chartData.length - 1, prev + 1))} className="p-2 text-zinc-600 hover:text-white"><FastForward size={20} /></button>
                 </div>
                 <div className="h-8 w-[1px] bg-zinc-800" />
                 <div className="flex gap-1.5">
                    {[1, 5, 20].map(s => (
                       <button key={s} onClick={() => setSpeed(s)} className={`w-10 h-8 rounded-lg text-[9px] font-black border transition-all ${speed === s ? 'bg-cyan-500 text-zinc-950 border-cyan-400' : 'bg-zinc-950 text-zinc-500 border-zinc-800'}`}>{s}x</button>
                    ))}
                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

const ToolBtn: React.FC<{ active: boolean, onClick: () => void, icon: any }> = ({ active, onClick, icon: Icon }) => (
  <button onClick={onClick} className={`w-14 h-14 rounded-2xl transition-all flex items-center justify-center ${active ? 'bg-cyan-500 text-zinc-950 shadow-glow-cyan scale-110' : 'text-zinc-600 hover:bg-zinc-800/60 hover:text-white'}`}>
    <Icon size={22} strokeWidth={active ? 3 : 2} />
  </button>
);

export default Replay;
