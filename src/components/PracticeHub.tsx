import React, { useState } from 'react';
import {
  Award,
  Volume2,
  Bookmark,
  Trash2,
  Plus,
  ArrowRight,
  CheckCircle2,
  Mic,
  BookOpen,
  Sparkles,
} from 'lucide-react';
import {
  ASSESSMENTS,
  DAILY_ESSENTIALS,
  DAILY_QUOTES,
  LEVEL_ORDER,
} from '../data/curriculum';
import { useApp } from '../context/AppContext';
import { playAiSpeech } from '../lib/ai';

type PracticeTab = 'assessments' | 'career' | 'quotes' | 'journal';

export function PracticeHub() {
  const {
    profile,
    journal,
    recordSession,
    navigateToSkill,
    toggleSaveQuote,
    addJournalEntry,
    removeJournalEntry,
    setCoachOpen,
  } = useApp();

  const [tab, setTab] = useState<PracticeTab>('assessments');
  const [activeAssessmentId, setActiveAssessmentId] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [assessmentResult, setAssessmentResult] = useState<{
    score: number;
    passed: boolean;
    advanced: boolean;
  } | null>(null);

  const [quoteCategory, setQuoteCategory] = useState('All');

  // Journal form
  const [jTitle, setJTitle] = useState('');
  const [jContent, setJContent] = useState('');
  const [jMood, setJMood] = useState('Confident');
  const [jTags, setJTags] = useState('speaking, reflection');

  const activeAssessment = ASSESSMENTS.find((a) => a.id === activeAssessmentId) || null;
  const quoteCategories = ['All', ...Array.from(new Set(DAILY_QUOTES.map((q) => q.category)))];
  const filteredQuotes =
    quoteCategory === 'All'
      ? DAILY_QUOTES
      : DAILY_QUOTES.filter((q) => q.category === quoteCategory);

  const handleSubmitAssessment = async () => {
    if (!activeAssessment) return;
    let correct = 0;
    activeAssessment.questions.forEach((q, idx) => {
      if (answers[idx] === q.answerIndex) correct += 1;
    });
    const score = Math.round((correct / activeAssessment.questions.length) * 100);
    const passed = score >= activeAssessment.passingScore;
    const canAdvance =
      passed &&
      activeAssessment.type === 'Monthly' &&
      profile != null &&
      LEVEL_ORDER.indexOf(profile.level) < LEVEL_ORDER.length - 1;

    setAssessmentResult({ score, passed, advanced: canAdvance });
    await recordSession({
      module: 'assessment',
      title: activeAssessment.title,
      level: profile?.level || 'Intermediate',
      score,
      durationMinutes: activeAssessment.durationMinutes,
      aiFeedbackSummary: passed
        ? `Passed ${activeAssessment.title} with ${score}%.`
        : `Completed ${activeAssessment.title} (${score}%). Target ${activeAssessment.passingScore}% to pass.`,
      unlockNextLevel: canAdvance,
    });
  };

  const handleSaveJournal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!jTitle.trim() || !jContent.trim()) return;
    const tagList = jTags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 8);
    await addJournalEntry({
      title: jTitle.trim(),
      content: jContent.trim(),
      mood: jMood,
      tags: tagList,
    });
    setJTitle('');
    setJContent('');
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
            Practice Lab & Assessments
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Level advancement exams, tongue twisters, interview drills, motivation quotes, and your learning journal.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl overflow-x-auto">
          {(
            [
              { id: 'assessments', label: 'Assessments' },
              { id: 'career', label: 'Drills & Career' },
              { id: 'quotes', label: 'Daily Quotes' },
              { id: 'journal', label: 'Journal' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${
                tab === t.id
                  ? 'bg-white dark:bg-slate-900 text-[#3157D5] dark:text-[#7B9BFF]'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab 1: Initial, Weekly, Monthly Assessments */}
      {tab === 'assessments' && (
        <div className="space-y-6">
          {/* Level Ladder */}
          <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Level Advancement Pathway
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Unlock the next tier by scoring 80%+ on the Monthly Level Advancement Exam.
                </p>
              </div>
              <span className="text-xs font-semibold text-[#3157D5] dark:text-[#7B9BFF]">
                Current Tier: {profile?.level}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {LEVEL_ORDER.map((lvl, idx) => {
                const currentIdx = LEVEL_ORDER.indexOf(profile?.level || 'Beginner');
                const reached = idx <= currentIdx;
                return (
                  <div
                    key={lvl}
                    className={`p-3 rounded-xl border text-xs ${
                      reached
                        ? 'border-[#3157D5] bg-[#3157D5]/5 dark:bg-[#3157D5]/15 text-slate-900 dark:text-white font-semibold'
                        : 'border-slate-200 dark:border-slate-800 text-slate-400'
                    }`}
                  >
                    <p className="font-mono-nums text-[11px] opacity-70">Level {idx + 1}</p>
                    <p className="mt-0.5">{lvl}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {!activeAssessment ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {ASSESSMENTS.map((test) => (
                <div
                  key={test.id}
                  className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col justify-between gap-5"
                >
                  <div className="space-y-2">
                    <p className="text-xs text-slate-500">
                      {test.type} · {test.durationMinutes} min · Pass {test.passingScore}%
                    </p>
                    <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                      {test.title}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {test.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveAssessmentId(test.id);
                      setAnswers({});
                      setAssessmentResult(null);
                    }}
                    className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-[#3157D5] hover:bg-[#2647B8] text-white text-xs font-semibold flex items-center justify-center gap-1.5"
                  >
                    <span>Start Assessment</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-6">
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <p className="text-xs text-slate-500">
                    {activeAssessment.type} Assessment · Passing threshold {activeAssessment.passingScore}%
                  </p>
                  <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                    {activeAssessment.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveAssessmentId(null)}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-800"
                >
                  Back to Tests
                </button>
              </div>

              {assessmentResult && (
                <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <Award className={`w-7 h-7 ${assessmentResult.passed ? 'text-[#19B89A]' : 'text-amber-500'}`} />
                    <div>
                      <p className="font-display font-bold text-lg text-slate-900 dark:text-white">
                        Score: <span className="font-mono-nums">{assessmentResult.score}%</span> ·{' '}
                        {assessmentResult.passed ? 'Passed' : 'Keep Practicing'}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        {assessmentResult.advanced
                          ? `Level unlocked! You advanced to ${profile?.level}.`
                          : assessmentResult.passed
                            ? 'Great milestone! Your communication scores have been updated.'
                            : `Aim for ${activeAssessment.passingScore}%+ on your next attempt.`}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveAssessmentId(null)}
                    className="min-h-[40px] px-4 py-2 rounded-xl bg-[#3157D5] text-white text-xs font-semibold"
                  >
                    Done
                  </button>
                </div>
              )}

              <div className="space-y-6">
                {activeAssessment.questions.map((q, qIdx) => (
                  <div key={qIdx} className="space-y-2.5">
                    <p className="text-xs text-slate-400">{q.skill}</p>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {qIdx + 1}. {q.prompt}
                    </p>
                    <div className="space-y-2">
                      {q.options.map((opt, optIdx) => {
                        const picked = answers[qIdx] === optIdx;
                        const isCorrect = optIdx === q.answerIndex;
                        let style = 'border-slate-200 dark:border-slate-800 hover:border-slate-300';
                        if (assessmentResult) {
                          if (isCorrect) style = 'border-[#19B89A] bg-[#19B89A]/10 text-[#0F766E] dark:text-[#34D399]';
                          else if (picked) style = 'border-rose-500 bg-rose-500/10 text-rose-600';
                        } else if (picked) {
                          style = 'border-[#3157D5] bg-[#3157D5]/10 text-[#3157D5] dark:text-[#7B9BFF]';
                        }
                        return (
                          <button
                            key={optIdx}
                            type="button"
                            onClick={() => !assessmentResult && setAnswers((p) => ({ ...p, [qIdx]: optIdx }))}
                            className={`w-full min-h-[44px] text-left px-4 py-2.5 rounded-xl border text-xs font-medium ${style}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                    {assessmentResult && (
                      <p className="text-xs text-slate-500">{q.explanation}</p>
                    )}
                  </div>
                ))}
              </div>

              {!assessmentResult && (
                <button
                  type="button"
                  onClick={handleSubmitAssessment}
                  className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#3157D5] hover:bg-[#2647B8] text-white text-sm font-semibold"
                >
                  Submit Assessment
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Pronunciation Tongue Twisters, Common Mistakes, Career Drills */}
      {tab === 'career' && (
        <div className="space-y-6">
          {/* Quick Launch Career & Communication Labs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                title: 'Interview Preparation',
                desc: 'Practice behavioral answers with AI Hiring Manager.',
                action: () => navigateToSkill('speaking'),
                icon: Mic,
              },
              {
                title: 'Group Discussion Lab',
                desc: 'Practice polite agreement and crisp point-making.',
                action: () => navigateToSkill('speaking'),
                icon: Sparkles,
              },
              {
                title: 'Business Email & Resume',
                desc: 'Refine formal proposals and cover letters with AI.',
                action: () => navigateToSkill('writing'),
                icon: BookOpen,
              },
              {
                title: 'Public Speaking Coach',
                desc: 'Get tailored speech outlines from SpeakUp AI Coach.',
                action: () => setCoachOpen(true),
                icon: CheckCircle2,
              },
            ].map((card) => (
              <button
                key={card.title}
                type="button"
                onClick={card.action}
                className="text-left p-5 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 hover:border-[#3157D5] transition-colors space-y-2"
              >
                <card.icon className="w-5 h-5 text-[#3157D5] dark:text-[#7B9BFF]" />
                <p className="font-display font-bold text-base text-slate-900 dark:text-white">
                  {card.title}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{card.desc}</p>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* English Tongue Twisters */}
            <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Pronunciation & Tongue Twisters
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Listen to the model cadence, then repeat aloud three times cleanly.
                </p>
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {DAILY_ESSENTIALS.tongueTwisters.map((tt, i) => (
                  <div key={i} className="py-3.5 flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <p className="text-xs text-slate-500">
                        {tt.difficulty} · Focus: {tt.focus}
                      </p>
                      <p className="text-sm font-medium text-slate-900 dark:text-white">{tt.text}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => playAiSpeech({ text: tt.text, voice: 'Kore', style: 'Crisp articulation trainer' })}
                      aria-label="Play tongue twister"
                      className="min-w-[40px] min-h-[40px] rounded-xl bg-[#3157D5]/10 text-[#3157D5] flex items-center justify-center shrink-0"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Common English Mistakes */}
            <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Common English Mistakes Fixed
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Replace frequent errors with polished, natural global English.
                </p>
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {DAILY_ESSENTIALS.commonMistakes.map((m, i) => (
                  <div key={i} className="py-3.5 space-y-1 text-sm">
                    <p className="text-rose-600 dark:text-rose-400 line-through">{m.wrong}</p>
                    <p className="text-[#118C75] dark:text-[#34D399] font-semibold">{m.right}</p>
                    <p className="text-xs text-slate-500">{m.reason}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Daily Motivation & Quotes Library */}
      {tab === 'quotes' && (
        <div className="space-y-5">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {quoteCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setQuoteCategory(cat)}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-xl border text-xs font-semibold whitespace-nowrap ${
                  quoteCategory === cat
                    ? 'bg-[#3157D5] border-[#3157D5] text-white'
                    : 'bg-white dark:bg-[#111827] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredQuotes.map((q) => {
              const saved = profile?.savedQuotes.includes(q.id);
              return (
                <div
                  key={q.id}
                  className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>{q.category}</span>
                      <button
                        type="button"
                        onClick={() => toggleSaveQuote(q.id)}
                        className={`inline-flex items-center gap-1 font-semibold ${
                          saved ? 'text-[#3157D5]' : 'text-slate-400 hover:text-slate-700'
                        }`}
                      >
                        <Bookmark className="w-4 h-4" />
                        <span>{saved ? 'Saved' : 'Save'}</span>
                      </button>
                    </div>
                    <blockquote className="font-display text-lg font-bold text-slate-900 dark:text-white leading-snug">
                      “{q.quote}”
                    </blockquote>
                    <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                      — {q.author}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300">{q.explanation}</p>
                    <p className="text-xs text-slate-500">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">Daily Lesson: </span>
                      {q.application}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 4: Personal Learning Journal */}
      {tab === 'journal' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleSaveJournal}
            className="lg:col-span-5 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4"
          >
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                New Journal Reflection
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Log new expressions you used today or reflect on a conversation.
              </p>
            </div>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Title</span>
              <input
                type="text"
                required
                value={jTitle}
                onChange={(e) => setJTitle(e.target.value)}
                placeholder="Spoke calmly in today’s team standup"
                className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Reflection</span>
              <textarea
                rows={5}
                required
                value={jContent}
                onChange={(e) => setJContent(e.target.value)}
                placeholder="Write a few sentences in English about what went well and one phrase you want to reuse..."
                className="w-full p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Mood</span>
                <select
                  value={jMood}
                  onChange={(e) => setJMood(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm"
                >
                  <option>Confident</option>
                  <option>Focused</option>
                  <option>Curious</option>
                  <option>Challenged</option>
                </select>
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Tags</span>
                <input
                  type="text"
                  value={jTags}
                  onChange={(e) => setJTags(e.target.value)}
                  placeholder="speaking, interview"
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm"
                />
              </label>
            </div>

            <button
              type="submit"
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#3157D5] hover:bg-[#2647B8] text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>Save Journal Entry</span>
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {journal.length === 0 ? (
              <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center text-sm text-slate-500">
                No journal reflections yet. Writing three honest sentences every evening accelerates fluency.
              </div>
            ) : (
              journal.map((entry) => (
                <article
                  key={entry.id}
                  className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-2"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-slate-500">
                        {new Date(entry.createdAtIso).toLocaleDateString()} · {entry.mood}
                        {entry.tags.length > 0 ? ` · ${entry.tags.join(', ')}` : ''}
                      </p>
                      <h3 className="font-display font-bold text-base text-slate-900 dark:text-white mt-0.5">
                        {entry.title}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeJournalEntry(entry.id)}
                      aria-label="Delete journal entry"
                      className="text-slate-400 hover:text-rose-500 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
                    {entry.content}
                  </p>
                </article>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
