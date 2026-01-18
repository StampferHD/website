import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, LayoutDashboard, BookOpen, PlayCircle, Calculator, Newspaper, CheckSquare, Zap, Target, Activity, Shield, Play, Globe, ChevronDown, Rocket } from 'lucide-react';
import { useTrading } from '../store/TradingContext';
import { translations } from '../translations';
import { Language } from '../types';

interface LandingProps {
  onGetStarted: () => void;
  onLogin: () => void;
}

const Landing: React.FC<LandingProps> = ({ onGetStarted, onLogin }) => {
  const { loginAsDemo, fastLogin, state, updateLanguage } = useTrading();
  const [showLangMenu, setShowLangMenu] = useState(false);
  const t = translations[state.user.language] || translations.en;

  const languages: { id: Language; label: string; flag: string }[] = [
    { id: 'en', label: 'English', flag: '🇺🇸' },
    { id: 'de', label: 'Deutsch', flag: '🇩🇪' },
    { id: 'es', label: 'Español', flag: '🇪🇸' },
    { id: 'fr', label: 'Français', flag: '🇫🇷' },
    { id: 'it', label: 'Italiano', flag: '🇮🇹' },
  ];

  return (
    <div className="bg-[#09090b] text-white min-h-screen selection:bg-cyan-500 selection:text-zinc-950 overflow-x-hidden">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 h-20 bg-[#09090b]/80 backdrop-blur-xl border-b border-white/5 z-[100] px-8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-cyan-500 rounded-lg flex items-center justify-center shadow-glow-cyan">
            <TrendingUp size={18} className="text-zinc-950" strokeWidth={3} />
          </div>
          <span className="text-lg font-black uppercase italic tracking-tighter">TradingHub</span>
        </div>
        
        <div className="flex items-center gap-4 sm:gap-8">
          {/* Fast Access Button in Nav */}
          <button 
            onClick={fastLogin}
            className="hidden md:flex items-center gap-2 px-4 py-2 bg-zinc-900 border border-cyan-500/20 text-cyan-400 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-cyan-500/10 transition-all italic"
          >
            <Rocket size={14} className="animate-pulse" /> {t.landing.quickAccess}
          </button>

          {/* Language Selector */}
          <div className="relative">
            <button 
              onClick={() => setShowLangMenu(!showLangMenu)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-white/5 bg-white/5 hover:bg-white/10 transition-colors"
            >
              <Globe size={14} className="text-cyan-500" />
              <span className="text-[10px] font-black uppercase tracking-widest hidden sm:inline">{languages.find(l => l.id === state.user.language)?.label}</span>
              <ChevronDown size={12} className={`transition-transform duration-300 ${showLangMenu ? 'rotate-180' : ''}`} />
            </button>
            
            <AnimatePresence>
              {showLangMenu && (
                <motion.div 
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute top-full right-0 mt-2 w-40 bg-zinc-900 border border-white/10 rounded-xl overflow-hidden shadow-2xl z-50"
                >
                  {languages.map((lang) => (
                    <button
                      key={lang.id}
                      onClick={() => {
                        updateLanguage(lang.id);
                        setShowLangMenu(false);
                      }}
                      className={`w-full flex items-center gap-3 px-4 py-3 text-[10px] font-black uppercase tracking-widest text-left transition-colors hover:bg-white/5 ${state.user.language === lang.id ? 'text-cyan-400 bg-cyan-400/5' : 'text-zinc-400'}`}
                    >
                      <span>{lang.flag}</span>
                      {lang.label}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button onClick={onLogin} className="text-xs font-black uppercase tracking-widest text-zinc-400 hover:text-white transition-colors">Login</button>
          <button onClick={onGetStarted} className="bg-white text-zinc-950 px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-glow-white hover:scale-105 transition-all italic">{t.landing.getStarted}</button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-40 pb-32 px-8 flex flex-col items-center text-center overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[800px] bg-gradient-to-b from-cyan-500/10 to-transparent blur-[120px] pointer-events-none" />
        
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
          <h1 className="text-7xl md:text-9xl font-black italic uppercase tracking-tighter leading-[0.9] mb-8">
            {t.landing.heroTitle}<br /><span className="text-cyan-500">{t.landing.heroMaster}</span> {t.landing.heroYour}
          </h1>
          <p className="text-zinc-500 max-w-xl mx-auto text-lg mb-12 font-medium">
            {t.landing.heroSub}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
            <button onClick={onGetStarted} className="bg-cyan-500 text-zinc-950 px-10 py-5 rounded-2xl text-[12px] font-black uppercase tracking-[0.2em] shadow-glow-cyan hover:scale-105 transition-all italic">{t.landing.createAccount}</button>
            <button 
              onClick={fastLogin} 
              className="bg-white text-zinc-950 px-10 py-5 rounded-2xl text-[12px] font-black uppercase tracking-[0.2em] shadow-glow-white hover:scale-105 transition-all italic flex items-center gap-3"
            >
              <Rocket size={18} className="fill-current" /> {t.landing.fastLogin} (160k Acc)
            </button>
            <button onClick={loginAsDemo} className="bg-zinc-900 border border-zinc-800 text-cyan-400 px-10 py-5 rounded-2xl text-[12px] font-black uppercase tracking-[0.2em] hover:bg-zinc-800 transition-all italic flex items-center gap-3">
              <Play size={16} fill="currentColor" /> {t.landing.demoMode}
            </button>
          </div>
        </motion.div>
      </section>

      {/* Feature Grid */}
      <section className="py-32 px-8 max-w-7xl mx-auto">
        <div className="text-center mb-24">
          <h2 className="text-4xl font-black italic uppercase tracking-tighter mb-4">{t.landing.featuresTitle}</h2>
          <div className="w-12 h-1 bg-cyan-500 mx-auto rounded-full shadow-glow-cyan" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <FeatureCard icon={LayoutDashboard} title={t.landing.feature1Title} desc={t.landing.feature1Desc} />
          <FeatureCard icon={BookOpen} title={t.landing.feature2Title} desc={t.landing.feature2Desc} />
          <FeatureCard icon={PlayCircle} title={t.landing.feature3Title} desc={t.landing.feature3Desc} />
          <FeatureCard icon={Calculator} title={t.landing.feature4Title} desc={t.landing.feature4Desc} />
          <FeatureCard icon={Newspaper} title={t.landing.feature5Title} desc={t.landing.feature5Desc} />
          <FeatureCard icon={CheckSquare} title={t.landing.feature6Title} desc={t.landing.feature6Desc} />
        </div>
      </section>

      {/* Pricing Teaser */}
      <section className="py-32 bg-zinc-900/30 border-y border-white/5 px-8">
        <div className="max-w-7xl mx-auto flex flex-col items-center">
          <h2 className="text-4xl font-black italic uppercase tracking-tighter mb-20">{t.landing.pricingTitle}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full">
            <PricingCard title="Bronze" price="9,99€" color="zinc-400" features={['Dashboard', 'Journey', 'Calculator', 'Checklists']} billedLabel={t.landing.billedMonthly} buttonLabel={t.landing.startTrial} />
            <PricingCard title="Silver" price="19,99€" color="cyan-500" features={['Dashboard', 'Journey', 'News', 'Calculator', 'Checklists']} popularLabel={t.landing.popular} billedLabel={t.landing.billedMonthly} buttonLabel={t.landing.startTrial} popular />
            <PricingCard title="Gold" price="29,99€" color="yellow-500" features={['Dashboard', 'Journey', 'News', 'Replay', 'All Pro Tools']} billedLabel={t.landing.billedMonthly} buttonLabel={t.landing.startTrial} />
          </div>
          <button className="mt-16 text-[10px] font-black uppercase tracking-widest text-zinc-500 hover:text-cyan-400 transition-colors">Compare all plans</button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-8 border-t border-white/5 bg-zinc-950/50">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8 opacity-40">
          <div className="flex items-center gap-3 grayscale">
            <TrendingUp size={16} className="text-cyan-500" />
            <span className="text-xs font-black uppercase italic">TradingHub</span>
          </div>
          <div className="flex gap-8 text-[9px] font-black uppercase tracking-widest">
            <a href="#" className="hover:text-white transition-colors">Imprint</a>
            <a href="#" className="hover:text-white transition-colors">Privacy</a>
            <a href="#" className="hover:text-white transition-colors">T&C</a>
            <a href="#" className="hover:text-white transition-colors">Contact</a>
          </div>
          <span className="text-[9px] font-bold">© 2025 TradingHub World. All rights reserved.</span>
        </div>
      </footer>
    </div>
  );
};

const FeatureCard = ({ icon: Icon, title, desc }: any) => (
  <motion.div whileHover={{ y: -10 }} className="bg-zinc-900/50 border border-white/5 p-10 rounded-[3rem] hover:border-cyan-500/20 transition-all group">
    <div className="w-14 h-14 bg-zinc-950 rounded-2xl flex items-center justify-center mb-8 border border-white/5 group-hover:bg-cyan-500 group-hover:text-zinc-950 transition-all shadow-xl">
      <Icon size={24} />
    </div>
    <h3 className="text-xl font-black italic uppercase tracking-tighter mb-4">{title}</h3>
    <p className="text-zinc-500 text-sm leading-relaxed">{desc}</p>
  </motion.div>
);

const PricingCard = ({ title, price, features, popular, color, popularLabel, billedLabel, buttonLabel }: any) => (
  <div className={`bg-zinc-900/50 border ${popular ? 'border-cyan-500/40' : 'border-white/5'} p-12 rounded-[3.5rem] flex flex-col items-center text-center relative overflow-hidden`}>
    {popular && <div className="absolute top-6 right-6 bg-cyan-500 text-zinc-950 px-4 py-1 rounded-full text-[8px] font-black uppercase italic tracking-widest">{popularLabel}</div>}
    <h3 className={`text-2xl font-black italic uppercase tracking-tighter mb-2 text-${color}`}>{title}</h3>
    <div className="flex items-baseline gap-1 mb-10">
      <span className="text-4xl font-black italic">{price}</span>
      <span className="text-zinc-600 text-[10px] font-black uppercase italic">{billedLabel}</span>
    </div>
    <ul className="space-y-4 mb-12 w-full">
      {features.map((f: any) => (
        <li key={f} className="flex items-center gap-3 text-[10px] font-black uppercase tracking-widest text-zinc-400">
          <Zap size={10} className="text-cyan-500" /> {f}
        </li>
      ))}
    </ul>
    <button className={`w-full py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest italic transition-all ${popular ? 'bg-cyan-500 text-zinc-950 shadow-glow-cyan' : 'bg-zinc-800 text-white hover:bg-zinc-700'}`}>{buttonLabel}</button>
  </div>
);

export default Landing;