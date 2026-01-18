
import React from 'react';
import { 
  LayoutDashboard, 
  BookOpen, 
  Newspaper, 
  Calculator, 
  CheckSquare, 
  PlayCircle, 
  Settings,
  TrendingUp,
  Lock
} from 'lucide-react';
import { useTrading } from '../store/TradingContext';
import { translations } from '../translations';
import { motion } from 'framer-motion';

interface SidebarProps {
  currentView: string;
  onNavigate: (view: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, onNavigate }) => {
  const { state } = useTrading();
  const t = translations[state.user.language] || translations.en;
  const isDemo = state.user.isDemo;

  const menuItems = [
    { id: 'dashboard', icon: LayoutDashboard, label: t.dashboard },
    { id: 'journal', icon: BookOpen, label: t.journal },
    { id: 'calendar', icon: Newspaper, label: t.news },
    { id: 'calculator', icon: Calculator, label: t.calculator },
    { id: 'checklists', icon: CheckSquare, label: t.checklists },
    { id: 'replay', icon: PlayCircle, label: t.replay },
  ];

  return (
    <div className="w-64 bg-[#09090b] border-r border-zinc-900 flex flex-col h-full relative shadow-2xl overflow-y-auto no-scrollbar shrink-0">
      <div className="px-8 py-10 flex items-center justify-start">
        <motion.div 
          whileHover={{ scale: 1.02 }}
          onClick={() => onNavigate('dashboard')}
          className="flex items-center gap-3 cursor-pointer group"
        >
          <div className="w-9 h-9 bg-cyan-500 rounded-xl flex items-center justify-center shadow-glow-cyan transform -rotate-2 transition-all shrink-0">
            <TrendingUp className="text-zinc-950 w-5 h-5" strokeWidth={3} />
          </div>
          <div className="flex flex-col">
            <h1 className="text-xl font-black tracking-tighter text-white uppercase italic leading-none">TradingHub</h1>
          </div>
        </motion.div>
      </div>

      <nav className="flex-1 px-6 space-y-1.5 mt-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <motion.button
              key={item.id}
              whileHover={{ x: 4 }}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center gap-4 px-5 py-3.5 rounded-2xl transition-all duration-300 group relative ${
                isActive 
                  ? 'bg-zinc-900 text-cyan-400 font-bold border border-zinc-800' 
                  : 'text-zinc-500 hover:text-zinc-200'
              }`}
            >
              <Icon size={16} strokeWidth={isActive ? 2.5 : 2} className={isActive ? 'text-cyan-400 drop-shadow-[0_0_8px_rgba(6,182,212,0.5)]' : 'group-hover:text-cyan-500'} />
              <span className="text-[11px] uppercase tracking-[0.1em] font-black truncate">{item.label}</span>
              {isActive && (
                <motion.div 
                  layoutId="sidebar-active"
                  className="absolute left-0 top-3 bottom-3 w-1 bg-cyan-500 rounded-full shadow-glow-cyan" 
                />
              )}
            </motion.button>
          );
        })}
      </nav>

      <div className="p-6 mt-auto space-y-4">
        <motion.button
          whileHover={!isDemo ? { x: 4 } : {}}
          onClick={() => !isDemo && onNavigate('settings')}
          className={`w-full flex items-center gap-4 px-5 py-3.5 rounded-2xl transition-all duration-300 group relative ${
            currentView === 'settings' 
              ? 'bg-zinc-900 text-cyan-400 border border-zinc-800 font-black' 
              : isDemo ? 'text-zinc-700 cursor-not-allowed' : 'text-zinc-500 hover:text-zinc-200 font-bold'
          }`}
        >
          <Settings size={16} className={currentView === 'settings' ? 'text-cyan-400' : isDemo ? 'text-zinc-800' : 'group-hover:rotate-45 transition-transform duration-500'} />
          <span className="text-[11px] uppercase tracking-[0.1em] font-black">{t.settings}</span>
          {isDemo && <Lock size={12} className="ml-auto text-zinc-800" />}
        </motion.button>

        <div className="bg-zinc-950 rounded-[2rem] p-4 border border-zinc-900 relative overflow-hidden group shadow-glow-white">
          <div className="flex items-center justify-between relative z-10">
            <span className="font-black text-white text-[9px] tracking-[0.2em] italic uppercase">{isDemo ? 'DEMO' : state.user.plan} ACCESS</span>
            <div className={`w-1 h-1 rounded-full animate-pulse ${isDemo ? 'bg-zinc-700' : 'bg-cyan-500 shadow-glow-cyan'}`} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
