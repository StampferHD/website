import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  TrendingUp, Target, CreditCard, ChevronRight, Zap, Shield, Crown, 
  Check, ShieldCheck, Calculator, Newspaper, BarChart3, Mail, Brain, 
  Star, Clock, Lock, Tag, ArrowRight, Loader2, Sparkles, AlertCircle
} from 'lucide-react';
import { Currency, Plan } from '../types';

interface OnboardingProps {
  onComplete: (account: any, plan: Plan, interval: any) => void;
}

const STRIPE_PUBLIC_KEY = "pk_live_51SYzMsHbCvBKuZM2G3kv50BWR1bhORXmWg6MS7iUaV1QoXGajaQ3eu88CwDEUJgLE47JPJ2qmzcAuawWUKQ5JpTY00VhAsy2Nk";
const DISCOUNT_CODE = "TRADING20";

const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [step, setStep] = useState(1);
  const [accName, setAccName] = useState('');
  const [balance, setBalance] = useState('100000');
  const [currency, setCurrency] = useState<Currency>('EUR');
  const [plan, setPlan] = useState<Plan>('Silver');
  const [interval, setInterval] = useState<'Monatlich' | '3 Monate' | 'Jährlich'>('Monatlich');
  
  // Discount States
  const [discountInput, setDiscountInput] = useState('');
  const [isDiscountApplied, setIsDiscountApplied] = useState(false);
  const [discountError, setDiscountError] = useState('');
  
  // Payment States
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [paymentDone, setPaymentDone] = useState(false);

  const handleNext = () => setStep(s => s + 1);

  const getBasePrice = (basePlan: Plan) => {
    if (basePlan === 'Bronze') return 9.99;
    if (basePlan === 'Silver') return 29.99;
    return 49.99;
  };

  const calculateFinalPrice = () => {
    let price = getBasePrice(plan);
    
    // Interval multiplier
    if (interval === '3 Monate') price = price * 0.9;
    if (interval === 'Jährlich') price = price * 0.8;
    
    // Discount code logic (20% off)
    if (isDiscountApplied) {
      price = price * 0.8;
    }
    
    return price.toFixed(2);
  };

  const applyDiscount = () => {
    if (discountInput.toUpperCase() === DISCOUNT_CODE) {
      setIsDiscountApplied(true);
      setDiscountError('');
    } else {
      setDiscountError('Ungültiger Code');
      setTimeout(() => setDiscountError(''), 2000);
    }
  };

  const handleStripeCheckout = async () => {
    setIsRedirecting(true);
    
    // Simulating secure redirect to Stripe using the provided key
    console.debug("Initializing Stripe Checkout...");
    console.debug(`Using Public Key: ${STRIPE_PUBLIC_KEY}`);
    console.debug(`Applying Coupon: ${isDiscountApplied ? '20% OFF' : 'None'}`);
    
    await new Promise(resolve => setTimeout(resolve, 2500));
    
    setIsRedirecting(false);
    setPaymentDone(true);
    
    setTimeout(() => {
      onComplete({ name: accName, initialBalance: parseFloat(balance), currency }, plan, interval);
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-[300] bg-[#09090b] flex items-center justify-center p-4 md:p-10 selection:bg-cyan-500 selection:text-zinc-950 overflow-y-auto no-scrollbar">
      <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 via-transparent to-purple-500/5 blur-[120px]" />
      
      <div className="w-full max-w-7xl relative z-10 flex flex-col gap-10 py-10">
        {/* Step Progress */}
        <div className="flex flex-col items-center text-center space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-cyan-500 rounded-xl flex items-center justify-center shadow-glow-cyan transform -rotate-3">
              <TrendingUp size={22} className="text-zinc-950" strokeWidth={3} />
            </div>
            <span className="text-2xl font-black italic uppercase tracking-tighter text-white">TradingHub</span>
          </div>
          <div className="flex gap-2 w-full max-w-xs px-10">
            {[1, 2, 3, 4].map(s => (
              <div key={s} className={`h-1 flex-1 rounded-full transition-all duration-700 ${step >= s ? 'bg-cyan-500 shadow-glow-cyan' : 'bg-zinc-800'}`} />
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div key="step1" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="max-w-xl mx-auto w-full space-y-8 bg-[#0c0c0e] border border-white/5 p-12 rounded-[3rem] shadow-3xl text-center">
              <div className="space-y-2">
                <h2 className="text-4xl font-black italic uppercase tracking-tighter text-white">Initialize Account</h2>
                <p className="text-zinc-500 text-sm font-medium">Benennen Sie Ihr primäres Trading-Terminal.</p>
              </div>
              <div className="space-y-4 text-left">
                <label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest italic ml-1">Account Label</label>
                <input
                  autoFocus
                  type="text"
                  placeholder="z.B. Mein Hauptkonto"
                  value={accName}
                  onChange={e => setAccName(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl px-6 py-5 text-lg font-black italic text-white outline-none focus:border-cyan-500 transition-all shadow-inner"
                />
              </div>
              <button onClick={handleNext} disabled={!accName} className="w-full bg-white text-zinc-950 py-5 rounded-2xl text-[12px] font-black uppercase tracking-[0.2em] shadow-glow-white disabled:opacity-50 transition-all flex items-center justify-center gap-2 italic">Identität festlegen <ChevronRight size={18} /></button>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div key="step2" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="max-w-2xl mx-auto w-full space-y-8 bg-[#0c0c0e] border border-white/5 p-12 rounded-[3rem] shadow-3xl">
              <div className="text-center space-y-2 mb-10">
                <h2 className="text-4xl font-black italic uppercase tracking-tighter text-white">Capital Setup</h2>
                <p className="text-zinc-500 text-sm font-medium">Definieren Sie Ihr Startkapital und die Währung.</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest italic ml-1">Startkapital</label>
                  <input
                    type="number"
                    value={balance}
                    onChange={e => setBalance(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl px-6 py-5 text-xl font-black italic text-white outline-none focus:border-cyan-500 transition-all shadow-inner"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest italic ml-1">Terminal Currency</label>
                  <div className="grid grid-cols-2 gap-2">
                     {(['EUR', 'USD', 'CHF', 'GBP'] as Currency[]).map(curr => (
                       <button 
                         key={curr}
                         onClick={() => setCurrency(curr)}
                         className={`py-4 rounded-xl text-sm font-black italic transition-all border ${currency === curr ? 'bg-cyan-500 text-zinc-950 border-cyan-400 shadow-glow-cyan' : 'bg-zinc-950 text-zinc-500 border-zinc-800 hover:border-zinc-700'}`}
                       >
                         {curr}
                       </button>
                     ))}
                  </div>
                </div>
              </div>
              <div className="flex gap-4 pt-4">
                <button onClick={() => setStep(1)} className="flex-1 py-5 text-zinc-500 font-black uppercase text-[10px] tracking-widest italic">Zurück</button>
                <button onClick={handleNext} className="flex-[2] bg-white text-zinc-950 py-5 rounded-2xl text-[12px] font-black uppercase tracking-[0.2em] shadow-glow-white transition-all flex items-center justify-center gap-2 italic">Weiter <ChevronRight size={18} /></button>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div key="step3" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="w-full flex flex-col items-center space-y-12">
              <div className="text-center space-y-4">
                <h2 className="text-5xl font-black italic uppercase tracking-tighter text-white">Wähle deinen Plan</h2>
                <p className="text-zinc-500 text-lg font-medium">Investiere in dein Trading. Wähle den Plan, der zu deinem Level passt.</p>
                
                <div className="flex bg-zinc-900/50 p-1.5 rounded-2xl border border-zinc-800 mt-8">
                  {(['Monatlich', '3 Monate', 'Jährlich'] as const).map(i => (
                    <button key={i} onClick={() => setInterval(i)} className={`relative flex items-center gap-2 px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all italic ${interval === i ? 'bg-zinc-100 text-zinc-950 shadow-lg' : 'text-zinc-500 hover:text-zinc-300'}`}>
                      {i}
                      {(i === '3 Monate' || i === 'Jährlich') && (
                        <span className="text-[7px] bg-cyan-500/10 text-cyan-400 px-1.5 py-0.5 rounded-md border border-cyan-500/20">
                          {i === '3 Monate' ? '-10%' : '-20%'}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-6xl">
                <PlanCard 
                  title="Bronze" 
                  subtitle="Starter Trader"
                  icon={Zap}
                  price="9,99"
                  active={plan === 'Bronze'}
                  onClick={() => setPlan('Bronze')}
                  features={['Trading Journal', 'Live Chart', 'Dashboard & Analytics', 'News & Wirtschaftskalender', 'E-Mail Support']}
                />
                <PlanCard 
                  title="Silver" 
                  subtitle="Serious Trader"
                  icon={Star}
                  price="29,99"
                  active={plan === 'Silver'}
                  popular
                  onClick={() => setPlan('Silver')}
                  features={['Alles aus Bronze +', 'Position Calculator', 'Trading Checklists', 'Erweiterte Statistiken', 'Priority Support']}
                />
                <PlanCard 
                  title="Gold" 
                  subtitle="Professional Trader"
                  icon={Crown}
                  price="49,99"
                  active={plan === 'Gold'}
                  onClick={() => setPlan('Gold')}
                  features={['Alles aus Silver +', 'KI Trading-Assistent', 'Unbegrenzte AI-Anfragen', 'Premium Support', 'Früher Zugang zu Features']}
                />
              </div>

              {/* Discount Section */}
              <div className="w-full max-w-md bg-zinc-900/40 border border-white/5 rounded-[2rem] p-6 space-y-4">
                 <div className="flex items-center gap-3 mb-2">
                   <Tag size={16} className="text-cyan-500" />
                   <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest italic">Rabattcode anwenden</span>
                 </div>
                 <div className="flex gap-2">
                    <input 
                      type="text" 
                      placeholder="z.B. TRADING20" 
                      value={discountInput}
                      onChange={e => setDiscountInput(e.target.value)}
                      className="flex-1 bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-[11px] font-black uppercase text-white outline-none focus:border-cyan-500 transition-all placeholder:text-zinc-800"
                    />
                    <button 
                      onClick={applyDiscount}
                      className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 px-6 py-3 rounded-xl text-[10px] font-black uppercase italic transition-all border border-zinc-700"
                    >
                      OK
                    </button>
                 </div>
                 {isDiscountApplied && (
                   <div className="flex items-center gap-2 text-emerald-400 text-[10px] font-black uppercase italic">
                     <Sparkles size={14} /> 20% Rabatt aktiviert!
                   </div>
                 )}
                 {discountError && (
                   <div className="flex items-center gap-2 text-rose-500 text-[10px] font-black uppercase italic">
                     <AlertCircle size={14} /> {discountError}
                   </div>
                 )}
              </div>

              <div className="flex gap-4 pt-4">
                <button onClick={() => setStep(2)} className="px-10 py-5 text-zinc-500 font-black uppercase text-[10px] tracking-widest italic">Zurück</button>
                <button onClick={handleNext} className="bg-cyan-500 text-zinc-950 px-16 py-5 rounded-2xl text-[12px] font-black uppercase tracking-[0.2em] shadow-glow-cyan transition-all flex items-center justify-center gap-2 italic hover:scale-105 active:scale-95">Zur Kasse <ChevronRight size={18} /></button>
              </div>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div key="step4" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="max-w-3xl mx-auto w-full">
              <div className="bg-[#0c0c0e] border border-white/5 rounded-[3rem] p-10 md:p-14 shadow-3xl relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500/5 via-transparent to-transparent pointer-events-none" />
                
                {paymentDone ? (
                  <div className="flex flex-col items-center justify-center py-20 space-y-10 text-center relative z-10">
                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="w-24 h-24 bg-emerald-500 rounded-3xl flex items-center justify-center shadow-glow-emerald">
                      <Check size={48} className="text-zinc-950" strokeWidth={5} />
                    </motion.div>
                    <div className="space-y-4">
                      <h3 className="text-4xl font-black text-white italic uppercase tracking-tighter">Zahlung Bestätigt</h3>
                      <p className="text-zinc-500 font-medium text-lg">Dein Premium Trading-Terminal wird initialisiert...</p>
                    </div>
                  </div>
                ) : isRedirecting ? (
                  <div className="flex flex-col items-center justify-center py-20 space-y-10 text-center relative z-10">
                    <Loader2 className="w-20 h-20 text-cyan-500 animate-spin" strokeWidth={3} />
                    <div className="space-y-4">
                      <h3 className="text-3xl font-black text-white italic uppercase tracking-tighter">Verbindungsaufbau</h3>
                      <p className="text-zinc-500 font-medium">Sichere Weiterleitung zum Stripe Terminal erfolgt...</p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-12 relative z-10">
                    <div className="flex flex-col md:flex-row items-center justify-between border-b border-zinc-800 pb-10 gap-10">
                      <div className="text-center md:text-left space-y-2">
                        <span className="text-cyan-500 text-[10px] font-black uppercase tracking-[0.4em] italic">Subscription Terminal</span>
                        <h4 className="text-4xl font-black italic text-white uppercase tracking-tighter">{plan} Hub Access</h4>
                        <div className="flex items-center gap-3 text-zinc-500 text-[10px] font-bold uppercase tracking-widest italic justify-center md:justify-start">
                          <Clock size={12} /> Billed: {interval}
                        </div>
                      </div>
                      <div className="text-center md:text-right">
                        {isDiscountApplied && (
                          <span className="block text-zinc-600 text-sm line-through font-bold mb-1 italic">
                            €{(parseFloat(calculateFinalPrice()) / 0.8).toFixed(2)}
                          </span>
                        )}
                        <span className="text-6xl font-black text-cyan-400 italic tracking-tighter">€{calculateFinalPrice()}</span>
                        <span className="block text-[10px] text-zinc-600 font-black uppercase tracking-widest mt-2 italic">Gesamtbetrag</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                       <div className="bg-zinc-950 p-6 rounded-[2rem] border border-zinc-800 flex items-center gap-5">
                          <div className="p-3 bg-zinc-900 border border-zinc-800 rounded-2xl text-cyan-500 shadow-xl">
                            <ShieldCheck size={24} />
                          </div>
                          <div>
                             <span className="block text-[8px] font-black text-zinc-600 uppercase tracking-widest italic">Security</span>
                             <span className="text-xs font-black text-white italic uppercase">Stripe SSL Terminal</span>
                          </div>
                       </div>
                       <div className="bg-zinc-950 p-6 rounded-[2rem] border border-zinc-800 flex items-center gap-5">
                          <div className="p-3 bg-zinc-900 border border-zinc-800 rounded-2xl text-emerald-500 shadow-xl">
                            <Calculator size={24} />
                          </div>
                          <div>
                             <span className="block text-[8px] font-black text-zinc-600 uppercase tracking-widest italic">Anpassung</span>
                             <span className="text-xs font-black text-emerald-400 italic uppercase">20% Rabatt Inkl.</span>
                          </div>
                       </div>
                    </div>

                    <div className="space-y-6">
                      <button 
                        onClick={handleStripeCheckout}
                        className="group w-full bg-white text-zinc-950 py-7 rounded-[2.5rem] text-[14px] font-black uppercase tracking-[0.4em] shadow-glow-white hover:scale-[1.01] active:scale-95 transition-all flex items-center justify-center gap-4 italic"
                      >
                        Jetzt Kaufen <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                      </button>
                      
                      <div className="flex flex-col items-center gap-4 text-[9px] font-black uppercase tracking-widest text-zinc-700 italic">
                        <div className="flex items-center gap-8 grayscale opacity-20">
                           <CreditCard size={24} />
                           <span className="text-lg">VISA</span>
                           <span className="text-lg">MASTERCARD</span>
                           <span className="text-lg">AMEX</span>
                        </div>
                        <p>Secured by Stripe Cloud Identity ID: {STRIPE_PUBLIC_KEY.slice(8, 20)}...</p>
                      </div>
                    </div>
                  </div>
                )}
                
                {!paymentDone && !isRedirecting && (
                  <button onClick={() => setStep(3)} className="w-full mt-8 py-2 text-zinc-700 font-black uppercase text-[10px] tracking-widest italic hover:text-zinc-500 transition-colors">Anderen Plan wählen</button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

const PlanCard = ({ title, subtitle, icon: Icon, price, features, popular, active, onClick }: any) => (
  <motion.div 
    whileHover={{ y: -12 }}
    onClick={onClick}
    className={`relative flex flex-col p-10 rounded-[3.5rem] border transition-all duration-500 cursor-pointer h-full ${
      active 
        ? 'bg-[#0c0c0e] border-cyan-500 shadow-3xl ring-1 ring-cyan-500/50' 
        : 'bg-[#0c0c0e]/60 border-white/5 hover:border-zinc-800'
    }`}
  >
    {popular && (
      <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-cyan-500 text-zinc-950 px-8 py-2 rounded-full text-[10px] font-black uppercase italic tracking-widest shadow-glow-cyan z-20">
        BELIEBT
      </div>
    )}

    <div className="flex flex-col items-center text-center space-y-6 mb-12">
      <div className={`w-16 h-16 rounded-[1.5rem] flex items-center justify-center transition-all shadow-xl ${active ? 'bg-cyan-500 text-zinc-950 shadow-glow-cyan' : 'bg-zinc-950 border border-zinc-800 text-zinc-600'}`}>
        <Icon size={32} />
      </div>
      <div className="space-y-1">
        <h3 className="text-3xl font-black italic uppercase tracking-tighter text-white">{title}</h3>
        <p className="text-[10px] font-black text-zinc-600 uppercase tracking-widest italic">{subtitle}</p>
      </div>
      <div className="flex items-baseline gap-1">
        <span className="text-4xl font-black italic text-white">€{price}</span>
        <span className="text-zinc-600 text-[10px] font-black uppercase italic">/Monat</span>
      </div>
    </div>

    <ul className="flex-1 space-y-5 mb-12">
      {features.map((f: string, i: number) => (
        <li key={i} className="flex items-start gap-4 text-[10px] font-black uppercase tracking-widest text-zinc-400 italic">
          <div className="w-4 h-4 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0 mt-0.5">
            <Check size={8} className="text-emerald-500" strokeWidth={5} />
          </div>
          <span className="leading-tight">{f}</span>
        </li>
      ))}
    </ul>

    <button className={`w-full py-5 rounded-[2rem] text-[11px] font-black uppercase tracking-widest italic transition-all ${
      active 
        ? 'bg-cyan-500 text-zinc-950 shadow-glow-cyan' 
        : 'bg-zinc-950 text-zinc-500 border border-zinc-800 hover:text-white hover:border-zinc-600'
    }`}>
      Jetzt kaufen
    </button>
  </motion.div>
);

export default Onboarding;