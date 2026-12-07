import React from 'react';
import { BookOpen, PenTool, Mic, Headphones, GraduationCap } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ReadingModule } from './learn/ReadingModule';
import { WritingModule } from './learn/WritingModule';
import { SpeakingModule } from './learn/SpeakingModule';
import { ListeningModule } from './learn/ListeningModule';
import { GrammarModule } from './learn/GrammarModule';
import type { LearnSubModule } from '../types';

const SUB_TABS: {
  id: LearnSubModule;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'reading', label: 'Reading', icon: BookOpen },
  { id: 'writing', label: 'Writing', icon: PenTool },
  { id: 'speaking', label: 'Speaking', icon: Mic },
  { id: 'listening', label: 'Listening', icon: Headphones },
  { id: 'grammar', label: 'Grammar', icon: GraduationCap },
];

export function LearnHub() {
  const { learnModule, setLearnModule } = useApp();

  return (
    <div className="space-y-6 pb-8">
      <div className="space-y-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
            Learn & Master Skills
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Structured lessons across Reading, Writing, Speaking, Listening, and Grammar.
          </p>
        </div>

        {/* Clean Horizontal Skill Segmented Switcher */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {SUB_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = learnModule === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setLearnModule(tab.id)}
                className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 border ${
                  active
                    ? 'bg-[#3157D5] border-[#3157D5] text-white'
                    : 'bg-white dark:bg-[#111827] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {learnModule === 'reading' && <ReadingModule />}
      {learnModule === 'writing' && <WritingModule />}
      {learnModule === 'speaking' && <SpeakingModule />}
      {learnModule === 'listening' && <ListeningModule />}
      {learnModule === 'grammar' && <GrammarModule />}
    </div>
  );
}
