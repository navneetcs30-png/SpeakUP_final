import React, { useState } from 'react';
import { Sparkles, CheckCircle2, Copy, RotateCcw, Target } from 'lucide-react';
import { WRITING_LESSONS } from '../../data/curriculum';
import { useApp } from '../../context/AppContext';
import { evaluateWriting } from '../../lib/ai';
import type { CourseTier, WritingEvaluation } from '../../types';

const DAILY_WRITING_CHALLENGE = {
  id: 'daily-writing-150',
  title: 'Daily Challenge: My Routine & Tomorrow’s Focus',
  targetWords: 150,
  prompt:
    'Write 150 words about your daily routine, one communication habit you practiced today, and one specific goal you want to accomplish tomorrow.',
  guidelines: [
    'Aim for 150 clear words across 2–3 short paragraphs.',
    'Use transition words like "First", "Meanwhile", "As a result", and "Tomorrow".',
    'Keep sentences active and direct—then run AI evaluation for instant rewrites.',
  ],
  starter:
    'My typical day starts with twenty quiet minutes dedicated to clarity and learning. First, I...',
};

export function WritingModule() {
  const { profile, recordSession, showToast } = useApp();
  const [tierFilter, setTierFilter] = useState<'All' | CourseTier>('All');
  const [mode, setMode] = useState<'guided' | 'challenge' | 'free'>('guided');
  const [selectedId, setSelectedId] = useState(WRITING_LESSONS[0].id);
  const [text, setText] = useState('');
  const [evaluating, setEvaluating] = useState(false);
  const [evaluation, setEvaluation] = useState<WritingEvaluation | null>(null);
  const [error, setError] = useState('');

  const filtered =
    tierFilter === 'All'
      ? WRITING_LESSONS
      : WRITING_LESSONS.filter((l) => l.tier === tierFilter);
  const lesson = WRITING_LESSONS.find((l) => l.id === selectedId) || WRITING_LESSONS[0];

  const wordCount = text.trim() ? text.trim().split(/\s+/).filter(Boolean).length : 0;

  const handleEvaluate = async () => {
    if (text.trim().length < 15) {
      setError('Please write at least a couple of sentences before running AI review.');
      return;
    }
    setError('');
    setEvaluating(true);
    try {
      const taskTitle =
        mode === 'guided'
          ? lesson.title
          : mode === 'challenge'
            ? DAILY_WRITING_CHALLENGE.title
            : 'AI Writing Assistant Check';
      const result = await evaluateWriting({
        text: text.trim(),
        taskTitle,
        level: profile?.level || lesson.tier,
        hindiSupport: Boolean(profile?.hindiSupport),
      });
      setEvaluation(result);
      await recordSession({
        module: 'writing',
        title: taskTitle,
        level: mode === 'guided' ? lesson.tier : profile?.level || 'Intermediate',
        score: result.overallScore || 75,
        durationMinutes: Math.max(4, Math.round(wordCount / 25)),
        aiFeedbackSummary: result.summaryFeedback || 'Writing evaluated by AI.',
        lessonId: mode === 'guided' ? lesson.id : mode === 'challenge' ? DAILY_WRITING_CHALLENGE.id : undefined,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Evaluation failed.');
    } finally {
      setEvaluating(false);
    }
  };

  const handleCopyRewrite = async () => {
    if (!evaluation?.rewrittenVersion) return;
    try {
      await navigator.clipboard.writeText(evaluation.rewrittenVersion);
      showToast('Rewritten version copied.');
    } catch {
      showToast('Copy failed.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Mode & Tier Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl">
          <button
            type="button"
            onClick={() => {
              setMode('guided');
              setEvaluation(null);
            }}
            className={`min-h-[38px] px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              mode === 'guided'
                ? 'bg-white dark:bg-slate-900 text-[#3157D5] dark:text-[#7B9BFF]'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Guided Courses
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('challenge');
              setEvaluation(null);
            }}
            className={`min-h-[38px] px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              mode === 'challenge'
                ? 'bg-white dark:bg-slate-900 text-[#3157D5] dark:text-[#7B9BFF]'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Daily 150-Word Challenge
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('free');
              setEvaluation(null);
            }}
            className={`min-h-[38px] px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              mode === 'free'
                ? 'bg-white dark:bg-slate-900 text-[#3157D5] dark:text-[#7B9BFF]'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            AI Writing Assistant
          </button>
        </div>

        {mode === 'guided' && (
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl">
            {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((tier) => (
              <button
                key={tier}
                type="button"
                onClick={() => setTierFilter(tier)}
                className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold ${
                  tierFilter === tier
                    ? 'bg-white dark:bg-slate-900 text-[#3157D5] dark:text-[#7B9BFF]'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {tier}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Lessons Column (Guided Mode) */}
        {mode === 'guided' && (
          <div className="lg:col-span-4 space-y-3">
            {filtered.map((item) => {
              const active = item.id === lesson.id;
              const done = profile?.completedLessons.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(item.id);
                    setEvaluation(null);
                    setError('');
                  }}
                  className={`w-full text-left p-4 rounded-2xl border transition-colors ${
                    active
                      ? 'border-[#3157D5] bg-[#3157D5]/5 dark:bg-[#3157D5]/15'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>{item.tier} · {item.topicType}</span>
                    {done && <CheckCircle2 className="w-4 h-4 text-[#19B89A]" />}
                  </div>
                  <p className="font-display font-bold text-sm text-slate-900 dark:text-white mt-1">
                    {item.title}
                  </p>
                  <p className="text-xs font-mono-nums text-slate-500 mt-1">
                    Target ~{item.targetWords} words
                  </p>
                </button>
              );
            })}
          </div>
        )}

        {/* Right Editor & AI Review Panel */}
        <div className={`${mode === 'guided' ? 'lg:col-span-8' : 'lg:col-span-12'} space-y-6`}>
          <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
            {mode === 'guided' ? (
              <div className="space-y-2 pb-4 border-b border-slate-100 dark:border-slate-800">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {lesson.tier} · {lesson.topicType} · Target {lesson.targetWords} words
                </p>
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  {lesson.title}
                </h2>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {lesson.prompt}
                </p>
                <ul className="list-disc pl-5 text-xs text-slate-500 dark:text-slate-400 space-y-1 pt-1">
                  {lesson.guidelines.map((g, idx) => (
                    <li key={idx}>{g}</li>
                  ))}
                </ul>
              </div>
            ) : mode === 'challenge' ? (
              <div className="space-y-2 pb-4 border-b border-slate-100 dark:border-slate-800">
                <p className="text-xs text-[#118C75] dark:text-[#34D399] font-semibold inline-flex items-center gap-1.5">
                  <Target className="w-3.5 h-3.5" />
                  <span>Daily Writing Habit · Target {DAILY_WRITING_CHALLENGE.targetWords} words</span>
                </p>
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  {DAILY_WRITING_CHALLENGE.title}
                </h2>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {DAILY_WRITING_CHALLENGE.prompt}
                </p>
                <ul className="list-disc pl-5 text-xs text-slate-500 dark:text-slate-400 space-y-1 pt-1">
                  {DAILY_WRITING_CHALLENGE.guidelines.map((g, idx) => (
                    <li key={idx}>{g}</li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="pb-3 border-b border-slate-100 dark:border-slate-800">
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  AI Writing Assistant
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Write or paste any email, essay, resume paragraph, or diary entry for instant grammar, vocabulary, and clarity review.
                </p>
              </div>
            )}

            <div className="space-y-2">
              {(() => {
                const targetGoal =
                  mode === 'guided'
                    ? lesson.targetWords
                    : mode === 'challenge'
                      ? DAILY_WRITING_CHALLENGE.targetWords
                      : 0;
                const progressPct = targetGoal > 0 ? Math.min(100, Math.round((wordCount / targetGoal) * 100)) : 0;
                return (
                  <>
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-mono-nums">
                        {wordCount} {wordCount === 1 ? 'word' : 'words'}
                        {targetGoal > 0 ? ` / ${targetGoal} target (${progressPct}%)` : ''}
                      </span>
                      <div className="flex items-center gap-3">
                        {(mode === 'guided' || mode === 'challenge') && (
                          <button
                            type="button"
                            onClick={() =>
                              setText(
                                mode === 'guided' ? lesson.sampleStarter : DAILY_WRITING_CHALLENGE.starter,
                              )
                            }
                            className="text-[#3157D5] dark:text-[#7B9BFF] font-semibold hover:underline"
                          >
                            Insert Starter
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setText('');
                            setEvaluation(null);
                          }}
                          className="inline-flex items-center gap-1 hover:text-slate-800 dark:hover:text-slate-200"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Clear</span>
                        </button>
                      </div>
                    </div>
                    {targetGoal > 0 && (
                      <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            progressPct >= 100 ? 'bg-[#19B89A]' : 'bg-[#3157D5]'
                          }`}
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                    )}
                  </>
                );
              })()}

              <textarea
                rows={8}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Start writing your response here..."
                className="w-full p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#3157D5]"
              />
            </div>

            {error && <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>}

            <button
              type="button"
              disabled={evaluating}
              onClick={handleEvaluate}
              className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#3157D5] hover:bg-[#2647B8] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors disabled:opacity-60"
            >
              <Sparkles className="w-4 h-4" />
              <span>{evaluating ? 'Reviewing Writing...' : 'Evaluate with AI Assistant'}</span>
            </button>
          </div>

          {/* Structured AI Writing Feedback */}
          {evaluation && (
            <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <p className="text-xs text-slate-500">Overall Quality</p>
                  <p className="font-display text-2xl font-bold font-mono-nums text-[#3157D5] dark:text-[#7B9BFF]">
                    {evaluation.overallScore}/100
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Grammar</p>
                  <p className="font-display text-2xl font-bold font-mono-nums text-slate-900 dark:text-white">
                    {evaluation.grammarScore}/100
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Vocabulary</p>
                  <p className="font-display text-2xl font-bold font-mono-nums text-slate-900 dark:text-white">
                    {evaluation.vocabularyScore}/100
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Clarity</p>
                  <p className="font-display text-2xl font-bold font-mono-nums text-[#19B89A]">
                    {evaluation.clarityScore}/100
                  </p>
                </div>
              </div>

              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {evaluation.summaryFeedback}
              </p>

              {evaluation.hindiTip && (
                <p className="text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-900 p-3.5 rounded-xl">
                  <span className="font-semibold text-slate-900 dark:text-white">Hindi Tip: </span>
                  {evaluation.hindiTip}
                </p>
              )}

              {/* Corrections */}
              {evaluation.mistakes?.length > 0 && (
                <div className="space-y-3">
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                    Grammar & Spelling Corrections
                  </h3>
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {evaluation.mistakes.map((m, i) => (
                      <div key={i} className="py-3 space-y-1 text-sm">
                        <p className="text-xs text-slate-400">{m.category}</p>
                        <p className="text-rose-600 dark:text-rose-400 line-through">{m.original}</p>
                        <p className="text-[#118C75] dark:text-[#34D399] font-semibold">{m.corrected}</p>
                        <p className="text-xs text-slate-600 dark:text-slate-400">{m.explanation}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Vocabulary Upgrades */}
              {evaluation.vocabularyUpgrades?.length > 0 && (
                <div className="space-y-2.5">
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                    Stronger Vocabulary Choices
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {evaluation.vocabularyUpgrades.map((v, i) => (
                      <div
                        key={i}
                        className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs space-y-1"
                      >
                        <p>
                          <span className="text-slate-500">{v.basic}</span> →{' '}
                          <span className="font-bold text-[#3157D5] dark:text-[#7B9BFF]">{v.upgraded}</span>
                        </p>
                        <p className="text-slate-600 dark:text-slate-400">{v.reason}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Professionally Rewritten Version */}
              {evaluation.rewrittenVersion && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                      Polished Rewrite
                    </h3>
                    <button
                      type="button"
                      onClick={handleCopyRewrite}
                      className="text-xs font-semibold text-[#3157D5] dark:text-[#7B9BFF] inline-flex items-center gap-1 hover:underline"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </button>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-800 dark:text-slate-200 whitespace-pre-wrap leading-relaxed">
                    {evaluation.rewrittenVersion}
                  </div>
                </div>
              )}

              {/* Next Steps */}
              {evaluation.improvements?.length > 0 && (
                <div className="space-y-2">
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                    Key Improvements for Next Time
                  </h3>
                  <ul className="list-disc pl-5 text-sm text-slate-600 dark:text-slate-300 space-y-1">
                    {evaluation.improvements.map((imp, idx) => (
                      <li key={idx}>{imp}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
