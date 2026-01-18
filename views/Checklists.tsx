import React, { useState } from 'react';
import { useTrading } from '../store/TradingContext';
import { Plus, Check, Trash2, Brain, X, ClipboardList, Lock, ChevronDown, ChevronUp, Zap, Command, Layers, ListChecks, ChevronRight, ListPlus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Checklists: React.FC = () => {
  const { state, toggleChecklistItem, addChecklist, addChecklistItem, deleteChecklist, deleteChecklistItem } = useTrading();
  const isDemo = state.user.isDemo;
  
  // Creation States
  const [showAddForm, setShowAddForm] = useState(false);
  const [newClTitle, setNewClTitle] = useState('');
  const [tempItem, setTempItem] = useState('');
  const [pendingItems, setPendingItems] = useState<string[]>([]);

  // UI States
  const [newItemText, setNewItemText] = useState<{ [key: string]: string }>({});
  const [expandedCLs, setExpandedCLs] = useState<{ [key: string]: boolean }>({});

  const isSingle = state.checklists.length === 1;

  const handleAddPendingItem = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (tempItem.trim()) {
      setPendingItems([...pendingItems, tempItem.trim()]);
      setTempItem('');
    }
  };

  const removePendingItem = (index: number) => {
    setPendingItems(pendingItems.filter((_, i) => i !== index));
  };

  const handleAddCl = (e: React.FormEvent) => {
    e.preventDefault();
    if (isDemo) return;
    if (newClTitle.trim()) {
      addChecklist(newClTitle, pendingItems);
      // Reset
      setNewClTitle('');
      setPendingItems([]);
      setTempItem('');
      setShowAddForm(false);
    }
  };

  const handleAddItem = (e: React.FormEvent, clId: string) => {
    e.preventDefault();
    if (isDemo) return;
    const text = newItemText[clId];
    if (text && text.trim()) {
      const parts = text.split('%').map(p => p.trim()).filter(p => p !== '');
      parts.forEach(part => {
        addChecklistItem(clId, part);
      });
      setNewItemText(prev => ({ ...prev, [clId]: '' }));
    }
  };

  const toggleExpandCL = (id: string) => {
    setExpandedCLs(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-700 h-[calc(100vh-140px)] flex flex-col no-scrollbar overflow-hidden">
      
      {/* HEADER & CREATE TOGGLE */}
      <div className="flex flex-col sm:flex-row items-center justify-between px-4 gap-6 shrink-0">
        <div className="text-center sm:text-left space-y-1">
          <h2 className="text-4xl font-black text-white tracking-tighter uppercase italic leading-none text-glow-cyan">Protocols</h2>
          <p className="text-zinc-500 text-[10px] font-black uppercase tracking-[0.4em] ml-1">Universal Execution Matrix</p>
        </div>
        
        {!isDemo && (
          <button 
            onClick={() => setShowAddForm(!showAddForm)}
            className={`group flex items-center gap-3 px-8 py-4 rounded-[2rem] text-[10px] font-black uppercase tracking-widest transition-all italic border-2 ${
              showAddForm 
                ? 'bg-rose-500/10 border-rose-500/20 text-rose-500 shadow-glow-rose' 
                : 'bg-white text-zinc-950 border-white shadow-glow-white hover:scale-105'
            }`}
          >
            {showAddForm ? <><X size={18} /> Close Terminal</> : <><Plus size={18} strokeWidth={4} /> Initialize Protocol</>}
          </button>
        )}
      </div>

      {/* INTERACTIVE PROTOCOL BUILDER */}
      <AnimatePresence>
        {showAddForm && !isDemo && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: -20 }} 
            animate={{ opacity: 1, scale: 1, y: 0 }} 
            exit={{ opacity: 0, scale: 0.95, y: -20 }} 
            className="px-4 z-[60] shrink-0"
          >
            <div className="bg-zinc-900/80 p-8 rounded-[3rem] border-2 border-zinc-800/50 backdrop-blur-3xl shadow-3xl max-w-3xl mx-auto space-y-6">
               <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
                 <div className="flex items-center gap-3 text-cyan-500">
                    <Command size={20} />
                    <span className="text-[10px] font-black italic uppercase tracking-widest text-glow-cyan">Protocol Architect</span>
                 </div>
                 {pendingItems.length > 0 && (
                   <div className="bg-cyan-500 text-zinc-950 px-3 py-0.5 rounded-full text-[9px] font-black italic uppercase animate-pulse">
                     {pendingItems.length} Steps Prepped
                   </div>
                 )}
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-[9px] font-black text-zinc-600 uppercase tracking-widest italic ml-2">Protocol Designation</label>
                      <input 
                        autoFocus
                        type="text" 
                        placeholder="Label..."
                        value={newClTitle}
                        onChange={e => setNewClTitle(e.target.value)}
                        className="w-full bg-zinc-950/50 border border-zinc-800/50 rounded-xl px-6 py-4 text-sm text-white font-black italic outline-none focus:border-cyan-500/50 transition-all placeholder:text-zinc-800"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[9px] font-black text-zinc-600 uppercase tracking-widest italic ml-2">Add Step</label>
                      <form onSubmit={handleAddPendingItem} className="flex gap-2">
                        <input 
                          type="text" 
                          placeholder="Press Enter..."
                          value={tempItem}
                          onChange={e => setTempItem(e.target.value)}
                          className="flex-1 bg-zinc-950/80 border border-zinc-800 rounded-xl px-5 py-4 text-xs text-zinc-300 font-bold italic outline-none focus:border-cyan-500/30 transition-all placeholder:text-zinc-900"
                        />
                        <button type="submit" className="px-5 rounded-xl bg-zinc-800 text-white border border-zinc-700"><Plus size={18} strokeWidth={3} /></button>
                      </form>
                    </div>
                 </div>

                 <div className="bg-zinc-950/40 rounded-2xl border border-zinc-900/50 p-4 flex flex-col min-h-[160px]">
                    <span className="text-[8px] font-black text-zinc-700 uppercase tracking-widest italic mb-3">Deployment Queue</span>
                    <div className="flex-1 overflow-y-auto no-scrollbar space-y-1.5">
                       {pendingItems.length > 0 ? pendingItems.map((item, idx) => (
                         <div key={idx} className="flex items-center justify-between p-2.5 bg-zinc-900/30 border border-zinc-900 rounded-lg group">
                            <span className="text-[10px] font-bold text-zinc-400 italic truncate max-w-[180px]">{idx + 1}. {item}</span>
                            <button onClick={() => removePendingItem(idx)} className="text-zinc-800 hover:text-rose-500"><X size={12} /></button>
                         </div>
                       )) : (
                         <div className="h-full flex items-center justify-center opacity-10">
                           <Layers size={24} />
                         </div>
                       )}
                    </div>
                 </div>
               </div>

               <button 
                onClick={handleAddCl}
                disabled={!newClTitle || pendingItems.length === 0}
                className="w-full bg-cyan-500 text-zinc-950 font-black uppercase text-[10px] tracking-[0.2em] py-5 rounded-[1.5rem] transition-all italic shadow-glow-cyan flex items-center justify-center gap-3 disabled:opacity-30"
               >
                 Deploy Sequence <ChevronRight size={16} strokeWidth={3} />
               </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* PROTOCOL GRID - NON-SCROLLABLE PAGE */}
      <div className={`flex-1 overflow-y-auto no-scrollbar grid gap-10 px-4 relative ${isSingle ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-2'}`}>
        <AnimatePresence mode="popLayout">
          {state.checklists.map((cl) => {
            const completedCount = cl.items.filter(i => i.completed).length;
            const progress = cl.items.length > 0 ? (completedCount / cl.items.length) * 100 : 0;
            const isMental = cl.title.toLowerCase().match(/mind|psych|mental|emotion/);
            const isExpanded = expandedCLs[cl.id];
            
            return (
              <motion.div 
                layout
                key={cl.id} 
                className={`group flex flex-col bg-zinc-950/20 border-2 border-zinc-900/80 rounded-[3.5rem] transition-all duration-700 backdrop-blur-xl shadow-2xl overflow-hidden hover:border-zinc-800/50 ${isSingle ? 'max-w-6xl mx-auto w-full max-h-[100%]' : 'max-h-[500px]'}`}
              >
                {/* Protocol Header */}
                <div className={`px-10 py-8 relative shrink-0 ${isSingle ? 'pt-12' : ''}`}>
                  <div className="flex items-start justify-between mb-6">
                    <div className="flex items-center gap-6">
                      <div className={`w-16 h-16 rounded-[1.5rem] flex items-center justify-center shrink-0 border-2 transition-all duration-500 ${isMental ? 'bg-indigo-500/5 border-indigo-500/20 text-indigo-400 shadow-glow-indigo' : 'bg-cyan-500/5 border-cyan-500/20 text-cyan-400 shadow-glow-cyan'} ${isSingle ? 'w-20 h-20' : ''}`}>
                        {isMental ? <Brain size={isSingle ? 36 : 28} strokeWidth={1.5} /> : <ListChecks size={isSingle ? 36 : 28} strokeWidth={1.5} />}
                      </div>
                      <div className="min-w-0 space-y-0.5">
                        <h3 className={`font-black text-white uppercase tracking-tighter italic truncate group-hover:text-cyan-400 transition-colors leading-none ${isSingle ? 'text-4xl' : 'text-xl'}`}>{cl.title}</h3>
                        <div className="flex items-center gap-2.5">
                           <span className="text-[9px] font-black text-zinc-600 uppercase tracking-widest italic">{cl.items.length} Strategic Nodes</span>
                           <div className="w-1 h-1 rounded-full bg-zinc-800" />
                           <span className="text-[9px] font-black text-cyan-500 uppercase italic tracking-widest">{Math.round(progress)}% Optimized</span>
                        </div>
                      </div>
                    </div>
                    {!isDemo && (
                      <button onClick={() => deleteChecklist(cl.id)} className={`${isSingle ? 'opacity-100' : 'opacity-0'} group-hover:opacity-100 p-2 text-zinc-800 hover:text-rose-500 transition-all`}>
                        <Trash2 size={20}/>
                      </button>
                    )}
                  </div>
                  
                  {/* Progress Bar - CLEANER LOOK */}
                  <div className="absolute bottom-0 left-0 right-0 px-10">
                     <div className="h-[2px] w-full bg-zinc-900/50 rounded-full overflow-hidden">
                        <motion.div 
                          className={`h-full absolute left-0 top-0 transition-all duration-500 ${progress === 100 ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]' : 'bg-cyan-500 shadow-[0_0_10px_rgba(6,182,212,0.5)]'}`} 
                          initial={{ width: 0 }} 
                          animate={{ width: `${progress}%` }} 
                        />
                     </div>
                  </div>
                </div>

                {/* Checklist Content - INTERNAL SCROLLING ONLY */}
                <div className={`flex-1 overflow-y-auto no-scrollbar px-10 pt-8 pb-4 space-y-1`}>
                  <AnimatePresence mode="popLayout">
                    {cl.items.map(item => (
                      <motion.div 
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 10 }}
                        key={item.id} 
                        className="group/item flex items-center"
                      >
                        <button
                          disabled={isDemo}
                          onClick={() => toggleChecklistItem(cl.id, item.id)}
                          className={`flex-1 flex items-center gap-6 p-4 rounded-[1.5rem] transition-all duration-300 ${item.completed ? 'opacity-40' : 'hover:bg-white/5 active:scale-[0.98]'}`}
                        >
                          <div className={`shrink-0 w-6 h-6 rounded-lg flex items-center justify-center transition-all border-2 ${item.completed ? 'bg-emerald-500 border-emerald-500 text-zinc-950 shadow-[0_0_8px_rgba(16,185,129,0.4)]' : 'border-zinc-900 group-hover/item:border-cyan-500/50'}`}>
                            {item.completed && <Check size={12} strokeWidth={5} />}
                          </div>
                          <span className={`font-black italic truncate flex-1 text-left tracking-tight transition-all leading-none ${item.completed ? 'line-through decoration-zinc-800 text-zinc-700' : 'text-zinc-300 group-hover/item:text-white'} ${isSingle ? 'text-lg' : 'text-sm'}`}>
                            {item.text}
                          </span>
                        </button>
                        {!isDemo && (
                          <button onClick={() => deleteChecklistItem(cl.id, item.id)} className="opacity-0 group-hover/item:opacity-100 p-2 text-zinc-800 hover:text-rose-500 mr-2 transition-opacity">
                            <X size={16} />
                          </button>
                        )}
                      </motion.div>
                    ))}
                  </AnimatePresence>
                  
                  {cl.items.length === 0 && (
                    <div className="h-40 flex flex-col items-center justify-center text-zinc-900 border-2 border-dashed border-zinc-900/30 rounded-[2.5rem]">
                      <ClipboardList size={32} strokeWidth={1} className="opacity-10" />
                    </div>
                  )}
                </div>

                {/* Footer Input */}
                {!isDemo && (
                  <div className={`px-10 pb-10 pt-4 shrink-0`}>
                    <form onSubmit={(e) => handleAddItem(e, cl.id)} className="relative group/input">
                      <div className="absolute left-5 top-1/2 -translate-y-1/2 text-zinc-800 group-focus-within/input:text-cyan-500 transition-colors">
                        <Plus size={18} strokeWidth={3} />
                      </div>
                      <input 
                        type="text" 
                        placeholder="Append Procedure..."
                        value={newItemText[cl.id] || ''}
                        onChange={e => setNewItemText({ ...newItemText, [cl.id]: e.target.value })}
                        className="w-full bg-zinc-950 border-2 border-zinc-900 rounded-[1.5rem] pl-14 pr-6 py-4 text-[11px] text-white font-black italic outline-none focus:border-cyan-500/30 focus:bg-zinc-950 transition-all shadow-inner"
                      />
                    </form>
                  </div>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {isDemo && (
        <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-[100]">
          <div className="bg-zinc-900/95 backdrop-blur-2xl border-2 border-zinc-800 px-10 py-4 rounded-[2.5rem] flex items-center gap-4 shadow-3xl">
            <Lock size={18} className="text-cyan-500" />
            <span className="text-[9px] font-black text-white uppercase tracking-[0.3em] italic">ReadOnly Environment</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default Checklists;