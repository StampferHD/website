import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, Mail, Lock, ChevronRight, X, User, Eye, EyeOff, AlertCircle, Play, AtSign } from 'lucide-react';
import { useTrading } from '../store/TradingContext';

interface AuthProps {
  initialMode?: 'login' | 'register';
  onAuthenticated: (email: string) => void;
  onClose: () => void;
}

const Auth: React.FC<AuthProps> = ({ initialMode = 'login', onAuthenticated, onClose }) => {
  const { authenticate, loginAsDemo } = useTrading();
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [loading, setLoading] = useState(false);
  
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAction = async () => {
    setError(null);
    setLoading(true);

    try {
      if (mode === 'register') {
        if (!fullName || !username || !email || !password || !confirmPassword) {
          setError("Bitte fülle alle markierten Felder aus.");
          setLoading(false);
          return;
        }
        if (password !== confirmPassword) {
          setError("Die Passwörter stimmen nicht überein.");
          setLoading(false);
          return;
        }
        if (password.length < 6) {
          setError("Dein Passwort muss mindestens 6 Zeichen lang sein.");
          setLoading(false);
          return;
        }
        
        const result = await authenticate(email, password, username, fullName, true);
        if (!result.success) {
          setError(result.error === 'EMAIL_EXISTS' ? "Diese E-Mail wird bereits verwendet." : result.error || "Registrierung fehlgeschlagen.");
        } else {
          onAuthenticated(email);
        }
      } else {
        if (!email || !password) {
          setError("Bitte gib E-Mail und Passwort ein.");
          setLoading(false);
          return;
        }
        const result = await authenticate(email, password);
        if (!result.success) {
          setError(result.error === "AUTH_FAILED" ? "Falsche E-Mail oder Passwort." : result.error || "Login fehlgeschlagen.");
        } else {
          onAuthenticated(email);
        }
      }
    } catch (e) {
      setError("Verbindung zum MySQL-Cluster unterbrochen.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }} 
        animate={{ opacity: 1 }} 
        className="absolute inset-0 bg-black/98 backdrop-blur-3xl" 
        onClick={onClose} 
      />
      
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }} 
        animate={{ scale: 1, opacity: 1 }} 
        className="relative bg-[#0c0c0e] border border-white/5 w-full max-w-[36rem] rounded-[2.5rem] p-5 md:p-8 shadow-3xl overflow-hidden max-h-[94vh] flex flex-col no-scrollbar"
      >
        <button onClick={onClose} className="absolute top-5 right-5 text-zinc-700 hover:text-white transition-all hover:rotate-90 z-20 p-2">
          <X size={24}/>
        </button>

        <AnimatePresence mode="wait">
          <motion.div 
            key={mode} 
            initial={{ opacity: 0, y: 15 }} 
            animate={{ opacity: 1, y: 0 }} 
            className="flex-1 flex flex-col justify-center space-y-3 md:space-y-4"
          >
            {/* Header */}
            <div className="space-y-1">
              <div className="w-10 h-10 bg-cyan-500 rounded-xl flex items-center justify-center mb-1 shadow-glow-cyan transform -rotate-3">
                <TrendingUp size={24} className="text-zinc-950" strokeWidth={3} />
              </div>
              <h2 className="text-2xl md:text-3xl font-black italic uppercase tracking-tighter leading-none text-white">
                {mode === 'login' ? 'Terminal Access' : 'Register'}
              </h2>
              <p className="text-zinc-600 text-[8px] font-black uppercase tracking-[0.4em] ml-0.5">
                {mode === 'login' ? 'Securing MySQL Node' : 'Trader Identity Initialization'}
              </p>
            </div>

            {/* Demo Button */}
            <button 
              onClick={loginAsDemo}
              className="group w-full bg-zinc-900 border border-zinc-800 text-cyan-400 py-3 rounded-xl text-[8px] font-black uppercase tracking-[0.25em] flex items-center justify-center gap-2 transition-all hover:bg-zinc-800 active:scale-95"
            >
              <Play size={12} className="fill-current" /> Demo starten
            </button>

            {error && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }} 
                animate={{ opacity: 1, scale: 1 }} 
                className="bg-rose-500/10 border border-rose-500/20 p-2.5 rounded-xl flex items-center gap-2"
              >
                <AlertCircle size={14} className="text-rose-500 shrink-0" />
                <span className="text-[8px] font-black uppercase tracking-widest text-rose-500 italic leading-relaxed">{error}</span>
              </motion.div>
            )}

            {/* Inputs */}
            <div className="space-y-2.5">
              {mode === 'register' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  <div className="space-y-1">
                    <label className="text-[7px] font-black text-zinc-500 uppercase tracking-widest italic ml-1">Name</label>
                    <div className="relative group">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-700 group-focus-within:text-cyan-500 transition-colors pointer-events-none">
                        <User size={16} />
                      </div>
                      <input 
                        type="text" 
                        placeholder="Name" 
                        value={fullName} 
                        onChange={e => setFullName(e.target.value)} 
                        className="w-full bg-zinc-950 border border-zinc-900 rounded-xl pl-12 pr-4 py-3.5 text-sm font-black text-white outline-none focus:border-cyan-500 transition-all placeholder:text-zinc-800 italic" 
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[7px] font-black text-zinc-500 uppercase tracking-widest italic ml-1">Username</label>
                    <div className="relative group">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-700 group-focus-within:text-cyan-500 transition-colors pointer-events-none">
                        <AtSign size={16} />
                      </div>
                      <input 
                        type="text" 
                        placeholder="Handle" 
                        value={username} 
                        onChange={e => setUsername(e.target.value)} 
                        className="w-full bg-zinc-950 border border-zinc-900 rounded-xl pl-12 pr-4 py-3.5 text-sm font-black text-white outline-none focus:border-cyan-500 transition-all placeholder:text-zinc-800 italic" 
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-1">
                <label className="text-[7px] font-black text-zinc-500 uppercase tracking-widest italic ml-1">Email</label>
                <div className="relative group">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-700 group-focus-within:text-cyan-500 transition-colors pointer-events-none">
                    <Mail size={16} />
                  </div>
                  <input 
                    type="email" 
                    placeholder="email@server.com" 
                    value={email} 
                    onChange={e => setEmail(e.target.value)} 
                    className="w-full bg-zinc-950 border border-zinc-900 rounded-xl pl-12 pr-4 py-3.5 text-sm font-black text-white outline-none focus:border-cyan-500 transition-all placeholder:text-zinc-800 italic" 
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <label className="text-[7px] font-black text-zinc-500 uppercase tracking-widest italic ml-1">Pin</label>
                  <div className="relative group">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-700 group-focus-within:text-cyan-500 transition-colors pointer-events-none">
                      <Lock size={16} />
                    </div>
                    <input 
                      type={showPassword ? "text" : "password"} 
                      placeholder="••••••••" 
                      value={password} 
                      onChange={e => setPassword(e.target.value)} 
                      className="w-full bg-zinc-950 border border-zinc-900 rounded-xl pl-12 pr-10 py-3.5 text-sm font-black text-white outline-none focus:border-cyan-500 transition-all placeholder:text-zinc-800 italic" 
                    />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-700 hover:text-white transition-colors">
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                {mode === 'register' && (
                  <div className="space-y-1">
                    <label className="text-[7px] font-black text-zinc-500 uppercase tracking-widest italic ml-1">Confirm Pin</label>
                    <div className="relative group">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-700 group-focus-within:text-cyan-500 transition-colors pointer-events-none">
                        <Lock size={16} />
                      </div>
                      <input 
                        type={showConfirmPassword ? "text" : "password"} 
                        placeholder="••••••••" 
                        value={confirmPassword} 
                        onChange={e => setConfirmPassword(e.target.value)} 
                        className="w-full bg-zinc-950 border border-zinc-900 rounded-xl pl-12 pr-10 py-3.5 text-sm font-black text-white outline-none focus:border-cyan-500 transition-all placeholder:text-zinc-800 italic" 
                      />
                      <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-700 hover:text-white transition-colors">
                        {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Action Button */}
            <div className="pt-2">
              <button 
                disabled={loading}
                onClick={handleAction} 
                className="w-full bg-white text-zinc-950 py-4 rounded-xl text-[11px] font-black uppercase tracking-[0.3em] shadow-glow-white hover:scale-[1.01] active:scale-95 transition-all flex items-center justify-center gap-2 italic disabled:opacity-50"
              >
                {loading ? 'Processing...' : (mode === 'login' ? 'Initiate Login' : 'Register')} 
                <ChevronRight size={16} />
              </button>
            </div>
            
            <div className="flex justify-center">
              <button 
                onClick={() => {
                  setError(null);
                  setMode(mode === 'login' ? 'register' : 'login');
                }}
                className="text-[8px] font-black text-zinc-600 uppercase tracking-widest hover:text-cyan-500 transition-colors italic"
              >
                {mode === 'login' ? 'New Identity? Sign Up' : 'Already registered? Login'}
              </button>
            </div>
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

export default Auth;