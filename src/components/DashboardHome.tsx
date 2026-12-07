import React, { useState, useMemo } from 'react';
import {
  BookOpen,
  PenTool,
  Mic,
  Headphones,
  Volume2,
  Bookmark,
  CheckCircle2,
  Circle,
  Share2,
  Sparkles,
  Flame,
  Search,
  RefreshCw,
  ArrowRight,
  Plus,
  MessageSquare,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  VOCABULARY_BANK,
  DAILY_QUOTES,
  DAILY_ESSENTIALS,
  ASSETS,
} from '../data/curriculum';
import { playAiSpeech, generateFreshPractice } from '../lib/ai';
import type { LearnSubModule } from '../types';

export function DashboardHome() {
  const {
    profile,
    vocabulary,
    todayProgress,
    navigateToSkill,
    setActiveTab,
    setCoachOpen,
    setSearchOpen,
    addWordToVocabulary,
    toggleSaveQuote,
    toggleDailyTask,
    updateDailyPlan,
    showToast,
  } = useApp();

  const [audioBusy, setAudioBusy] = useState(false);
  const [quoteIdx, setQuoteIdx] = useState(() => new Date().getDate() % DAILY_QUOTES.length);
  const [editingPlan, setEditingPlan] = useState(false);
  const [draftPlan, setDraftPlan] = useState(
    profile?.dailyPlanMinutes || { vocab: 5, reading: 5, writing: 5, speaking: 10, listening: 5 }
  );
  const [refreshingChallenge, setRefreshingChallenge] = useState(false);
  const [customDailyIdea, setCustomDailyIdea] = useState<{
    writingPrompt: string;
    speakingPrompt: string;
    idiom: string;
    idiomMeaning: string;
    mistakeWrong: string;
    mistakeRight: string;
    mistakeReason: string;
  } | null>(null);

  const dayOfYear = useMemo(() => Math.floor(Date.now() / 86400000), []);
  const wordOfTheDay = VOCABULARY_BANK[dayOfYear % VOCABULARY_BANK.length];
  const quoteOfTheDay = DAILY_QUOTES[quoteIdx % DAILY_QUOTES.length];

  if (!profile) return null;

  const isWordSaved = vocabulary.some(
    (v) => v.word.toLowerCase() === wordOfTheDay.word.toLowerCase()
  );
  const isQuoteSaved = profile.savedQuotes.includes(quoteOfTheDay.id);

  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  })();

  const skillCards: {
    id: LearnSubModule;
    title: string;
    desc: string;
    dailyActivity: string;
    score: number;
    done: boolean;
    icon: React.ComponentType<{ className?: string }>;
    accent: string;
  }[] = [
    {
      id: 'reading',
      title: 'Reading',
      desc: 'Improve comprehension, vocabulary context, and reading speed (WPM).',
      dailyActivity: 'Read 1 article & answer 4 checks',
      score: profile.skillScores.reading,
      done: todayProgress.readingDone,
      icon: BookOpen,
      accent: 'text-[#3157D5] dark:text-[#7B9BFF]',
    },
    {
      id: 'writing',
      title: 'Writing',
      desc: 'Sharpen grammar, structure, and professional tone with AI review.',
      dailyActivity: 'Complete 1 guided writing task',
      score: profile.skillScores.writing,
      done: todayProgress.writingDone,
      icon: PenTool,
      accent: 'text-[#7957D5] dark:text-[#A78BFA]',
    },
    {
      id: 'speaking',
      title: 'Speaking',
      desc: 'Practice real scenarios aloud for pronunciation, fluency, and poise.',
      dailyActivity: '2-minute AI voice conversation',
      score: profile.skillScores.speaking,
      done: todayProgress.speakingDone,
      icon: Mic,
      accent: 'text-[#19B89A] dark:text-[#34D399]',
    },
    {
      id: 'listening',
      title: 'Listening',
      desc: 'Train your ear across accents, dictation, and spoken comprehension.',
      dailyActivity: '1 audio exercise + dictation',
      score: profile.skillScores.listening,
      done: todayProgress.listeningDone,
      icon: Headphones,
      accent: 'text-sky-600 dark:text-sky-400',
    },
  ];

  const completedTodayCount = [
    todayProgress.vocabDone,
    todayProgress.readingDone,
    todayProgress.writingDone,
    todayProgress.speakingDone,
    todayProgress.listeningDone,
  ].filter(Boolean).length;

  const handleSpeakWord = async () => {
    setAudioBusy(true);
    try {
      await playAiSpeech({
        text: `${wordOfTheDay.word}. ${wordOfTheDay.examples[0]}`,
        voice: 'Kore',
        onEnd: () => setAudioBusy(false),
      });
    } catch {
      setAudioBusy(false);
    }
  };

  const handleShareQuote = async () => {
    const shareText = `"${quoteOfTheDay.quote}" — ${quoteOfTheDay.author} (via SpeakUp)`;
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareText);
        showToast('Quote copied to clipboard.');
      }
    } catch {
      showToast('Quote ready to share.');
    }
  };

  const handleRefreshDailyAI = async () => {
    setRefreshingChallenge(true);
    try {
      const fresh = await generateFreshPractice({
        level: profile.level,
        primaryGoal: profile.primaryGoal,
        challengeType: 'daily',
      });
      setCustomDailyIdea(fresh);
      showToast('Generated fresh AI practice prompts for today.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not refresh challenge.');
    } finally {
      setRefreshingChallenge(false);
    }
  };

  return (
    <div className="space-y-8 pb-8">
      {/* Welcome Banner & Primary Focal Anchor */}
      <section className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-7">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-4">
            {profile.photoURL ? (
              <img
                src={profile.photoURL}
                alt={profile.displayName}
                referrerPolicy="no-referrer"
                className="w-14 h-14 rounded-2xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
              />
            ) : (
              <div className="w-14 h-14 rounded-2xl bg-[#3157D5] text-white font-display font-bold text-xl flex items-center justify-center shrink-0">
                {profile.displayName.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-[#3157D5] dark:text-[#7B9BFF]">{profile.level}</span>
                <span aria-hidden="true">·</span>
                <span>Target {profile.dailyMinutes} min/day</span>
                <span aria-hidden="true">·</span>
                <span>{profile.primaryGoal}</span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
                {greeting}, {profile.displayName.split(' ')[0]}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
            >
              <Search className="w-4 h-4" />
              <span>Search lessons</span>
            </button>
            <button
              type="button"
              onClick={() => setCoachOpen(true)}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#3157D5] hover:bg-[#2647B8] text-white text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Ask AI Coach</span>
            </button>
          </div>
        </div>

        {/* Clean 4-Metric Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6 pt-6 border-t border-slate-100 dark:border-slate-800">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Learning Streak</p>
            <p className="mt-1 font-display text-2xl font-bold font-mono-nums text-slate-900 dark:text-white flex items-center gap-1.5">
              <Flame className="w-5 h-5 text-amber-500" />
              <span>{profile.streakDays} {profile.streakDays === 1 ? 'day' : 'days'}</span>
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Communication Score</p>
            <p className="mt-1 font-display text-2xl font-bold font-mono-nums text-[#3157D5] dark:text-[#7B9BFF]">
              {profile.overallScore}<span className="text-sm font-normal text-slate-400">/100</span>
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Today’s Progress</p>
            <p className="mt-1 font-display text-2xl font-bold font-mono-nums text-slate-900 dark:text-white">
              {todayProgress.minutesLogged}<span className="text-sm font-normal text-slate-400"> / {profile.dailyMinutes} min</span>
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Saved Vocabulary</p>
            <p className="mt-1 font-display text-2xl font-bold font-mono-nums text-[#19B89A]">
              {vocabulary.length} <span className="text-sm font-normal text-slate-400">words</span>
            </p>
          </div>
        </div>
      </section>

      {/* Four Core Communication Skills */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Core Communication Skills
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Structured courses from beginner foundations to executive fluency.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigateToSkill('grammar')}
            className="text-sm font-semibold text-[#3157D5] dark:text-[#7B9BFF] hover:underline whitespace-nowrap shrink-0"
          >
            Open Grammar Academy
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {skillCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.id}
                className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-800/80 flex items-center justify-center">
                      <Icon className={`w-5 h-5 ${card.accent}`} />
                    </div>
                    <span className="text-xs font-mono-nums font-semibold text-slate-700 dark:text-slate-300">
                      {card.score}% mastery
                    </span>
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                      {card.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                      {card.desc}
                    </p>
                  </div>
                  <div className="space-y-1.5">
                    <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#3157D5] rounded-full transition-all"
                        style={{ width: `${card.score}%` }}
                      />
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {card.done ? 'Completed today · ' : 'Today · '}
                      {card.dailyActivity}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => navigateToSkill(card.id)}
                  className="w-full min-h-[42px] px-4 py-2 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-semibold hover:bg-[#3157D5] dark:hover:bg-[#3157D5] dark:hover:text-white transition-colors flex items-center justify-center gap-1.5"
                >
                  <span>Start Learning</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Two-Column Core Rhythm: Daily Challenge + Daily Vocabulary */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Daily Challenge & Schedule */}
        <div className="lg:col-span-7 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Daily Challenge · <span className="font-mono-nums">{completedTodayCount}/5</span> tasks complete
                </p>
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                  Today’s Multi-Skill Practice
                </h2>
              </div>
              <button
                type="button"
                disabled={refreshingChallenge}
                onClick={handleRefreshDailyAI}
                className="min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-1.5 transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${refreshingChallenge ? 'animate-spin' : ''}`} />
                <span>Fresh AI Prompts</span>
              </button>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {[
                {
                  key: 'vocabDone' as const,
                  label: 'Learn 5 new vocabulary words',
                  mins: profile.dailyPlanMinutes.vocab,
                  done: todayProgress.vocabDone,
                  onGo: () => setActiveTab('vocabulary'),
                },
                {
                  key: 'readingDone' as const,
                  label: 'Read 1 leveled article & summarize',
                  mins: profile.dailyPlanMinutes.reading,
                  done: todayProgress.readingDone,
                  onGo: () => navigateToSkill('reading'),
                },
                {
                  key: 'writingDone' as const,
                  label: customDailyIdea?.writingPrompt || 'Write 150 words on today’s prompt with AI review',
                  mins: profile.dailyPlanMinutes.writing,
                  done: todayProgress.writingDone,
                  onGo: () => navigateToSkill('writing'),
                },
                {
                  key: 'speakingDone' as const,
                  label: customDailyIdea?.speakingPrompt || 'Speak aloud for 2 minutes with AI Speaking Partner',
                  mins: profile.dailyPlanMinutes.speaking,
                  done: todayProgress.speakingDone,
                  onGo: () => navigateToSkill('speaking'),
                },
                {
                  key: 'listeningDone' as const,
                  label: 'Complete 1 listening comprehension & dictation clip',
                  mins: profile.dailyPlanMinutes.listening,
                  done: todayProgress.listeningDone,
                  onGo: () => navigateToSkill('listening'),
                },
              ].map((task) => (
                <div key={task.key} className="py-3 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => toggleDailyTask(task.key)}
                    className="flex items-center gap-3 text-left flex-1 min-w-0"
                  >
                    {task.done ? (
                      <CheckCircle2 className="w-5 h-5 text-[#19B89A] shrink-0" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-300 dark:text-slate-600 shrink-0" />
                    )}
                    <span
                      className={`text-sm leading-snug ${
                        task.done
                          ? 'line-through text-slate-400 dark:text-slate-500'
                          : 'text-slate-800 dark:text-slate-200 font-medium'
                      }`}
                    >
                      {task.label}
                    </span>
                  </button>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs font-mono-nums text-slate-400">{task.mins}m</span>
                    <button
                      type="button"
                      onClick={task.onGo}
                      className="text-xs font-semibold text-[#3157D5] dark:text-[#7B9BFF] hover:underline"
                    >
                      Go
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Customizable Daily Plan Footer */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Daily Schedule ({profile.dailyMinutes} min total)
              </p>
              <button
                type="button"
                onClick={() => {
                  setDraftPlan(profile.dailyPlanMinutes);
                  setEditingPlan((v) => !v);
                }}
                className="text-xs font-semibold text-[#3157D5] dark:text-[#7B9BFF] hover:underline"
              >
                {editingPlan ? 'Cancel' : 'Customize Schedule'}
              </button>
            </div>

            {editingPlan && (
              <div className="mt-3 space-y-3">
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {(['vocab', 'reading', 'writing', 'speaking', 'listening'] as const).map((k) => (
                    <label key={k} className="block space-y-1">
                      <span className="text-xs capitalize text-slate-500">{k} (m)</span>
                      <input
                        type="number"
                        min={0}
                        max={60}
                        value={draftPlan[k]}
                        onChange={(e) =>
                          setDraftPlan((prev) => ({ ...prev, [k]: Math.max(0, Number(e.target.value)) }))
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-mono-nums"
                      />
                    </label>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await updateDailyPlan(draftPlan);
                    setEditingPlan(false);
                  }}
                  className="px-4 py-2 rounded-xl bg-[#3157D5] text-white text-xs font-semibold"
                >
                  Save Schedule
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Daily Vocabulary Card */}
        <div className="lg:col-span-5 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Word of the Day · {wordOfTheDay.partOfSpeech} · {wordOfTheDay.difficulty}
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('vocabulary')}
                className="text-xs font-semibold text-[#3157D5] dark:text-[#7B9BFF] hover:underline"
              >
                All Words
              </button>
            </div>

            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                  {wordOfTheDay.word}
                </h2>
                <p className="font-mono-nums text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {wordOfTheDay.ipa}
                </p>
              </div>
              <button
                type="button"
                disabled={audioBusy}
                onClick={handleSpeakWord}
                aria-label={`Pronounce ${wordOfTheDay.word}`}
                className="min-w-[44px] min-h-[44px] rounded-xl bg-[#3157D5]/10 text-[#3157D5] dark:text-[#7B9BFF] hover:bg-[#3157D5]/20 flex items-center justify-center transition-colors"
              >
                <Volume2 className={`w-5 h-5 ${audioBusy ? 'animate-pulse' : ''}`} />
              </button>
            </div>

            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {wordOfTheDay.meaning}
            </p>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              Hindi: <span className="text-slate-800 dark:text-slate-200 font-medium">{wordOfTheDay.hindiMeaning}</span>
            </p>

            <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
              <p className="text-slate-600 dark:text-slate-300">
                <span className="font-semibold text-slate-900 dark:text-white">Synonyms:</span>{' '}
                {wordOfTheDay.synonyms.join(', ')}
              </p>
              <p className="text-slate-600 dark:text-slate-300">
                <span className="font-semibold text-slate-900 dark:text-white">Antonyms:</span>{' '}
                {wordOfTheDay.antonyms.join(', ')}
              </p>
              <p className="text-slate-600 dark:text-slate-300 italic pt-1">
                “{wordOfTheDay.examples[0]}”
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => addWordToVocabulary(wordOfTheDay, 'Daily Words')}
            className={`w-full min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${
              isWordSaved
                ? 'bg-[#19B89A]/15 text-[#118C75] dark:text-[#34D399]'
                : 'bg-[#3157D5] hover:bg-[#2647B8] text-white'
            }`}
          >
            <Plus className="w-4 h-4" />
            <span>{isWordSaved ? 'Saved in My Vocabulary' : 'Add to My Vocabulary'}</span>
          </button>
        </div>
      </section>

      {/* Quote of the Day & Daily Communication Essentials */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Quote of the Day */}
        <div className="lg:col-span-7 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Quote of the Day · {quoteOfTheDay.category}
              </p>
              <button
                type="button"
                onClick={() => setQuoteIdx((i) => (i + 1) % DAILY_QUOTES.length)}
                className="text-xs font-semibold text-[#3157D5] dark:text-[#7B9BFF] hover:underline"
              >
                Next Quote
              </button>
            </div>

            <blockquote className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-snug">
              “{quoteOfTheDay.quote}”
            </blockquote>
            <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
              — {quoteOfTheDay.author}
            </p>

            <div className="space-y-2.5 pt-3 border-t border-slate-100 dark:border-slate-800 text-sm text-slate-600 dark:text-slate-300">
              <p>
                <span className="font-semibold text-slate-900 dark:text-white">Meaning:</span>{' '}
                {quoteOfTheDay.meaning}
              </p>
              <p>
                <span className="font-semibold text-slate-900 dark:text-white">How to apply today:</span>{' '}
                {quoteOfTheDay.application}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Key words:{' '}
                {quoteOfTheDay.keyVocab.map((kv) => `${kv.word} (${kv.meaning})`).join(' · ')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => toggleSaveQuote(quoteOfTheDay.id)}
              className={`min-h-[42px] px-4 py-2 rounded-xl border text-xs font-semibold flex items-center gap-2 transition-colors ${
                isQuoteSaved
                  ? 'border-[#3157D5] bg-[#3157D5]/10 text-[#3157D5] dark:text-[#7B9BFF]'
                  : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>{isQuoteSaved ? 'Saved' : 'Save Quote'}</span>
            </button>
            <button
              type="button"
              onClick={handleShareQuote}
              className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2 transition-colors"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Share Quote</span>
            </button>
          </div>
        </div>

        {/* Daily Idiom, Phrase, Sentence & Quick Coach Promo */}
        <div className="lg:col-span-5 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Daily Communication Boosters
            </h2>
            <button
              type="button"
              onClick={() => setActiveTab('practice')}
              className="text-xs font-semibold text-[#3157D5] dark:text-[#7B9BFF] hover:underline"
            >
              Practice Lab
            </button>
          </div>

          <div className="space-y-4 text-sm">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Idiom of the Day</p>
              <p className="font-semibold text-slate-900 dark:text-white mt-0.5">
                {customDailyIdea?.idiom || DAILY_ESSENTIALS.idiom.phrase}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                {customDailyIdea?.idiomMeaning || DAILY_ESSENTIALS.idiom.meaning}
              </p>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
              <p className="text-xs text-slate-500 dark:text-slate-400">Phrase of the Day</p>
              <p className="font-semibold text-slate-900 dark:text-white mt-0.5">
                “{DAILY_ESSENTIALS.phrase.phrase}”
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                {DAILY_ESSENTIALS.phrase.example}
              </p>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
              <p className="text-xs text-slate-500 dark:text-slate-400">Common Mistake Fix</p>
              <p className="text-xs text-rose-600 dark:text-rose-400 line-through mt-0.5">
                {customDailyIdea?.mistakeWrong || DAILY_ESSENTIALS.commonMistakes[0].wrong}
              </p>
              <p className="text-xs text-[#118C75] dark:text-[#34D399] font-semibold mt-0.5">
                {customDailyIdea?.mistakeRight || DAILY_ESSENTIALS.commonMistakes[0].right}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {customDailyIdea?.mistakeReason || DAILY_ESSENTIALS.commonMistakes[0].reason}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setCoachOpen(true)}
            className="w-full p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center gap-3 text-left hover:border-[#3157D5] transition-colors"
          >
            <img
              src={ASSETS.coachAvatar}
              alt="SpeakUp AI Coach"
              referrerPolicy="no-referrer"
              className="w-10 h-10 rounded-full object-cover shrink-0"
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                SpeakUp AI Coach
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                Ask grammar questions or practice dialogue anytime
              </p>
            </div>
            <Sparkles className="w-4 h-4 text-[#3157D5] shrink-0" />
          </button>
        </div>
      </section>
    </div>
  );
}
