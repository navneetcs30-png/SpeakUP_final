import React from 'react';
import { Home, BookOpen, Target, BookMarked, User } from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { OnboardingFlow } from './components/OnboardingFlow';
import { DashboardHome } from './components/DashboardHome';
import { LearnHub } from './components/LearnHub';
import { PracticeHub } from './components/PracticeHub';
import { VocabularyHub } from './components/VocabularyHub';
import { ProfileAnalytics } from './components/ProfileAnalytics';
import { AiCoachModal } from './components/AiCoachModal';
import { GlobalSearchModal } from './components/GlobalSearchModal';
import type { NavTab } from './types';

const NAV_ITEMS: {
  id: NavTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'learn', label: 'Learn', icon: BookOpen },
  { id: 'practice', label: 'Practice', icon: Target },
  { id: 'vocabulary', label: 'Vocabulary', icon: BookMarked },
  { id: 'profile', label: 'Profile', icon: User },
];

function SpeakUpShell() {
  const {
    authReady,
    profile,
    activeTab,
    setActiveTab,
    setCoachOpen,
    toastMessage,
  } = useApp();

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F7F8FC] dark:bg-[#0B1120]">
        <div className="text-center space-y-2">
          <p className="font-display text-xl font-extrabold text-[#3157D5]">SpeakUp</p>
          <p className="text-xs text-slate-500">Preparing your communication workspace...</p>
        </div>
      </div>
    );
  }

  if (!profile || !profile.onboardingComplete) {
    return <OnboardingFlow />;
  }

  return (
    <div className="min-h-screen bg-[#F7F8FC] dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 flex flex-col">
      {/* Desktop Top Navigation Bar (Strict 3-Zone Contract) */}
      <header className="sticky top-0 z-30 bg-white/90 dark:bg-[#111827]/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 md:h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className="font-display text-lg font-extrabold tracking-tight text-[#3157D5] dark:text-[#7B9BFF] whitespace-nowrap shrink-0"
          >
            SpeakUp
          </button>

          <nav className="hidden md:flex items-center gap-7" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`text-sm font-semibold whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                    active
                      ? 'text-[#3157D5] dark:text-[#7B9BFF] border-[#3157D5] dark:border-[#7B9BFF]'
                      : 'text-slate-600 dark:text-slate-400 border-transparent hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => setCoachOpen(true)}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-[#3157D5] hover:bg-[#2647B8] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            AI Coach
          </button>
        </div>
      </header>

      {/* Main Content Canvas */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-24 md:pb-12">
        {activeTab === 'home' && <DashboardHome />}
        {activeTab === 'learn' && <LearnHub />}
        {activeTab === 'practice' && <PracticeHub />}
        {activeTab === 'vocabulary' && <VocabularyHub />}
        {activeTab === 'profile' && <ProfileAnalytics />}
      </main>

      {/* Mobile Fixed 5-Tab Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#111827]/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 pb-safe"
      >
        <div className="grid grid-cols-5 h-16 items-center">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`min-h-[48px] flex flex-col items-center justify-center gap-1 transition-colors ${
                  active
                    ? 'text-[#3157D5] dark:text-[#7B9BFF]'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px] font-semibold tracking-tight">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <AiCoachModal />
      <GlobalSearchModal />

      {/* Subtle Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-50 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-semibold shadow-lg"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <SpeakUpShell />
      </AppProvider>
    </ErrorBoundary>
  );
}
