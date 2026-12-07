import React, { useState, useMemo } from 'react';
import { Search, X, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  VOCABULARY_BANK,
  READING_PASSAGES,
  WRITING_LESSONS,
  SPEAKING_SCENARIOS,
  LISTENING_EXERCISES,
  GRAMMAR_TOPICS,
} from '../data/curriculum';

export function GlobalSearchModal() {
  const { searchOpen, setSearchOpen, navigateToSkill, setActiveTab } = useApp();
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const items: { type: string; title: string; subtitle: string; onSelect: () => void }[] = [];

    READING_PASSAGES.forEach((p) => {
      if (p.title.toLowerCase().includes(q) || p.genre.toLowerCase().includes(q)) {
        items.push({
          type: 'Reading',
          title: p.title,
          subtitle: `${p.tier} · ${p.genre}`,
          onSelect: () => navigateToSkill('reading'),
        });
      }
    });
    WRITING_LESSONS.forEach((w) => {
      if (w.title.toLowerCase().includes(q) || w.topicType.toLowerCase().includes(q)) {
        items.push({
          type: 'Writing',
          title: w.title,
          subtitle: `${w.tier} · ${w.topicType}`,
          onSelect: () => navigateToSkill('writing'),
        });
      }
    });
    SPEAKING_SCENARIOS.forEach((s) => {
      if (s.title.toLowerCase().includes(q) || s.category.toLowerCase().includes(q)) {
        items.push({
          type: 'Speaking',
          title: s.title,
          subtitle: `${s.tier} · ${s.category}`,
          onSelect: () => navigateToSkill('speaking'),
        });
      }
    });
    LISTENING_EXERCISES.forEach((l) => {
      if (l.title.toLowerCase().includes(q) || l.format.toLowerCase().includes(q)) {
        items.push({
          type: 'Listening',
          title: l.title,
          subtitle: `${l.tier} · ${l.format}`,
          onSelect: () => navigateToSkill('listening'),
        });
      }
    });
    GRAMMAR_TOPICS.forEach((g) => {
      if (g.title.toLowerCase().includes(q) || g.summary.toLowerCase().includes(q)) {
        items.push({
          type: 'Grammar',
          title: g.title,
          subtitle: `${g.tier} Grammar`,
          onSelect: () => navigateToSkill('grammar'),
        });
      }
    });
    VOCABULARY_BANK.forEach((v) => {
      if (v.word.toLowerCase().includes(q) || v.meaning.toLowerCase().includes(q)) {
        items.push({
          type: 'Vocabulary',
          title: v.word,
          subtitle: `${v.category} · ${v.meaning.slice(0, 60)}`,
          onSelect: () => setActiveTab('vocabulary'),
        });
      }
    });
    return items.slice(0, 12);
  }, [query, navigateToSkill, setActiveTab]);

  if (!searchOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-start justify-center p-4 pt-16 sm:pt-24"
      role="dialog"
      aria-modal="true"
      aria-label="Search SpeakUp"
    >
      <div className="w-full max-w-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
        <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-200 dark:border-slate-800">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search vocabulary, grammar rules, interview roleplays, articles..."
            className="flex-1 bg-transparent text-sm text-slate-900 dark:text-white focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            aria-label="Close search"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
          {!query.trim() ? (
            <p className="p-5 text-xs text-slate-500">
              Try searching for “interview”, “tenses”, “articulate”, “email”, or “podcast”.
            </p>
          ) : results.length === 0 ? (
            <p className="p-5 text-xs text-slate-500">No matching lessons or words found.</p>
          ) : (
            results.map((item, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  item.onSelect();
                  setSearchOpen(false);
                }}
                className="w-full text-left px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/70 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-xs text-[#3157D5] dark:text-[#7B9BFF] font-semibold">{item.type}</p>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                    {item.title}
                  </p>
                  <p className="text-xs text-slate-500 truncate">{item.subtitle}</p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
