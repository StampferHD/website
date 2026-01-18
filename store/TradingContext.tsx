
import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { AppState, Language, Trade, UserAccount, Checklist, Plan, Currency, AppTheme, AccentColor } from '../types';
import { apiService } from '../services/api';

interface TradingContextType {
  state: AppState;
  authenticate: (email: string, password?: string, username?: string, fullName?: string, isRegistering?: boolean) => Promise<{ success: boolean, error?: string }>;
  loginAsDemo: () => void;
  fastLogin: () => void;
  completeOnboarding: (account: Omit<UserAccount, 'id' | 'createdAt'>, plan: Plan, interval: 'Monthly' | '3-Monthly' | 'Yearly') => void;
  logout: () => void;
  addTrade: (trade: Omit<Trade, 'id' | 'accountId'>) => void;
  addAccount: (account: Omit<UserAccount, 'id' | 'createdAt'>) => void;
  setActiveAccount: (id: string) => void;
  updateLanguage: (lang: Language) => void;
  updateTimezone: (timezone: string) => void;
  updateTheme: (theme: AppTheme) => void;
  updateAccentColor: (color: AccentColor) => void;
  updateAnimationsEnabled: (enabled: boolean) => void;
  updatePrivacyMode: (enabled: boolean) => void;
  toggleChecklistItem: (checklistId: string, itemId: string) => void;
  addChecklist: (title: string, items?: string[]) => void;
  addChecklistItem: (checklistId: string, text: string) => void;
  deleteChecklist: (checklistId: string) => void;
  deleteChecklistItem: (checklistId: string, itemId: string) => void;
  setApiUrl: (url: string) => void;
  lastSaved: Date | null;
  isCloudSynced: boolean;
}

const STORAGE_KEYS = {
  GLOBAL: 'TradingHub_Global_v5',
  USERS: 'TradingHub_UserRegistry_v5',
  DATA_PREFIX: 'TradingHub_Data_Acc_v5_',
  API_URL: 'TradingHub_ApiUrl'
};

const detectLanguage = (): Language => {
  const browserLang = navigator.language.split('-')[0];
  const supported: Language[] = ['en', 'de', 'es', 'fr', 'it'];
  return supported.includes(browserLang as Language) ? (browserLang as Language) : 'en';
};

const detectTimezone = (): string => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch (e) {
    return 'UTC';
  }
};

// Removed non-existent 'domains' property from INITIAL_STATE to match AppState interface
const INITIAL_STATE: AppState = {
  isAuthenticated: false,
  isOnboardingComplete: false,
  user: {
    name: "Guest",
    plan: "Bronze",
    expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    language: detectLanguage(),
    timezone: detectTimezone(),
    theme: 'OLED',
    accentColor: 'cyan',
    animationsEnabled: true,
    privacyMode: false,
    isDemo: false,
  },
  accounts: [{
    id: 'default_acc',
    name: 'Primary Terminal',
    initialBalance: 160000,
    currency: 'EUR',
    createdAt: new Date().toISOString()
  }],
  activeAccountId: 'default_acc',
  trades: [],
  checklists: [],
};

const TradingContext = createContext<TradingContextType | undefined>(undefined);

export const TradingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(INITIAL_STATE);
  const [isInitialized, setIsInitialized] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [isCloudSynced, setIsCloudSynced] = useState(false);
  const isHydrating = useRef(false);

  useEffect(() => {
    const savedUrl = localStorage.getItem(STORAGE_KEYS.API_URL);
    if (savedUrl) apiService.setBaseUrl(savedUrl);

    const hydrate = () => {
      try {
        const savedGlobal = localStorage.getItem(STORAGE_KEYS.GLOBAL);
        if (savedGlobal) {
          isHydrating.current = true;
          const globalState = JSON.parse(savedGlobal);
          const activeId = globalState.activeAccountId;
          
          if (activeId) {
            const savedData = localStorage.getItem(`${STORAGE_KEYS.DATA_PREFIX}${activeId}`);
            let accountSpecific = { trades: [], checklists: [] };
            if (savedData) accountSpecific = JSON.parse(savedData);
            
            setState({ 
              ...INITIAL_STATE, 
              ...globalState, 
              trades: accountSpecific.trades || [], 
              checklists: accountSpecific.checklists || [] 
            });
          } else {
            setState({ ...INITIAL_STATE, ...globalState });
          }
        }
      } catch (e) {
        console.error("Database Hydration Error:", e);
      } finally {
        setIsInitialized(true);
        setTimeout(() => { isHydrating.current = false; }, 100);
      }
    };
    hydrate();
  }, []);

  // Update root background color based on theme
  useEffect(() => {
    const themeColors = {
      OLED: '#000000',
      Midnight: '#09090b',
      Slate: '#18181b'
    };
    document.body.style.backgroundColor = themeColors[state.user.theme];
    
    // Inject accent color variables
    const accentColors = {
      cyan: '#06b6d4',
      emerald: '#10b981',
      ruby: '#f43f5e',
      amber: '#f59e0b',
      violet: '#8b5cf6'
    };
    document.documentElement.style.setProperty('--accent-color', accentColors[state.user.accentColor]);
  }, [state.user.theme, state.user.accentColor]);

  useEffect(() => {
    if (!isInitialized || isHydrating.current || !state.isAuthenticated || state.user.isDemo) return;
    const syncToDatabase = async () => {
      localStorage.setItem(STORAGE_KEYS.GLOBAL, JSON.stringify({ 
        isAuthenticated: state.isAuthenticated, 
        isOnboardingComplete: state.isOnboardingComplete, 
        user: state.user, 
        accounts: state.accounts, 
        activeAccountId: state.activeAccountId 
      }));
      if (state.activeAccountId) {
        localStorage.setItem(`${STORAGE_KEYS.DATA_PREFIX}${state.activeAccountId}`, JSON.stringify({ 
          trades: state.trades, checklists: state.checklists 
        }));
      }
      setLastSaved(new Date());
    };
    const debounceTimer = setTimeout(syncToDatabase, 1000);
    return () => clearTimeout(debounceTimer);
  }, [state, isInitialized]);

  const updateLanguage = (lang: Language) => setState(prev => ({ ...prev, user: { ...prev.user, language: lang } }));
  const updateTimezone = (tz: string) => setState(prev => ({ ...prev, user: { ...prev.user, timezone: tz } }));
  const updateTheme = (theme: AppTheme) => setState(prev => ({ ...prev, user: { ...prev.user, theme } }));
  const updateAccentColor = (accentColor: AccentColor) => setState(prev => ({ ...prev, user: { ...prev.user, accentColor } }));
  const updateAnimationsEnabled = (animationsEnabled: boolean) => setState(prev => ({ ...prev, user: { ...prev.user, animationsEnabled } }));
  const updatePrivacyMode = (privacyMode: boolean) => setState(prev => ({ ...prev, user: { ...prev.user, privacyMode } }));

  const authenticate = async (email: string, password?: string, username?: string, fullName?: string, isRegistering?: boolean) => {
    const usersRaw = localStorage.getItem(STORAGE_KEYS.USERS);
    const users = usersRaw ? JSON.parse(usersRaw) : {};
    if (isRegistering) {
      if (users[email]) return { success: false, error: "EMAIL_EXISTS" };
      const newUserState = { ...INITIAL_STATE, isAuthenticated: true, user: { ...INITIAL_STATE.user, name: fullName || username || "Trader", username, email } };
      users[email] = { email, password, username, fullName, state: newUserState };
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
      setState(newUserState);
      return { success: true };
    } else {
      const u = users[email];
      if (!u || u.password !== password) return { success: false, error: "AUTH_FAILED" };
      setState({ ...u.state, isAuthenticated: true });
      return { success: true };
    }
  };

  const loginAsDemo = () => {
    setState({ ...INITIAL_STATE, isAuthenticated: true, isOnboardingComplete: true, user: { ...INITIAL_STATE.user, name: "Demo User", plan: "Gold", isDemo: true } });
  };

  const fastLogin = () => {
    setState({ ...INITIAL_STATE, isAuthenticated: true, isOnboardingComplete: true, user: { ...INITIAL_STATE.user, name: "Pro Trader", plan: "Gold" } });
  };

  const logout = () => { setState(INITIAL_STATE); };
  const completeOnboarding = (account: any, plan: Plan, interval: any) => {
    setState(prev => ({ ...prev, isOnboardingComplete: true, user: { ...prev.user, plan }, accounts: [{ ...account, id: 'acc_init' }], activeAccountId: 'acc_init' }));
  };

  const setActiveAccount = (id: string) => setState(prev => ({ ...prev, activeAccountId: id }));
  const addTrade = (tradeData: any) => setState(prev => ({ ...prev, trades: [{ ...tradeData, id: Math.random().toString(), accountId: state.activeAccountId }, ...prev.trades] }));
  const addAccount = (acc: any) => setState(prev => ({ ...prev, accounts: [...prev.accounts, { ...acc, id: Math.random().toString() }] }));

  return (
    <TradingContext.Provider value={{ 
      state, authenticate, loginAsDemo, fastLogin, logout, completeOnboarding, addTrade, addAccount, 
      setActiveAccount, updateLanguage, updateTimezone, updateTheme, updateAccentColor, updateAnimationsEnabled, updatePrivacyMode,
      toggleChecklistItem: () => {}, addChecklist: () => {}, addChecklistItem: () => {}, deleteChecklist: () => {}, deleteChecklistItem: () => {},
      setApiUrl: () => {}, lastSaved, isCloudSynced 
    }}>
      {children}
    </TradingContext.Provider>
  );
};

export const useTrading = () => {
  const context = useContext(TradingContext);
  if (!context) throw new Error("useTrading must be used within a TradingProvider");
  return context;
};
