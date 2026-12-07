import React, { useState, useEffect, useRef } from 'react';
import {
  Volume2,
  Bookmark,
  Download,
  CheckCircle2,
  Timer,
  Sparkles,
  BookOpen,
  Plus,
  Check,
} from 'lucide-react';
import { READING_PASSAGES, ASSETS } from '../../data/curriculum';
import { useApp } from '../../context/AppContext';
import { playAiSpeech, evaluateReadingSummary } from '../../lib/ai';
import type { CourseTier, ReadingEvaluation } from '../../types';

export function ReadingModule() {
  const {
    profile,
    vocabulary,
    addWordToVocabulary,
    recordSession,
    toggleBookmark,
    offlineLessonIds,
    toggleOfflineLesson,
    showToast,
  } = useApp();

  const [tierFilter, setTierFilter] = useState<'All' | CourseTier>('All');
  const [selectedId, setSelectedId] = useState(READING_PASSAGES[0].id);
  const [readingStartedAt, setReadingStartedAt] = useState<number | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [measuredWpm, setMeasuredWpm] = useState<number | null>(null);
  const [activeWord, setActiveWord] = useState<string | null>(null);
  const [mcqAnswers, setMcqAnswers] = useState<Record<number, number>>({});
  const [tfAnswers, setTfAnswers] = useState<Record<number, boolean>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [summaryText, setSummaryText] = useState('');
  const [aiEval, setAiEval] = useState<ReadingEvaluation | null>(null);
  const [evaluating, setEvaluating] = useState(false);
  const [evalError, setEvalError] = useState('');
  const timerRef = useRef<number | null>(null);

  const filtered =
    tierFilter === 'All'
      ? READING_PASSAGES
      : READING_PASSAGES.filter((p) => p.tier === tierFilter);
  const passage = READING_PASSAGES.find((p) => p.id === selectedId) || READING_PASSAGES[0];

  useEffect(() => {
    if (readingStartedAt && !measuredWpm) {
      timerRef.current = window.setInterval(() => {
        setElapsedSec(Math.max(1, Math.floor((Date.now() - readingStartedAt) / 1000)));
      }, 1000);
    }
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [readingStartedAt, measuredWpm]);

  const selectPassage = (id: string) => {
    setSelectedId(id);
    setReadingStartedAt(null);
    setElapsedSec(0);
    setMeasuredWpm(null);
    setActiveWord(null);
    setMcqAnswers({});
    setTfAnswers({});
    setQuizSubmitted(false);
    setSummaryText('');
    setAiEval(null);
    setEvalError('');
  };

  const handleToggleTimer = () => {
    if (!readingStartedAt) {
      setReadingStartedAt(Date.now());
      setMeasuredWpm(null);
      setElapsedSec(0);
    } else if (!measuredWpm) {
      const secs = Math.max(5, Math.floor((Date.now() - readingStartedAt) / 1000));
      const wpm = Math.round((passage.wordCount / secs) * 60);
      setMeasuredWpm(wpm);
      setElapsedSec(secs);
      showToast(`Measured reading speed: ${wpm} WPM`);
    } else {
      setReadingStartedAt(Date.now());
      setMeasuredWpm(null);
      setElapsedSec(0);
    }
  };

  const computeQuizAccuracy = () => {
    const total = passage.mcqs.length + passage.trueFalse.length;
    let correct = 0;
    passage.mcqs.forEach((q, i) => {
      if (mcqAnswers[i] === q.answerIndex) correct += 1;
    });
    passage.trueFalse.forEach((tf, i) => {
      if (tfAnswers[i] === tf.answer) correct += 1;
    });
    return { correct, total, pct: Math.round((correct / total) * 100) };
  };

  const handleSubmitQuiz = async () => {
    setQuizSubmitted(true);
    const { pct } = computeQuizAccuracy();
    await recordSession({
      module: 'reading',
      title: passage.title,
      level: passage.tier,
      score: pct,
      durationMinutes: Math.max(2, passage.estimatedMinutes),
      aiFeedbackSummary: `Reading comprehension ${pct}% accuracy${measuredWpm ? ` at ${measuredWpm} WPM` : ''}.`,
      lessonId: passage.id,
    });
  };

  const handleEvaluateSummary = async () => {
    if (summaryText.trim().length < 15) {
      setEvalError('Write at least one or two complete sentences summarizing the passage.');
      return;
    }
    setEvalError('');
    setEvaluating(true);
    try {
      const { pct } = computeQuizAccuracy();
      const result = await evaluateReadingSummary({
        passageTitle: passage.title,
        passageText: passage.paragraphs.join(' '),
        userSummary: summaryText.trim(),
        wpm: measuredWpm || 145,
        quizAccuracy: quizSubmitted ? pct : 80,
        level: profile?.level || passage.tier,
      });
      setAiEval(result);
      await recordSession({
        module: 'reading',
        title: `${passage.title} (Summary)`,
        level: passage.tier,
        score: result.summaryScore || 80,
        durationMinutes: Math.max(3, passage.estimatedMinutes),
        aiFeedbackSummary: result.feedback,
        lessonId: passage.id,
      });
    } catch (err) {
      setEvalError(err instanceof Error ? err.message : 'Failed to evaluate summary.');
    } finally {
      setEvaluating(false);
    }
  };

  const isBookmarked = profile?.bookmarks.includes(passage.id);
  const isOffline = offlineLessonIds.includes(passage.id);
  const quizStats = computeQuizAccuracy();

  const renderHighlightedParagraph = (para: string) => {
    if (!passage.difficultWords.length) return para;
    const escaped = passage.difficultWords.map((dw) =>
      dw.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
    );
    const regex = new RegExp(`\\b(${escaped.join('|')})\\b`, 'gi');
    const parts = para.split(regex);
    return parts.map((segment, i) => {
      const match = passage.difficultWords.find(
        (dw) => dw.word.toLowerCase() === segment.toLowerCase(),
      );
      if (!match) return <React.Fragment key={i}>{segment}</React.Fragment>;
      const isSelected = activeWord === match.word;
      return (
        <button
          key={i}
          type="button"
          onClick={() => setActiveWord(isSelected ? null : match.word)}
          className={`inline font-semibold underline decoration-dotted decoration-2 underline-offset-4 px-1 rounded transition-colors ${
            isSelected
              ? 'bg-[#3157D5] text-white decoration-white'
              : 'text-[#3157D5] dark:text-[#7B9BFF] bg-[#3157D5]/8 dark:bg-[#3157D5]/20 hover:bg-[#3157D5]/15'
          }`}
        >
          {segment}
        </button>
      );
    });
  };

  const handleSaveDifficultWord = async (dw: {
    word: string;
    ipa: string;
    meaning: string;
    hindi: string;
  }) => {
    const contextSentence =
      passage.paragraphs.find((p) => p.toLowerCase().includes(dw.word.toLowerCase())) ||
      `Encountered in "${passage.title}".`;
    await addWordToVocabulary(
      {
        id: `read-${passage.id}-${dw.word.toLowerCase()}`,
        word: dw.word,
        ipa: dw.ipa,
        meaning: dw.meaning,
        hindiMeaning: dw.hindi,
        partOfSpeech: 'key word',
        synonyms: [],
        antonyms: [],
        examples: [contextSentence.slice(0, 180)],
        commonUsage: `From Reading: ${passage.title}`,
        category: 'Reading Passage',
        difficulty: passage.tier,
      },
      'Reading Words',
    );
  };

  return (
    <div className="space-y-6">
      {/* Level Filter & Passage Selector */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl">
          {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((tier) => (
            <button
              key={tier}
              type="button"
              onClick={() => setTierFilter(tier)}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                tierFilter === tier
                  ? 'bg-white dark:bg-slate-900 text-[#3157D5] dark:text-[#7B9BFF] shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tier}
            </button>
          ))}
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Select a leveled passage · Tap highlighted words for IPA & audio
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Passage List Sidebar */}
        <div className="lg:col-span-4 space-y-3">
          <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827]">
            <img
              src={ASSETS.readingEditorial}
              alt="Focused reading study desk"
              referrerPolicy="no-referrer"
              className="w-full h-36 object-cover"
            />
            <div className="p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Reading Curriculum</p>
              <p className="font-display font-bold text-base text-slate-900 dark:text-white mt-0.5">
                Speed, Clarity & Comprehension
              </p>
            </div>
          </div>

          {filtered.map((item) => {
            const active = item.id === passage.id;
            const done = profile?.completedLessons.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectPassage(item.id)}
                className={`w-full text-left p-4 rounded-2xl border transition-colors ${
                  active
                    ? 'border-[#3157D5] bg-[#3157D5]/5 dark:bg-[#3157D5]/15'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>{item.tier} · {item.genre}</span>
                  {done && <CheckCircle2 className="w-4 h-4 text-[#19B89A]" />}
                </div>
                <p className="font-display font-bold text-sm text-slate-900 dark:text-white mt-1">
                  {item.title}
                </p>
                <p className="text-xs font-mono-nums text-slate-500 dark:text-slate-400 mt-1">
                  {item.wordCount} words · {item.estimatedMinutes} min read
                </p>
              </button>
            );
          })}
        </div>

        {/* Active Reading Stage */}
        <div className="lg:col-span-8 space-y-6">
          <article className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="space-y-1">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {passage.tier} · {passage.genre} · {passage.wordCount} words
                </p>
                <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                  {passage.title}
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleToggleTimer}
                  className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#3157D5] text-white text-xs font-semibold flex items-center gap-1.5"
                >
                  <Timer className="w-4 h-4" />
                  <span>
                    {!readingStartedAt
                      ? 'Start WPM Timer'
                      : !measuredWpm
                        ? `Finish (${elapsedSec}s)`
                        : `${measuredWpm} WPM · Retry`}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => toggleBookmark(passage.id)}
                  aria-label="Bookmark passage"
                  className={`min-w-[40px] min-h-[40px] rounded-xl border flex items-center justify-center ${
                    isBookmarked
                      ? 'border-[#3157D5] text-[#3157D5] bg-[#3157D5]/10'
                      : 'border-slate-200 dark:border-slate-700 text-slate-500'
                  }`}
                >
                  <Bookmark className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => toggleOfflineLesson(passage.id)}
                  aria-label="Download for offline access"
                  className={`min-w-[40px] min-h-[40px] rounded-xl border flex items-center justify-center ${
                    isOffline
                      ? 'border-[#19B89A] text-[#19B89A] bg-[#19B89A]/10'
                      : 'border-slate-200 dark:border-slate-700 text-slate-500'
                  }`}
                >
                  <Download className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Passage Prose with Inline Clickable Difficult Words */}
            <div className="space-y-4 text-base leading-relaxed text-slate-800 dark:text-slate-200">
              {passage.paragraphs.map((para, idx) => (
                <p key={idx}>{renderHighlightedParagraph(para)}</p>
              ))}
            </div>

            {/* Listen to Passage */}
            <div className="pt-2">
              <button
                type="button"
                onClick={() => playAiSpeech({ text: passage.paragraphs.join(' '), voice: 'Kore' })}
                className="min-h-[40px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-2"
              >
                <Volume2 className="w-4 h-4 text-[#3157D5]" />
                <span>Listen to Passage Aloud</span>
              </button>
            </div>

            {/* Highlighted Difficult Words */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-[#3157D5]" />
                <span>Key Vocabulary in This Passage</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {passage.difficultWords.map((dw) => (
                  <button
                    key={dw.word}
                    type="button"
                    onClick={() => setActiveWord(activeWord === dw.word ? null : dw.word)}
                    className={`min-h-[38px] px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                      activeWord === dw.word
                        ? 'border-[#3157D5] bg-[#3157D5] text-white'
                        : 'border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-[#3157D5]'
                    }`}
                  >
                    {dw.word}
                  </button>
                ))}
              </div>

              {activeWord && (
                (() => {
                  const found = passage.difficultWords.find((w) => w.word === activeWord);
                  if (!found) return null;
                  const alreadySaved = vocabulary.some(
                    (v) => v.word.toLowerCase() === found.word.toLowerCase(),
                  );
                  return (
                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <p className="text-sm font-bold text-slate-900 dark:text-white">
                          {found.word}{' '}
                          <span className="font-mono-nums font-normal text-xs text-slate-500">
                            {found.ipa}
                          </span>
                        </p>
                        <p className="text-xs text-slate-700 dark:text-slate-300">{found.meaning}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">Hindi: {found.hindi}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => playAiSpeech({ text: found.word, voice: 'Kore' })}
                          aria-label={`Pronounce ${found.word}`}
                          className="min-w-[40px] min-h-[40px] rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-[#3157D5]"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleSaveDifficultWord(found)}
                          className={`min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                            alreadySaved
                              ? 'bg-[#19B89A]/15 text-[#0F766E] dark:text-[#34D399]'
                              : 'bg-[#3157D5] hover:bg-[#2647B8] text-white'
                          }`}
                        >
                          {alreadySaved ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                          <span>{alreadySaved ? 'Saved' : 'Add to Vocabulary'}</span>
                        </button>
                      </div>
                    </div>
                  );
                })()
              )}
            </div>
          </article>

          {/* Comprehension Check: MCQs + True/False */}
          <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Comprehension Check
              </h3>
              {quizSubmitted && (
                <span className="font-mono-nums text-sm font-bold text-[#19B89A]">
                  {quizStats.correct}/{quizStats.total} ({quizStats.pct}%)
                </span>
              )}
            </div>

            <div className="space-y-5">
              {passage.mcqs.map((q, qIdx) => (
                <div key={qIdx} className="space-y-2.5">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {qIdx + 1}. {q.question}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt, optIdx) => {
                      const picked = mcqAnswers[qIdx] === optIdx;
                      const isCorrect = optIdx === q.answerIndex;
                      let stateStyle =
                        'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700';
                      if (quizSubmitted) {
                        if (isCorrect) stateStyle = 'border-[#19B89A] bg-[#19B89A]/10 text-[#0F766E] dark:text-[#34D399]';
                        else if (picked) stateStyle = 'border-rose-500 bg-rose-500/10 text-rose-700 dark:text-rose-300';
                      } else if (picked) {
                        stateStyle = 'border-[#3157D5] bg-[#3157D5]/10 text-[#3157D5] dark:text-[#7B9BFF]';
                      }
                      return (
                        <button
                          key={optIdx}
                          type="button"
                          onClick={() => !quizSubmitted && setMcqAnswers((prev) => ({ ...prev, [qIdx]: optIdx }))}
                          className={`min-h-[44px] text-left px-3.5 py-2.5 rounded-xl border text-xs font-medium transition-colors ${stateStyle}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {quizSubmitted && (
                    <p className="text-xs text-slate-500 dark:text-slate-400">{q.explanation}</p>
                  )}
                </div>
              ))}

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">True or False</p>
                {passage.trueFalse.map((tf, idx) => (
                  <div key={idx} className="space-y-2">
                    <p className="text-sm text-slate-900 dark:text-white">{tf.statement}</p>
                    <div className="flex items-center gap-2">
                      {[true, false].map((val) => {
                        const picked = tfAnswers[idx] === val;
                        const isCorrect = tf.answer === val;
                        let style = 'border-slate-200 dark:border-slate-700';
                        if (quizSubmitted) {
                          if (isCorrect) style = 'border-[#19B89A] bg-[#19B89A]/10 text-[#0F766E] dark:text-[#34D399]';
                          else if (picked) style = 'border-rose-500 bg-rose-500/10 text-rose-600';
                        } else if (picked) {
                          style = 'border-[#3157D5] bg-[#3157D5] text-white';
                        }
                        return (
                          <button
                            key={String(val)}
                            type="button"
                            onClick={() => !quizSubmitted && setTfAnswers((prev) => ({ ...prev, [idx]: val }))}
                            className={`min-h-[40px] px-5 py-2 rounded-xl border text-xs font-semibold transition-colors ${style}`}
                          >
                            {val ? 'True' : 'False'}
                          </button>
                        );
                      })}
                    </div>
                    {quizSubmitted && (
                      <p className="text-xs text-slate-500 dark:text-slate-400">{tf.explanation}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {!quizSubmitted && (
              <button
                type="button"
                onClick={handleSubmitQuiz}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#3157D5] hover:bg-[#2647B8] text-white text-sm font-semibold transition-colors"
              >
                Check Comprehension Answers
              </button>
            )}
          </div>

          {/* AI Summary Evaluation & Personalized Recommendation */}
          <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
            <div>
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Summarize What You Read (AI Feedback)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Explain the main idea in 2–4 sentences in your own words to lock in retention.
              </p>
            </div>

            <textarea
              rows={3}
              value={summaryText}
              onChange={(e) => setSummaryText(e.target.value)}
              placeholder="Write your brief summary of the passage here..."
              className="w-full p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-[#3157D5]"
            />

            {evalError && <p className="text-xs text-rose-600 dark:text-rose-400">{evalError}</p>}

            <button
              type="button"
              disabled={evaluating}
              onClick={handleEvaluateSummary}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#3157D5] hover:bg-[#2647B8] text-white text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-60"
            >
              <Sparkles className="w-4 h-4" />
              <span>{evaluating ? 'Analyzing Summary...' : 'Get AI Reading Feedback'}</span>
            </button>

            {aiEval && (
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-900 dark:text-white">Summary Score</span>
                  <span className="font-mono-nums font-bold text-[#19B89A]">
                    {aiEval.summaryScore}/100
                  </span>
                </div>
                <p className="text-slate-700 dark:text-slate-300">{aiEval.feedback}</p>
                {aiEval.speedAdvice && (
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">Pace Advice:</span>{' '}
                    {aiEval.speedAdvice}
                  </p>
                )}
                {aiEval.missedIdea && (
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">Detail to Add:</span>{' '}
                    {aiEval.missedIdea}
                  </p>
                )}
                {aiEval.recommendedTopics?.length > 0 && (
                  <div className="pt-2">
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      Recommended Next Reading Topics:
                    </p>
                    <ul className="list-disc pl-5 mt-1 text-xs text-slate-600 dark:text-slate-400 space-y-0.5">
                      {aiEval.recommendedTopics.map((topic, i) => (
                        <li key={i}>{topic}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
