import React, { useState, useMemo, useEffect } from 'react';
import { useTrading } from '../store/TradingContext';
import { translations } from '../translations';
import { 
  Globe, Filter, 
  TrendingUp, TrendingDown, AlertTriangle, 
  Clock, ChevronRight, Calendar as CalendarIcon,
  Info, Lock, SlidersHorizontal, ChevronLeft,
  Activity, Zap, Target, Timer
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Mock Data
const today = new Date();
const formatDate = (date: Date) => date.toISOString().split('T')[0];

const MOCK_EVENTS = [
  { 
    id: '1', 
    date: formatDate(today), 
    time: '14:30', 
    currency: 'USD', 
    event: 'FOMC Meeting Minutes (Interest Rate Protocol)', 
    impact: 'High', 
    previous: '-1.6%', 
    forecast: '1.4%', 
    actual: '0.7%', 
    trend: 'down',
    specs: {
      quelle: 'Federal Reserve',
      messung: 'Detailliertes Protokoll der letzten FOMC-Sitzung',
      wirkung: 'Hawkische Töne sind gut für die Währung',
      frequenz: '8 Mal pro Jahr, 3 Wochen nach der FOMC-Entscheidung',
      wichtig: 'Gibt Einblicke in die Gedanken der Fed-Mitglieder zur Geldpolitik',
      name: 'Federal Open Market Committee Meeting Minutes',
      ergebnis: 'Schlechter als erwartet (-0.7%)'
    }
  },
  { 
    id: '2', 
    date: formatDate(today),
    time: '14:30', 
    currency: 'USD', 
    event: 'Flash Services PMI (Purchase Managers)', 
    impact: 'High', 
    previous: '51.2', 
    forecast: '50.8', 
    actual: '52.1', 
    trend: 'up',
    specs: {
      quelle: 'S&P Global / ISM',
      messung: 'Befragung von Einkaufsmanagern im Dienstleistungssektor',
      wirkung: 'Werte über 50 deuten auf Expansion hin',
      frequenz: 'Monatlich',
      wichtig: 'Frühindikator für Wirtschaftswachstum',
      name: 'Services PMI Flash Release',
      ergebnis: 'Besser als erwartet (52.1)'
    }
  }
];

const CURRENCIES = ['USD', 'EUR', 'GBP', 'JPY', 'CHF', 'CAD', 'AUD', 'NZD'];

const Calendar: React.FC = () => {
  const { state } = useTrading();
  const t = translations[state.user.language] || translations.en;
  const isDemo = state.user.isDemo;

  const [filterImpact, setFilterImpact] = useState<string[]>(['High', 'Medium']);
  const [filterCurrencies, setFilterCurrencies] = useState<string[]>(['USD', 'EUR']);
  const [timeframe, setTimeframe] = useState<'Heute' | 'Diese Woche' | 'Datum'>('Heute');
  const [selectedDate, setSelectedDate] = useState(() => formatDate(new Date()));
  const [expandedEventId, setExpandedEventId] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const activeSessions = useMemo(() => {
    // Get the current time in the user's selected timezone
    const localizedString = currentTime.toLocaleString("en-US", { timeZone: state.user.timezone });
    const localDate = new Date(localizedString);
    const hour = localDate.getHours();
    const min = localDate.getMinutes();
    const timeVal = hour + min / 60;

    // Time ranges synchronized to standard business hours localized to the user's environment
    // 02:00 - 09:00 Asian
    // 09:00 - 15:00 London
    // 15:00 - 15:30 Pre-NY
    // 15:30 - 02:00 NY
    return {
      asian: timeVal >= 2 && timeVal < 9,
      london: timeVal >= 9 && timeVal < 15,
      nyPre: timeVal >= 15 && timeVal < 15.5,
      ny: (timeVal >= 15.5 && timeVal <= 24) || (timeVal >= 0 && timeVal < 2)
    };
  }, [currentTime, state.user.timezone]);

  const todayStr = formatDate(new Date());

  const filteredEvents = useMemo(() => {
    return MOCK_EVENTS.filter(e => {
      if (timeframe === 'Heute' && e.date !== todayStr) return false;
      if (timeframe === 'Datum' && e.date !== selectedDate) return false;
      if (filterCurrencies.length > 0 && !filterCurrencies.includes(e.currency)) return false;
      if (filterImpact.length > 0 && !filterImpact.includes(e.impact)) return false;
      return true;
    });
  }, [timeframe, selectedDate, filterImpact, filterCurrencies, todayStr]);

  const groupedEvents = useMemo(() => {
    const groups: { [key: string]: typeof MOCK_EVENTS } = {};
    filteredEvents.forEach(event => {
      if (!groups[event.date]) groups[event.date] = [];
      groups[event.date].push(event);
    });
    return groups;
  }, [filteredEvents]);

  const stats = useMemo(() => {
    const hiToday = MOCK_EVENTS.filter(e => e.date === todayStr && e.impact === 'High').length;
    return { hiToday, total: filteredEvents.length };
  }, [todayStr, filteredEvents]);

  const formatDateLabel = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString(state.user.language === 'en' ? 'en-US' : 'de-DE', { 
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' 
    });
  };

  return (
    <div className="flex flex-col gap-8 animate-in fade-in duration-500 max-w-7xl mx-auto h-full overflow-hidden relative pb-10">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 px-2">
        <div className="space-y-1">
          <h1 className="text-4xl font-black text-white italic uppercase tracking-tighter leading-none text-glow-cyan">{t.news}</h1>
          <p className="text-zinc-600 text-[10px] font-black uppercase tracking-[0.4em] ml-0.5">Terminal Event Protocol</p>
        </div>

        <div className="flex items-center gap-4">
          <div className={`flex bg-zinc-950 p-1 rounded-2xl border border-zinc-900 shadow-glow-white ${isDemo ? 'opacity-30' : ''}`}>
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)} 
              className={`flex items-center gap-2.5 px-6 py-2.5 rounded-xl text-[10px] font-black uppercase italic transition-all ${isSidebarOpen ? 'bg-zinc-800 text-white shadow-glow-cyan border border-zinc-700' : 'text-zinc-500 hover:text-zinc-300'}`}
            >
              <SlidersHorizontal size={14} className={isSidebarOpen ? 'text-cyan-400' : ''} /> 
              {t.settings} {isSidebarOpen ? 'Visible' : 'Hidden'}
            </button>
          </div>
        </div>
      </div>

      {/* MARKET SESSION INDICATOR */}
      <div className="flex items-center gap-4 px-2 shrink-0 overflow-x-auto no-scrollbar py-2">
        <SessionBadge 
          label={t.asian} 
          time="02:00 - 09:00" 
          active={activeSessions.asian} 
          flag="🇯🇵"
        />
        <SessionBadge 
          label={t.london} 
          time="09:00 - 15:00" 
          active={activeSessions.london} 
          flag="🇬🇧"
        />
        <SessionBadge 
          label={t.nyPre} 
          time="15:00 - 15:30" 
          active={activeSessions.nyPre} 
          flag="🇺🇸"
          isPre
        />
        <SessionBadge 
          label={t.nyOpen} 
          time="15:30 - 02:00" 
          active={activeSessions.ny} 
          flag="🇺🇸"
        />
      </div>

      <div className="flex flex-1 gap-8 min-h-0 relative overflow-hidden">
        {/* SIDEBAR */}
        <AnimatePresence initial={false}>
          {isSidebarOpen && (
            <motion.aside 
              initial={{ x: -100, opacity: 0, width: 0 }}
              animate={{ x: 0, opacity: 1, width: '300px' }}
              exit={{ x: -100, opacity: 0, width: 0 }}
              transition={{ type: 'spring', damping: 28, stiffness: 220 }}
              className={`hidden lg:flex flex-col gap-8 bg-zinc-950/20 p-8 rounded-[2.5rem] border border-zinc-800/30 backdrop-blur-xl overflow-y-auto max-h-full shrink-0 relative ${isDemo ? 'pointer-events-none opacity-40' : ''}`}
            >
              <div className="flex items-center justify-between border-b border-zinc-900 pb-4">
                <h3 className="text-[10px] font-black text-white uppercase tracking-[0.3em] italic flex items-center gap-3">
                  <Filter size={14} className="text-cyan-500" /> Filter Hub
                </h3>
                <button onClick={() => setIsSidebarOpen(false)} className="p-1.5 text-zinc-800 hover:text-white transition-colors">
                  <ChevronLeft size={16} />
                </button>
              </div>

              <div className="space-y-10">
                <div className="space-y-4">
                  <label className="text-[8px] font-black text-zinc-600 uppercase tracking-[0.4em] ml-1 italic">Time Horizon</label>
                  <div className="flex flex-col gap-1.5">
                    {(['Heute', 'Diese Woche', 'Datum'] as const).map(ti => (
                      <button 
                        key={ti}
                        disabled={isDemo}
                        onClick={() => setTimeframe(ti)}
                        className={`flex items-center justify-between py-3 px-5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${timeframe === ti ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20' : 'text-zinc-600 border border-transparent hover:border-zinc-800'}`}
                      >
                        {ti}
                        {timeframe === ti && <div className="w-1 h-1 rounded-full bg-cyan-500 shadow-glow-cyan" />}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* MAIN FEED SECTION */}
        <main className={`flex-1 flex flex-col gap-6 min-w-0 transition-all duration-500 px-2`}>
          <div className={`grid grid-cols-2 md:grid-cols-4 gap-4 transition-opacity shrink-0 ${isDemo ? 'opacity-20' : ''}`}>
             <MetricBox icon={<Zap size={14} className="text-rose-500" />} label={t.highImpact} value={isDemo ? '??' : stats.hiToday.toString()} />
             <MetricBox icon={<Globe size={14} className="text-cyan-500" />} label="Live Events" value={isDemo ? '??' : stats.total.toString()} />
             <MetricBox icon={<Target size={14} className="text-orange-500" />} label="Active Filters" value={(filterCurrencies.length + filterImpact.length).toString()} />
             <MetricBox icon={<Activity size={14} className="text-emerald-500" />} label={t.terminalStatus} value="Online" />
          </div>

          <div className="flex-1 overflow-y-auto pr-2 no-scrollbar relative">
            {isDemo ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 backdrop-blur-sm rounded-[3rem] z-20 border border-zinc-800/60 p-12 text-center space-y-4">
                <div className="w-20 h-20 bg-zinc-900 border border-zinc-800 rounded-3xl flex items-center justify-center shadow-2xl">
                  <Lock size={36} className="text-zinc-700" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-2xl font-black text-white italic uppercase tracking-tighter leading-none">Protocol Locked</h3>
                  <p className="text-[10px] text-zinc-500 font-black uppercase tracking-widest max-w-[280px] leading-relaxed mx-auto">
                    Real-Time Economic Protocol is restricted to authenticated nodes.
                  </p>
                </div>
              </div>
            ) : (
              Object.keys(groupedEvents).length > 0 ? (
                Object.keys(groupedEvents).map(date => (
                  <div key={date} className="space-y-6 mb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
                    <div className="flex items-center gap-4 ml-4">
                      <div className="w-1.5 h-1.5 rounded-full bg-cyan-500 shadow-glow-cyan" />
                      <h3 className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.4em] italic">{formatDateLabel(date)}</h3>
                      <div className="flex-1 h-[1px] bg-zinc-900" />
                    </div>
                    
                    <div className="grid grid-cols-1 gap-4">
                      {groupedEvents[date].map(event => (
                        <EventItem 
                          key={event.id} 
                          event={event} 
                          isExpanded={expandedEventId === event.id}
                          onToggle={() => setExpandedEventId(expandedEventId === event.id ? null : event.id)}
                        />
                      ))}
                    </div>
                  </div>
                ))
              ) : (
                <div className="h-full flex flex-col items-center justify-center py-40 text-zinc-900 opacity-20">
                  <CalendarIcon size={80} className="mb-4" />
                  <span className="text-sm font-black uppercase tracking-[0.5em] italic">No Protocol Captured</span>
                </div>
              )
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

const SessionBadge: React.FC<{ label: string, time: string, active: boolean, flag: string, isPre?: boolean }> = ({ label, time, active, flag, isPre }) => (
  <motion.div 
    animate={{ 
      scale: active ? 1.05 : 0.95,
      opacity: active ? 1 : 0.3,
      zIndex: active ? 10 : 0
    }}
    className={`flex items-center gap-4 p-5 rounded-[2rem] border transition-all duration-500 min-w-[220px] shrink-0 ${active ? 'bg-cyan-500/10 border-cyan-500 shadow-glow-cyan backdrop-blur-3xl' : 'bg-zinc-950/20 border-zinc-900 grayscale'}`}
  >
    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border text-xl transition-all ${active ? 'bg-cyan-500 border-cyan-400 shadow-glow-cyan' : 'bg-zinc-900 border-zinc-800'}`}>
      {flag}
    </div>
    <div className="flex flex-col">
      <div className="flex items-center gap-2">
        <span className={`text-[8px] font-black uppercase tracking-widest italic leading-tight ${active ? 'text-cyan-400' : 'text-zinc-600'}`}>{label}</span>
        {active && <div className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-pulse shadow-glow-cyan" />}
      </div>
      <span className={`text-[12px] font-black italic tracking-tighter uppercase leading-tight mt-0.5 ${active ? 'text-white' : 'text-zinc-700'}`}>{time}</span>
      {active && isPre && (
        <span className="text-[7px] font-black uppercase text-orange-500 animate-pulse mt-1">VOLATILITY PEAK NEAR</span>
      )}
    </div>
  </motion.div>
);

const MetricBox: React.FC<{ icon: React.ReactNode, label: string, value: string }> = ({ icon, label, value }) => (
  <div className="bg-zinc-950/40 border border-zinc-900 p-4 rounded-3xl backdrop-blur-sm flex items-center gap-4 group hover:border-zinc-800 transition-all">
    <div className="w-10 h-10 bg-zinc-900 rounded-xl flex items-center justify-center border border-zinc-800 shadow-lg group-hover:scale-110 transition-transform">
      {icon}
    </div>
    <div className="flex flex-col">
       <span className="text-[8px] font-black text-zinc-700 uppercase tracking-widest italic leading-tight">{label}</span>
       <span className="text-lg font-black text-white italic tracking-tighter uppercase">{value}</span>
    </div>
  </div>
);

const EventItem: React.FC<{ event: any, isExpanded: boolean, onToggle: () => void }> = ({ event, isExpanded, onToggle }) => {
  return (
    <div className={`group bg-zinc-900/20 border-2 rounded-[2.5rem] overflow-hidden transition-all duration-500 ${isExpanded ? 'border-zinc-700 shadow-glow-white bg-zinc-900/40' : 'border-zinc-900/40 hover:border-zinc-800 shadow-xl'}`}>
      <div className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex flex-wrap items-center gap-4 md:gap-6 min-w-0 flex-1">
          <div className="flex items-center gap-3 bg-zinc-950 px-3 md:px-4 py-2 rounded-2xl border border-zinc-900 shadow-inner shrink-0">
            <Clock size={14} className="text-cyan-500" />
            <span className="text-[12px] md:text-sm font-black font-mono tracking-tighter text-white">{event.time}</span>
          </div>
          
          <div className="px-4 md:px-5 py-2 bg-white text-zinc-950 rounded-xl text-[10px] md:text-[11px] font-black uppercase tracking-widest shadow-glow-white shrink-0">
            {event.currency}
          </div>

          <div className={`flex items-center gap-2 px-3 md:px-4 py-2 rounded-xl border shrink-0 ${
            event.impact === 'High' ? 'bg-rose-500/10 border-rose-500/20 text-rose-500 shadow-glow-rose' : 'bg-orange-500/10 border-orange-500/20 text-orange-500 shadow-glow-orange'
          }`}>
            <AlertTriangle size={14} />
            <span className="text-[9px] md:text-[10px] font-black uppercase italic tracking-widest">{event.impact} IMPACT</span>
          </div>

          <div className="min-w-0 flex-1 lg:max-w-md">
            <h4 className="text-[13px] md:text-[15px] font-black text-white uppercase italic tracking-tight leading-tight group-hover:text-cyan-400 transition-colors break-words lg:truncate">
              {event.event}
            </h4>
          </div>
        </div>

        <div className="flex items-center justify-between lg:justify-end gap-6 md:gap-10 lg:gap-14 shrink-0 border-t lg:border-t-0 border-zinc-800/40 pt-6 lg:pt-0 w-full lg:w-auto">
          <div className="flex items-center gap-6 md:gap-8 text-[10px] md:text-[11px] font-black uppercase tabular-nums">
            <div className="flex flex-col">
              <span className="text-zinc-600 text-[8px] md:text-[9px] mb-1 font-black uppercase tracking-widest italic">Prev</span>
              <span className="text-zinc-400 italic leading-none">{event.previous}</span>
            </div>
            <div className="flex flex-col">
              <span className="text-zinc-600 text-[8px] md:text-[9px] mb-1 font-black uppercase tracking-widest italic">Fore</span>
              <span className="text-zinc-400 italic leading-none">{event.forecast}</span>
            </div>
            <div className="flex flex-col">
              <span className="text-zinc-600 text-[8px] md:text-[9px] mb-1 font-black uppercase tracking-widest italic">Actu</span>
              <span className={`italic text-base md:text-lg leading-none ${event.actual ? (parseFloat(event.actual) > parseFloat(event.forecast) ? 'text-emerald-400 text-glow-emerald' : 'text-rose-500 text-glow-rose') : 'text-zinc-800'}`}>
                {event.actual || '—'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {event.trend === 'down' && <TrendingDown size={24} className="text-rose-500 drop-shadow-glow" />}
            {event.trend === 'up' && <TrendingUp size={24} className="text-emerald-500 drop-shadow-glow" />}
            <button 
              onClick={onToggle}
              className={`w-10 h-10 md:w-12 md:h-12 rounded-2xl transition-all flex items-center justify-center ${isExpanded ? 'bg-cyan-500 text-zinc-950 shadow-glow-cyan' : 'text-zinc-600 hover:text-white bg-zinc-950 border border-zinc-800 hover:border-zinc-700 shadow-inner'}`}
            >
              <Info size={20} />
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isExpanded && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="border-t border-zinc-800/60 bg-zinc-950/20">
            <div className="px-8 py-4 bg-zinc-900/40 border-b border-zinc-800/60 flex justify-between items-center">
               <h4 className="text-cyan-400 text-[10px] font-black uppercase italic tracking-[0.4em] text-glow-cyan">Technical Insights</h4>
               <span className="text-zinc-700 text-[9px] font-black uppercase tracking-widest italic">NODE_DEPLOYMENT_{event.id}</span>
            </div>
            
            <div className="divide-y divide-zinc-800/30">
              <SpecRow label="Live Delta">
                <div className="flex flex-wrap gap-8 md:gap-12 text-[11px] md:text-[12px] font-black">
                   <div className="space-x-3"><span className="text-zinc-700 uppercase tracking-widest italic">Previous:</span> <span className="text-white italic">{event.previous}</span></div>
                   <div className="space-x-3"><span className="text-zinc-700 uppercase tracking-widest italic">Forecast:</span> <span className="text-white italic">{event.forecast}</span></div>
                   <div className="space-x-3 flex items-center gap-3">
                      <span className="text-zinc-700 uppercase tracking-widest italic">Outcome:</span> 
                      <span className={`italic ${parseFloat(event.actual) > parseFloat(event.forecast) ? 'text-emerald-400' : 'text-rose-400'}`}>{event.actual}</span>
                      {event.trend === 'down' && <TrendingDown size={16} className="text-rose-500" />}
                      {event.trend === 'up' && <TrendingUp size={16} className="text-emerald-500" />}
                   </div>
                </div>
              </SpecRow>
              <SpecRow label="Source Entity" value={event.specs?.quelle} />
              <SpecRow label="Logic Matrix" value={event.specs?.messung} />
              <SpecRow label="Market Reaction" value={event.specs?.wirkung} />
              <SpecRow label="Cycle Interval" value={event.specs?.frequenz} />
              <SpecRow label="Strategic Rating" value={event.specs?.wichtig} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const SpecRow: React.FC<{ label: string, value?: string, children?: React.ReactNode }> = ({ label, value, children }) => (
  <div className="grid grid-cols-12 px-8 py-5 hover:bg-zinc-900/20 transition-colors">
    <div className="col-span-12 lg:col-span-3 mb-1 lg:mb-0">
      <span className="text-[10px] font-black text-zinc-600 uppercase tracking-widest italic">{label}</span>
    </div>
    <div className="col-span-12 lg:col-span-9">
      {children || <span className="text-[11px] md:text-[12px] font-black text-zinc-300 italic leading-relaxed">{value || 'No entry detected.'}</span>}
    </div>
  </div>
);

export default Calendar;