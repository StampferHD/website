import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import { useTrading } from '../store/TradingContext';
import { Menu, ChevronDown, Database, Lock, Clock } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  currentView: string;
  onNavigate: (view: string) => void;
}

const Layout: React.FC<LayoutProps> = ({ children, currentView, onNavigate }) => {
  const { state, setActiveAccount, lastSaved } = useTrading();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const isDemo = state.user.isDemo;
  
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleNavigate = (view: string) => {
    onNavigate(view);
    setIsMobileMenuOpen(false);
  };

  // Format the time according to the user's selected timezone
  const formattedTime = currentTime.toLocaleTimeString([], { 
    hour: '2-digit', 
    minute: '2-digit', 
    second: '2-digit', 
    hour12: false,
    timeZone: state.user.timezone 
  });

  return (
    <div className="flex min-h-screen bg-[#09090b] text-zinc-100 overflow-x-hidden">
      <div className={`
        fixed inset-0 z-[100] transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0 md:inset-auto md:z-auto
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div 
          className={`absolute inset-0 bg-black/60 backdrop-blur-sm md:hidden transition-opacity ${isMobileMenuOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
          onClick={() => setIsMobileMenuOpen(false)}
        />
        <Sidebar currentView={currentView} onNavigate={handleNavigate} />
      </div>
      
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
        <header className="h-16 md:h-14 border-b border-zinc-900 bg-[#09090b]/80 backdrop-blur-md flex items-center justify-between px-4 md:px-6 shrink-0 z-50">
          <div className="flex items-center gap-3 md:gap-4">
            <button 
              onClick={() => setIsMobileMenuOpen(true)}
              className="p-2 -ml-2 text-zinc-400 hover:text-white md:hidden"
            >
              <Menu size={24} />
            </button>

            <div className="flex items-center gap-2">
              <div className="relative group">
                <select 
                  disabled={isDemo}
                  value={state.activeAccountId}
                  onChange={(e) => setActiveAccount(e.target.value)}
                  className={`bg-zinc-900/50 text-zinc-200 text-[11px] md:text-xs font-black pl-4 pr-10 py-2 rounded-xl border border-zinc-800 transition-all appearance-none italic uppercase tracking-tighter ${isDemo ? 'cursor-not-allowed border-zinc-900 text-zinc-600' : 'hover:border-cyan-500/50 cursor-pointer'}`}
                >
                  {state.accounts.map(acc => (
                    <option key={acc.id} value={acc.id}>{acc.name}</option>
                  ))}
                </select>
                <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
                {isDemo && <Lock size={10} className="absolute -top-1 -right-1 text-zinc-700 bg-zinc-950 rounded-full p-0.5" />}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 md:gap-6">
            {/* Live Terminal Clock - Only showing the live time */}
            <div className="hidden sm:flex items-center gap-3 px-4 py-1.5 bg-zinc-950/50 rounded-xl border border-zinc-900/50 shadow-inner">
               <div className="flex items-center gap-2.5">
                  <div className="w-1 h-1 rounded-full bg-cyan-500 animate-pulse shadow-glow-cyan" />
                  <span className="text-[14px] font-black text-white font-mono tracking-tighter tabular-nums text-glow-cyan">
                    {formattedTime}
                  </span>
               </div>
               <Clock size={14} className="text-zinc-700" />
            </div>

            {lastSaved && !isDemo && (
              <div className="hidden lg:flex items-center gap-2.5 px-4 py-1.5 bg-zinc-950/50 rounded-full border border-zinc-900/50">
                <Database size={12} className="text-emerald-500" />
                <span className="text-[9px] font-black text-zinc-600 uppercase tracking-widest">
                  Synced: {lastSaved.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                </span>
              </div>
            )}
            
            <button 
              onClick={() => !isDemo && handleNavigate('settings')}
              className={`flex items-center gap-3 p-1 rounded-full transition-all ${isDemo ? 'cursor-not-allowed opacity-50' : 'hover:bg-zinc-900'}`}
            >
              <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center font-black text-white text-xs uppercase italic transform -rotate-3 hover:rotate-0 transition-transform shadow-xl">
                {state.user.name.charAt(0)}
              </div>
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar">
          <div className="p-4 sm:p-6 md:p-8 lg:p-10 max-w-screen-2xl mx-auto w-full">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Layout;