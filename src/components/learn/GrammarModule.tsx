import React, { useState } from 'react';
import { CheckCircle2, RotateCcw } from 'lucide-react';
import { GRAMMAR_TOPICS } from '../../data/curriculum';
import { useApp } from '../../context/AppContext';
import type { CourseTier } from '../../types';

export function GrammarModule() {
  const { profile, recordSession } = useApp();
  const [tierFilter, setTierFilter] = useState<'All' | CourseTier>('All');
  const [selectedId, setSelectedId] = useState(GRAMMAR_TOPICS[0].id);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const filtered =
    tierFilter === 'All'
      ? GRAMMAR_TOPICS
      : GRAMMAR_TOPICS.filter((g) => g.tier === tierFilter);
  const topic = GRAMMAR_TOPICS.find((g) => g.id === selectedId) || GRAMMAR_TOPICS[0];

  const selectTopic = (id: string) => {
    setSelectedId(id);
    setAnswers({});
    setSubmitted(false);
  };

  const correctCount = topic.quiz.reduce(
    (acc, q, idx) => acc + (answers[idx] === q.answerIndex ? 1 : 0),
    0
  );
  const pct = Math.round((correctCount / topic.quiz.length) * 100);

  const handleSubmit = async () => {
    setSubmitted(true);
    await recordSession({
      module: 'grammar',
      title: topic.title,
      level: topic.tier,
      score: pct,
      durationMinutes: 5,
      aiFeedbackSummary: `Grammar Academy quiz "${topic.title}" completed with ${pct}% accuracy.`,
      lessonId: topic.id,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl">
          {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((tier) => (
            <button
              key={tier}
              type="button"
              onClick={() => setTierFilter(tier)}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold ${
                tierFilter === tier
                  ? 'bg-white dark:bg-slate-900 text-[#3157D5] dark:text-[#7B9BFF]'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {tier}
            </button>
          ))}
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Grammar Academy · Rules, real-world usage & quizzes
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 space-y-3">
          {filtered.map((item) => {
            const active = item.id === topic.id;
            const done = profile?.completedLessons.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectTopic(item.id)}
                className={`w-full text-left p-4 rounded-2xl border transition-colors ${
                  active
                    ? 'border-[#3157D5] bg-[#3157D5]/5 dark:bg-[#3157D5]/15'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>{item.tier}</span>
                  {done && <CheckCircle2 className="w-4 h-4 text-[#19B89A]" />}
                </div>
                <p className="font-display font-bold text-sm text-slate-900 dark:text-white mt-1">
                  {item.title}
                </p>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">{topic.tier} Grammar</p>
              <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white mt-1">
                {topic.title}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                {topic.summary}
              </p>
            </div>

            <div className="space-y-2 pt-3 border-t border-slate-100 dark:border-slate-800">
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Core Rules
              </h3>
              <ul className="list-disc pl-5 text-sm text-slate-700 dark:text-slate-300 space-y-1.5">
                {topic.rules.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>

            <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Examples in Context
              </h3>
              <div className="space-y-3">
                {topic.examples.map((ex, i) => (
                  <div
                    key={i}
                    className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm space-y-1"
                  >
                    {ex.wrong && (
                      <p className="text-rose-600 dark:text-rose-400 line-through">{ex.wrong}</p>
                    )}
                    <p className="text-[#118C75] dark:text-[#34D399] font-semibold">{ex.correct}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{ex.note}</p>
                  </div>
                ))}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                <span className="font-semibold text-slate-900 dark:text-white">Real-life application: </span>
                {topic.realLifeUsage}
              </p>
            </div>
          </div>

          {/* Interactive Grammar Quiz */}
          <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Quick Mastery Quiz
              </h3>
              {submitted && (
                <div className="flex items-center gap-3">
                  <span className="font-mono-nums text-sm font-bold text-[#19B89A]">
                    Score: {pct}%
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setAnswers({});
                      setSubmitted(false);
                    }}
                    className="text-xs font-semibold text-slate-500 hover:text-slate-800 inline-flex items-center gap-1"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Retry</span>
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-5">
              {topic.quiz.map((q, qIdx) => (
                <div key={qIdx} className="space-y-2.5">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {qIdx + 1}. {q.question}
                  </p>
                  <div className="space-y-2">
                    {q.options.map((opt, optIdx) => {
                      const picked = answers[qIdx] === optIdx;
                      const isCorrect = optIdx === q.answerIndex;
                      let style = 'border-slate-200 dark:border-slate-800 hover:border-slate-300';
                      if (submitted) {
                        if (isCorrect) style = 'border-[#19B89A] bg-[#19B89A]/10 text-[#0F766E] dark:text-[#34D399]';
                        else if (picked) style = 'border-rose-500 bg-rose-500/10 text-rose-600';
                      } else if (picked) {
                        style = 'border-[#3157D5] bg-[#3157D5]/10 text-[#3157D5] dark:text-[#7B9BFF]';
                      }
                      return (
                        <button
                          key={optIdx}
                          type="button"
                          onClick={() => !submitted && setAnswers((prev) => ({ ...prev, [qIdx]: optIdx }))}
                          className={`w-full min-h-[44px] text-left px-4 py-2.5 rounded-xl border text-xs font-medium ${style}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {submitted && (
                    <p className="text-xs text-slate-500 dark:text-slate-400">{q.explanation}</p>
                  )}
                </div>
              ))}
            </div>

            {!submitted && (
              <button
                type="button"
                onClick={handleSubmit}
                className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#3157D5] hover:bg-[#2647B8] text-white text-sm font-semibold"
              >
                Check Grammar Answers
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
