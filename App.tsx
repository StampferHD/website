
import React, { useState } from 'react';
import { TradingProvider, useTrading } from './store/TradingContext';
import Layout from './components/Layout';
import Dashboard from './views/Dashboard';
import Journal from './views/Journal';
import Calculator from './views/Calculator';
import Calendar from './views/Calendar';
import Checklists from './views/Checklists';
import Settings from './views/Settings';
import Replay from './views/Replay';
import Landing from './views/Landing';
import Auth from './views/Auth';
import Onboarding from './views/Onboarding';

const AppContent: React.FC = () => {
  const { state, completeOnboarding, authenticate } = useTrading();
  const [currentView, setCurrentView] = useState('dashboard');
  const [authMode, setAuthMode] = useState<'login' | 'register' | null>(null);

  // Flow Logic
  if (!state.isAuthenticated) {
    return (
      <>
        <Landing onGetStarted={() => setAuthMode('register')} onLogin={() => setAuthMode('login')} />
        {authMode && (
          <Auth 
            initialMode={authMode} 
            onAuthenticated={authenticate} 
            onClose={() => setAuthMode(null)} 
          />
        )}
      </>
    );
  }

  if (!state.isOnboardingComplete) {
    return <Onboarding onComplete={completeOnboarding} />;
  }

  const renderView = () => {
    switch (currentView) {
      case 'dashboard': return <Dashboard />;
      case 'journal': return <Journal />;
      case 'calculator': return <Calculator />;
      case 'calendar': return <Calendar />;
      case 'checklists': return <Checklists />;
      case 'replay': return <Replay />;
      case 'settings': return <Settings />;
      default: return <Dashboard />;
    }
  };

  return (
    <Layout currentView={currentView} onNavigate={setCurrentView}>
      {renderView()}
    </Layout>
  );
};

const App: React.FC = () => {
  return (
    <TradingProvider>
      <AppContent />
    </TradingProvider>
  );
};

export default App;
