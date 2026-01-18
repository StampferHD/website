
import React, { useState } from 'react';
import { useTrading } from '../store/TradingContext';
import { translations } from '../translations';
import { 
  User, Globe, Shield, Lock, Server, Link as LinkIcon, 
  Database, ShieldCheck, AlertCircle, ChevronRight, 
  Settings as SettingsIcon, Layout, Monitor, HardDrive, Clock,
  Palette, Zap, EyeOff, Check
} from 'lucide-react';
import { Language, Currency, AppTheme, AccentColor } from '../types';
import { motion, AnimatePresence } from 'framer-motion';

const Settings: React.FC = () => {
  const { state, updateLanguage, updateTimezone, updateTheme, updateAccentColor, updateAnimationsEnabled, updatePrivacyMode } = useTrading();
  const t = translations[state.user.language] || translations.en;
  const isDemo = state.user.isDemo;

  const [activeTab, setActiveTab] = useState<'profile' | 'interface' | 'terminals' | 'sync'>('profile');

  const themes: { id: AppTheme; label: string; color: string }[] = [
    { id: 'OLED', label: 'Pure OLED', color: '#000000' },
    { id: 'Midnight', label: 'Midnight', color: '#09090b' },
    { id: 'Slate', label: 'Professional Slate', color: '#18181b' },
  ];

  const accents: { id: AccentColor; label: string; color: string }[] = [
    { id: 'cyan', label: 'Cyan Glow', color: '#06b6d4' },
    { id: 'emerald', label: 'Emerald Edge', color: '#10b981' },
    { id: 'ruby', label: 'Ruby Red', color: '#f43f5e' },
    { id: 'amber', label: 'Gold Bull', color: '#f59e0b' },
    { id: 'violet', label: 'Deep Violet', color: '#8b5cf6' },
  ];

  const languages: { id: Language; label: string; flag: string }[] = [
    { id: 'en', label: 'English', flag: '🇺🇸' },
    { id: 'de', label: 'Deutsch', flag: '🇩🇪' },
    { id: 'es', label: 'Español', flag: '🇪🇸' },
    { id: 'fr', label: 'Français', flag: '🇫🇷' },
    { id: 'it', label: 'Italiano', flag: '🇮🇹' },
  ];

  const commonTimezones = [
    "UTC", "Europe/London", "Europe/Berlin", "Europe/Paris", "America/New_York", "Asia/Tokyo", "Australia/Sydney"
  ];

  const tabs = [
    { id: 'profile', label: t.identity, icon: User },
    { id: 'interface', label: t.interface, icon: Monitor },
    { id: 'terminals', label: t.terminals, icon: HardDrive },
    { id: 'sync', label: t.cloudSync, icon: Database },
  ] as const;

  return (
    <div className="max-w-6xl mx-auto h-full flex flex-col gap-10 animate-in fade-in duration-500 pb-10 px-2">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 px-2">
        <div className="space-y-1">
          <h1 className="text-4xl font-black text-white italic uppercase tracking-tighter leading-none text-glow-accent">{t.systemConfig}</h1>
          <p className="text-zinc-600 text-[10px] font-black uppercase tracking-[0.4em] ml-0.5">Control Center Core</p>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-10 flex-1 min-h-0 relative">
        <aside className="lg:w-64 shrink-0 flex flex-col gap-2">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-4 px-6 py-4 rounded-[1.5rem] text-[11px] font-black uppercase tracking-widest italic transition-all border ${
                activeTab === tab.id 
                  ? 'bg-zinc-900 text-white border-zinc-800 shadow-glow-accent' 
                  : 'text-zinc-600 border-transparent hover:text-zinc-300'
              }`}
            >
              <tab.icon size={16} className={activeTab === tab.id ? 'text-accent' : ''} />
              {tab.label}
              {activeTab === tab.id && <ChevronRight size={14} className="ml-auto" />}
            </button>
          ))}
        </aside>

        <main className="flex-1 space-y-8 overflow-y-auto no-scrollbar">
          <AnimatePresence mode="wait">
            <motion.div 
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-8"
            >
              {activeTab === 'profile' && (
                <section className="bg-zinc-900/40 border border-zinc-800 rounded-[2.5rem] p-10 space-y-8 relative overflow-hidden group">
                   <div className="absolute top-0 right-0 p-8 opacity-5">
                      <User size={120} className="text-accent" />
                   </div>
                   <div className="space-y-1">
                      <h3 className="text-2xl font-black text-white italic uppercase tracking-tighter leading-none">{t.identity}</h3>
                      <p className="text-[10px] font-black text-zinc-600 uppercase tracking-widest italic leading-none">Global Trader Verification</p>
                   </div>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="bg-zinc-950/60 border border-zinc-900 rounded-[1.5rem] p-6 space-y-4">
                        <span className="text-[9px] font-black text-zinc-600 uppercase tracking-widest italic block">Identity Signature</span>
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center font-black text-white text-lg">
                            {state.user.name.charAt(0)}
                          </div>
                          <span className="text-xl font-black text-white italic uppercase">{state.user.name}</span>
                        </div>
                      </div>
                      <div className="bg-zinc-950/60 border border-zinc-900 rounded-[1.5rem] p-6 space-y-4">
                        <span className="text-[9px] font-black text-zinc-600 uppercase tracking-widest italic block">Current Subscription</span>
                        <div className="flex items-center gap-3">
                          <ShieldCheck size={24} className="text-emerald-500 shadow-glow-emerald" />
                          <span className="text-xl font-black text-emerald-400 italic uppercase">{state.user.plan} Protocol</span>
                        </div>
                      </div>
                   </div>
                </section>
              )}

              {activeTab === 'interface' && (
                <div className="space-y-6">
                  {/* Theme Section */}
                  <div className="bg-zinc-900/40 border border-zinc-800 rounded-[2.5rem] p-10 space-y-8">
                    <div className="flex items-center gap-4">
                      <Palette size={20} className="text-accent" />
                      <div className="space-y-0.5">
                        <h3 className="text-xl font-black text-white italic uppercase tracking-tighter leading-none">{t.themeLabel}</h3>
                        <p className="text-[10px] font-black text-zinc-600 uppercase tracking-widest italic">Terminal Surface Control</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {themes.map(th => (
                        <button
                          key={th.id}
                          onClick={() => updateTheme(th.id)}
                          className={`flex items-center gap-4 p-5 rounded-2xl border transition-all ${
                            state.user.theme === th.id ? 'bg-zinc-800 border-accent shadow-glow-accent' : 'bg-zinc-950 border-zinc-900 hover:border-zinc-800'
                          }`}
                        >
                          <div className="w-8 h-8 rounded-lg border border-zinc-800" style={{ backgroundColor: th.color }} />
                          <span className={`text-[11px] font-black uppercase italic ${state.user.theme === th.id ? 'text-white' : 'text-zinc-600'}`}>{th.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Accent Color Section */}
                  <div className="bg-zinc-900/40 border border-zinc-800 rounded-[2.5rem] p-10 space-y-8">
                    <div className="flex items-center gap-4">
                      <Zap size={20} className="text-accent" />
                      <div className="space-y-0.5">
                        <h3 className="text-xl font-black text-white italic uppercase tracking-tighter leading-none">{t.accentLabel}</h3>
                        <p className="text-[10px] font-black text-zinc-600 uppercase tracking-widest italic">Node Energy Signature</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-4">
                      {accents.map(ac => (
                        <button
                          key={ac.id}
                          onClick={() => updateAccentColor(ac.id)}
                          className={`flex-1 min-w-[140px] flex items-center justify-center gap-3 p-4 rounded-2xl border transition-all ${
                            state.user.accentColor === ac.id ? 'bg-zinc-800 border-accent' : 'bg-zinc-950 border-zinc-900'
                          }`}
                        >
                          <div className="w-5 h-5 rounded-full shadow-lg" style={{ backgroundColor: ac.color }} />
                          <span className={`text-[10px] font-black uppercase italic ${state.user.accentColor === ac.id ? 'text-white' : 'text-zinc-700'}`}>{ac.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Settings Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-zinc-900/40 border border-zinc-800 rounded-[2.5rem] p-10 space-y-6">
                      <h4 className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.3em] italic">Localization Matrix</h4>
                      <div className="space-y-4">
                         <div className="relative group">
                           <select 
                            value={state.user.language} 
                            onChange={(e) => updateLanguage(e.target.value as Language)}
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-6 py-4 text-xs font-black italic text-white outline-none appearance-none focus:border-accent transition-all"
                           >
                             {languages.map(l => <option key={l.id} value={l.id}>{l.label}</option>)}
                           </select>
                           <Globe size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-700 pointer-events-none" />
                         </div>
                         <div className="relative group">
                           <select 
                            value={state.user.timezone} 
                            onChange={(e) => updateTimezone(e.target.value)}
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-6 py-4 text-xs font-black italic text-white outline-none appearance-none focus:border-accent transition-all"
                           >
                             {commonTimezones.map(tz => <option key={tz} value={tz}>{tz}</option>)}
                           </select>
                           <Clock size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-700 pointer-events-none" />
                         </div>
                      </div>
                    </div>

                    <div className="bg-zinc-900/40 border border-zinc-800 rounded-[2.5rem] p-10 space-y-6">
                      <h4 className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.3em] italic">System Performance</h4>
                      <div className="space-y-3">
                         <Toggle label={t.performanceLabel} active={state.user.animationsEnabled} onToggle={updateAnimationsEnabled} />
                         <Toggle label={t.privacyLabel} active={state.user.privacyMode} onToggle={updatePrivacyMode} icon={EyeOff} />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'terminals' && (
                <div className="bg-zinc-900/40 border border-zinc-800 rounded-[2.5rem] p-10 space-y-8">
                   <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <h3 className="text-2xl font-black text-white italic uppercase tracking-tighter leading-none">{t.terminals}</h3>
                        <p className="text-[10px] font-black text-zinc-600 uppercase tracking-widest italic">Terminal Instances</p>
                      </div>
                      <button className="bg-white text-zinc-950 px-6 py-3 rounded-xl text-[10px] font-black uppercase italic tracking-widest shadow-glow-white hover:scale-105 transition-all">New Deployment</button>
                   </div>
                   <div className="space-y-4">
                      {state.accounts.map(acc => (
                        <div key={acc.id} className="bg-zinc-950/60 border border-zinc-900 p-6 rounded-2xl flex items-center justify-between hover:border-accent transition-all group">
                          <div className="flex items-center gap-6">
                            <div className="w-12 h-12 bg-zinc-900 rounded-xl border border-zinc-800 flex items-center justify-center text-zinc-700 group-hover:text-accent group-hover:shadow-glow-accent transition-all">
                              <HardDrive size={24} />
                            </div>
                            <div>
                               <span className="block text-sm font-black text-white italic uppercase tracking-tight">{acc.name}</span>
                               <span className="text-[9px] font-black text-zinc-700 uppercase tracking-[0.2em] italic">{acc.currency} INITIAL ALLOCATION</span>
                            </div>
                          </div>
                          <span className="px-4 py-1.5 bg-zinc-900 border border-zinc-800 rounded-full text-[9px] font-black text-emerald-500 uppercase italic">ACTIVE_NODE</span>
                        </div>
                      ))}
                   </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};

const Toggle = ({ label, active, onToggle, icon: Icon }: any) => (
  <button 
    onClick={() => onToggle(!active)}
    className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all ${
      active ? 'bg-accent/5 border-accent/20' : 'bg-zinc-950 border-zinc-900 hover:border-zinc-800'
    }`}
  >
    <div className="flex items-center gap-3">
      {Icon && <Icon size={14} className={active ? 'text-accent' : 'text-zinc-700'} />}
      <span className={`text-[10px] font-black uppercase italic ${active ? 'text-white' : 'text-zinc-600'}`}>{label}</span>
    </div>
    <div className={`w-10 h-6 rounded-full relative transition-colors ${active ? 'bg-accent shadow-glow-accent' : 'bg-zinc-800'}`}>
       <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${active ? 'left-5' : 'left-1'}`} />
    </div>
  </button>
);

export default Settings;
