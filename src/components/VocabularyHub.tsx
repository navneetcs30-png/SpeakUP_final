import React, { useState, useMemo } from 'react';
import {
  Volume2,
  Plus,
  Check,
  Trash2,
  Search,
  RotateCw,
  BookMarked,
  Sparkles,
} from 'lucide-react';
import { VOCABULARY_BANK, VOCAB_CATEGORIES } from '../data/curriculum';
import { useApp } from '../context/AppContext';
import { playAiSpeech, evaluateWriting } from '../lib/ai';
import type { VocabWord, WritingEvaluation, CourseTier } from '../types';

type VocabTab = 'daily' | 'explore' | 'practice' | 'mine';

export function VocabularyHub() {
  const {
    profile,
    vocabulary,
    addWordToVocabulary,
    reviewVocabWord,
    removeVocabWord,
    recordSession,
    showToast,
  } = useApp();

  const [tab, setTab] = useState<VocabTab>('daily');
  const [category, setCategory] = useState<string>('All');
  const [queryText, setQueryText] = useState('');
  const [collectionInput, setCollectionInput] = useState('My Favorites');

  // My Words collection filter & Custom Word form
  const [selectedCollection, setSelectedCollection] = useState<string>('All');
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customWord, setCustomWord] = useState('');
  const [customMeaning, setCustomMeaning] = useState('');
  const [customHindi, setCustomHindi] = useState('');
  const [customExample, setCustomExample] = useState('');
  const [customPos, setCustomPos] = useState('noun');
  const [customTier, setCustomTier] = useState<CourseTier>('Intermediate');
  const [customCollection, setCustomCollection] = useState('My Custom Words');

  // Flashcard state
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // Practice modes (Flashcards, Quiz, Spelling, Word Matching, AI Sentence Builder)
  const [practiceMode, setPracticeMode] = useState<
    'flashcards' | 'quiz' | 'spelling' | 'matching' | 'sentence'
  >('flashcards');
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [quizAnswered, setQuizAnswered] = useState<number | null>(null);
  const [quizDone, setQuizDone] = useState(false);
  const [spellingInput, setSpellingInput] = useState('');
  const [spellingResult, setSpellingResult] = useState<'idle' | 'correct' | 'wrong'>('idle');

  // Word Matching state
  const [selectedMatchWordId, setSelectedMatchWordId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [matchWrongId, setMatchWrongId] = useState<string | null>(null);
  const [matchAttempts, setMatchAttempts] = useState(0);

  // Sentence Builder (AI Check) state
  const [sentenceIdx, setSentenceIdx] = useState(0);
  const [sentenceInput, setSentenceInput] = useState('');
  const [sentenceChecking, setSentenceChecking] = useState(false);
  const [sentenceFeedback, setSentenceFeedback] = useState<WritingEvaluation | null>(null);
  const [sentenceError, setSentenceError] = useState('');

  const dayOffset = useMemo(() => (Math.floor(Date.now() / 86400000) * 5) % VOCABULARY_BANK.length, []);
  const dailyFive = useMemo(() => {
    const list: VocabWord[] = [];
    for (let i = 0; i < 5; i++) {
      list.push(VOCABULARY_BANK[(dayOffset + i) % VOCABULARY_BANK.length]);
    }
    return list;
  }, [dayOffset]);

  const filteredBank = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return VOCABULARY_BANK.filter((w) => {
      const catMatch = category === 'All' || w.category === category;
      const textMatch =
        !q ||
        w.word.toLowerCase().includes(q) ||
        w.meaning.toLowerCase().includes(q) ||
        w.hindiMeaning.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [category, queryText]);

  const quizQuestions = useMemo(() => {
    return VOCABULARY_BANK.slice(0, 6).map((target, idx) => {
      const distractors = VOCABULARY_BANK.filter((w) => w.id !== target.id)
        .slice(idx, idx + 3)
        .map((w) => w.meaning);
      const options = [target.meaning, ...distractors];
      // deterministic rotation
      const rotate = idx % options.length;
      const rotated = [...options.slice(rotate), ...options.slice(0, rotate)];
      const answerIndex = rotated.indexOf(target.meaning);
      return { word: target, options: rotated, answerIndex };
    });
  }, []);

  const flashcardDeck = vocabulary.length > 0 ? vocabulary : dailyFive.map((w) => ({
    id: w.id,
    userId: 'preview',
    word: w.word,
    ipa: w.ipa,
    meaning: w.meaning,
    hindiMeaning: w.hindiMeaning,
    partOfSpeech: w.partOfSpeech,
    category: w.category,
    difficulty: w.difficulty,
    example: w.examples[0],
    collectionName: 'Daily Words',
    status: 'learning' as const,
    repetitionCount: 0,
    intervalDays: 1,
    nextReviewAt: new Date().toISOString(),
  }));

  const currentCard = flashcardDeck[cardIdx % flashcardDeck.length];
  const currentQuiz = quizQuestions[quizIndex % quizQuestions.length];
  const spellingTarget = dailyFive[quizIndex % dailyFive.length];
  const sentenceTarget = dailyFive[sentenceIdx % dailyFive.length];

  const matchingPairs = useMemo(() => dailyFive, [dailyFive]);
  const shuffledMeanings = useMemo(() => {
    const order = [2, 4, 0, 3, 1];
    return order
      .filter((i) => i < matchingPairs.length)
      .map((i) => matchingPairs[i]);
  }, [matchingPairs]);

  const userCollections = useMemo(() => {
    const names = Array.from(new Set(vocabulary.map((v) => v.collectionName).filter(Boolean)));
    return ['All', ...names];
  }, [vocabulary]);

  const filteredMyWords = useMemo(() => {
    if (selectedCollection === 'All') return vocabulary;
    return vocabulary.filter((v) => v.collectionName === selectedCollection);
  }, [vocabulary, selectedCollection]);

  const handleSaveWord = (word: VocabWord) => {
    void addWordToVocabulary(word, collectionInput.trim() || 'My Favorites');
  };

  const handleAddCustomWord = async (e: React.FormEvent) => {
    e.preventDefault();
    const w = customWord.trim();
    const m = customMeaning.trim();
    if (!w || !m) {
      showToast('Enter both a word and its English meaning.');
      return;
    }
    await addWordToVocabulary(
      {
        id: `custom-${w.toLowerCase().replace(/[^a-z0-9]/g, '-')}`,
        word: w,
        ipa: '/custom/',
        meaning: m,
        hindiMeaning: customHindi.trim() || '—',
        partOfSpeech: customPos,
        synonyms: [],
        antonyms: [],
        examples: [customExample.trim() || `I practiced using "${w}" in conversation today.`],
        commonUsage: 'Added by learner',
        category: 'Personal Vocabulary',
        difficulty: customTier,
      },
      customCollection.trim() || 'My Custom Words',
    );
    setCustomWord('');
    setCustomMeaning('');
    setCustomHindi('');
    setCustomExample('');
    setShowCustomForm(false);
  };

  const handlePickMeaning = async (meaningWordId: string) => {
    if (!selectedMatchWordId || matchedIds.includes(meaningWordId)) return;
    const nextAttempts = matchAttempts + 1;
    setMatchAttempts(nextAttempts);
    if (selectedMatchWordId === meaningWordId) {
      const nextMatched = [...matchedIds, meaningWordId];
      setMatchedIds(nextMatched);
      setSelectedMatchWordId(null);
      setMatchWrongId(null);
      if (nextMatched.length === matchingPairs.length) {
        const accuracy = Math.min(100, Math.round((matchingPairs.length / nextAttempts) * 100));
        showToast(`All 5 matched! Accuracy: ${accuracy}%`);
        await recordSession({
          module: 'vocabulary',
          title: 'Word Matching Drill',
          level: 'Mixed',
          score: accuracy,
          durationMinutes: 3,
          aiFeedbackSummary: `Matched all ${matchingPairs.length} vocabulary pairs in ${nextAttempts} attempts.`,
        });
      }
    } else {
      setMatchWrongId(meaningWordId);
      window.setTimeout(() => setMatchWrongId(null), 700);
    }
  };

  const handleCheckSentence = async () => {
    const trimmed = sentenceInput.trim();
    if (trimmed.length < 10) {
      setSentenceError('Write a complete sentence using the target word.');
      return;
    }
    if (!trimmed.toLowerCase().includes(sentenceTarget.word.toLowerCase().slice(0, 4))) {
      setSentenceError(`Make sure your sentence uses the word "${sentenceTarget.word}".`);
      return;
    }
    setSentenceError('');
    setSentenceChecking(true);
    try {
      const res = await evaluateWriting({
        text: trimmed,
        taskTitle: `Vocabulary Sentence Builder using the word "${sentenceTarget.word}" (${sentenceTarget.meaning})`,
        level: profile?.level || sentenceTarget.difficulty,
        hindiSupport: Boolean(profile?.hindiSupport),
      });
      setSentenceFeedback(res);
      await recordSession({
        module: 'vocabulary',
        title: `Sentence Builder: ${sentenceTarget.word}`,
        level: sentenceTarget.difficulty,
        score: res.overallScore || 82,
        durationMinutes: 2,
        aiFeedbackSummary: res.summaryFeedback || `Practiced "${sentenceTarget.word}" in context.`,
      });
    } catch (err) {
      setSentenceError(err instanceof Error ? err.message : 'Could not check sentence.');
    } finally {
      setSentenceChecking(false);
    }
  };

  const handleAnswerQuiz = async (optIdx: number) => {
    if (quizAnswered !== null) return;
    setQuizAnswered(optIdx);
    const isRight = optIdx === currentQuiz.answerIndex;
    const nextScore = quizScore + (isRight ? 1 : 0);
    setQuizScore(nextScore);

    if (quizIndex + 1 >= quizQuestions.length) {
      const pct = Math.round((nextScore / quizQuestions.length) * 100);
      setQuizDone(true);
      await recordSession({
        module: 'vocabulary',
        title: 'Daily Vocabulary Quiz',
        level: 'Mixed',
        score: pct,
        durationMinutes: 4,
        aiFeedbackSummary: `Scored ${nextScore}/${quizQuestions.length} (${pct}%) on vocabulary meaning & usage.`,
      });
    }
  };

  const renderWordCard = (item: VocabWord) => {
    const saved = vocabulary.some((v) => v.word.toLowerCase() === item.word.toLowerCase());
    return (
      <div
        key={item.id}
        className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between gap-4"
      >
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {item.partOfSpeech} · {item.difficulty} · {item.category}
              </p>
              <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                {item.word}
              </h3>
              <p className="font-mono-nums text-xs text-slate-500">{item.ipa}</p>
            </div>
            <button
              type="button"
              onClick={() => playAiSpeech({ text: `${item.word}. ${item.examples[0]}`, voice: 'Kore' })}
              aria-label={`Pronounce ${item.word}`}
              className="min-w-[42px] min-h-[42px] rounded-xl bg-[#3157D5]/10 text-[#3157D5] dark:text-[#7B9BFF] flex items-center justify-center hover:bg-[#3157D5]/20 shrink-0"
            >
              <Volume2 className="w-4 h-4" />
            </button>
          </div>

          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{item.meaning}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Hindi: <span className="font-medium text-slate-800 dark:text-slate-200">{item.hindiMeaning}</span>
          </p>

          <div className="text-xs text-slate-600 dark:text-slate-400 space-y-1 pt-2 border-t border-slate-100 dark:border-slate-800">
            <p>
              <span className="font-semibold text-slate-800 dark:text-slate-200">Synonyms:</span>{' '}
              {item.synonyms.join(', ')}
            </p>
            <p>
              <span className="font-semibold text-slate-800 dark:text-slate-200">Antonyms:</span>{' '}
              {item.antonyms.join(', ')}
            </p>
            <p className="italic pt-1">“{item.examples[0]}”</p>
            <p className="text-slate-500">{item.commonUsage}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => handleSaveWord(item)}
          className={`w-full min-h-[42px] px-4 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
            saved
              ? 'bg-[#19B89A]/15 text-[#0F766E] dark:text-[#34D399]'
              : 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-[#3157D5] dark:hover:bg-[#3157D5] dark:hover:text-white'
          }`}
        >
          {saved ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>{saved ? 'Saved in My Vocabulary' : 'Add to My Vocabulary'}</span>
        </button>
      </div>
    );
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
            Vocabulary Builder
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Daily 5 words, 10 real-world categories, quizzes, and spaced-repetition flashcards.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl overflow-x-auto">
          {(
            [
              { id: 'daily', label: 'Daily 5' },
              { id: 'explore', label: 'Categories' },
              { id: 'practice', label: 'Practice' },
              { id: 'mine', label: `My Words (${vocabulary.length})` },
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

      {/* Tab 1: Daily 5 Words */}
      {tab === 'daily' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Today’s 5 Essential Words · Tap audio icon for IPA pronunciation
            </p>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-500">Save to collection:</span>
              <input
                type="text"
                value={collectionInput}
                onChange={(e) => setCollectionInput(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs w-36"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {dailyFive.map(renderWordCard)}
          </div>
        </div>
      )}

      {/* Tab 2: Explore All 10 Categories */}
      {tab === 'explore' && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={queryText}
                onChange={(e) => setQueryText(e.target.value)}
                placeholder="Search English word, meaning, or Hindi..."
                className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-[#3157D5]"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {VOCAB_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-xl border text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  category === cat
                    ? 'bg-[#3157D5] border-[#3157D5] text-white'
                    : 'bg-white dark:bg-[#111827] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredBank.map(renderWordCard)}
          </div>
        </div>
      )}

      {/* Tab 3: Interactive Practice (Flashcards + Quiz + Spelling + Matching + Sentence Builder) */}
      {tab === 'practice' && (
        <div className="space-y-6">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {(
              [
                { id: 'flashcards', label: 'Spaced-Repetition Flashcards' },
                { id: 'quiz', label: 'Daily Meaning Quiz' },
                { id: 'matching', label: 'Word Matching' },
                { id: 'spelling', label: 'Audio Spelling Test' },
                { id: 'sentence', label: 'Sentence Builder (AI)' },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setPracticeMode(m.id)}
                className={`min-h-[40px] px-4 py-2 rounded-xl border text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  practiceMode === m.id
                    ? 'border-[#3157D5] bg-[#3157D5] text-white'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] text-slate-700 dark:text-slate-300'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {practiceMode === 'flashcards' && currentCard && (
            <div className="max-w-xl mx-auto space-y-4">
              <p className="text-xs text-center text-slate-500 font-mono-nums">
                Card {(cardIdx % flashcardDeck.length) + 1} of {flashcardDeck.length} · Tap card to flip
              </p>
              <button
                type="button"
                onClick={() => setFlipped((f) => !f)}
                className="w-full min-h-[260px] bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-8 flex flex-col items-center justify-center text-center space-y-3 hover:border-[#3157D5] transition-colors"
              >
                {!flipped ? (
                  <>
                    <p className="text-xs text-slate-500">
                      {currentCard.partOfSpeech} · {currentCard.difficulty}
                    </p>
                    <h2 className="font-display text-3xl font-extrabold text-slate-900 dark:text-white">
                      {currentCard.word}
                    </h2>
                    <p className="font-mono-nums text-sm text-slate-500">{currentCard.ipa}</p>
                    <p className="text-xs text-[#3157D5] dark:text-[#7B9BFF] pt-4 inline-flex items-center gap-1">
                      <RotateCw className="w-3.5 h-3.5" />
                      <span>Tap to reveal meaning & Hindi</span>
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-base font-medium text-slate-900 dark:text-white max-w-md">
                      {currentCard.meaning}
                    </p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      Hindi: {currentCard.hindiMeaning}
                    </p>
                    <p className="text-xs italic text-slate-500 pt-2">“{currentCard.example}”</p>
                  </>
                )}
              </button>

              <div className="grid grid-cols-3 gap-3">
                {(
                  [
                    { q: 'again', label: 'Practice Again (1d)', style: 'border-rose-300 text-rose-600 dark:border-rose-800 dark:text-rose-400' },
                    { q: 'good', label: 'Good (3d)', style: 'border-[#3157D5] text-[#3157D5] dark:text-[#7B9BFF]' },
                    { q: 'easy', label: 'Mastered (7d+)', style: 'border-[#19B89A] text-[#0F766E] dark:text-[#34D399]' },
                  ] as const
                ).map((btn) => (
                  <button
                    key={btn.q}
                    type="button"
                    onClick={async () => {
                      if (vocabulary.some((v) => v.id === currentCard.id)) {
                        await reviewVocabWord(currentCard.id, btn.q);
                      } else {
                        showToast('Add words to My Vocabulary to save spaced-repetition schedules.');
                      }
                      setFlipped(false);
                      setCardIdx((i) => i + 1);
                    }}
                    className={`min-h-[44px] px-3 py-2 rounded-xl border bg-white dark:bg-[#111827] text-xs font-semibold transition-colors ${btn.style}`}
                  >
                    {btn.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {practiceMode === 'quiz' && (
            <div className="max-w-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
              {quizDone ? (
                <div className="space-y-4">
                  <h3 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                    Quiz Complete: <span className="font-mono-nums text-[#19B89A]">{quizScore}/{quizQuestions.length}</span>
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Your vocabulary mastery score has been updated in your analytics profile.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setQuizIndex(0);
                      setQuizScore(0);
                      setQuizAnswered(null);
                      setQuizDone(false);
                    }}
                    className="min-h-[44px] px-5 py-2 rounded-xl bg-[#3157D5] text-white text-sm font-semibold"
                  >
                    Take Quiz Again
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between text-xs text-slate-500 font-mono-nums">
                    <span>Question {quizIndex + 1} of {quizQuestions.length}</span>
                    <span>Score: {quizScore}</span>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Choose the accurate meaning for:</p>
                    <h3 className="font-display text-2xl font-bold text-slate-900 dark:text-white mt-1">
                      {currentQuiz.word.word}{' '}
                      <span className="font-mono-nums text-sm font-normal text-slate-400">
                        {currentQuiz.word.ipa}
                      </span>
                    </h3>
                  </div>

                  <div className="space-y-2.5">
                    {currentQuiz.options.map((opt, idx) => {
                      let style = 'border-slate-200 dark:border-slate-800 hover:border-slate-300';
                      if (quizAnswered !== null) {
                        if (idx === currentQuiz.answerIndex) {
                          style = 'border-[#19B89A] bg-[#19B89A]/10 text-[#0F766E] dark:text-[#34D399]';
                        } else if (idx === quizAnswered) {
                          style = 'border-rose-500 bg-rose-500/10 text-rose-600';
                        }
                      }
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleAnswerQuiz(idx)}
                          className={`w-full min-h-[48px] text-left px-4 py-3 rounded-xl border text-sm transition-colors ${style}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {quizAnswered !== null && !quizDone && (
                    <button
                      type="button"
                      onClick={() => {
                        setQuizIndex((i) => i + 1);
                        setQuizAnswered(null);
                      }}
                      className="min-h-[44px] px-5 py-2 rounded-xl bg-[#3157D5] text-white text-sm font-semibold"
                    >
                      Next Word
                    </button>
                  )}
                </>
              )}
            </div>
          )}

          {practiceMode === 'spelling' && (
            <div className="max-w-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Listen & Spell
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Hint: {spellingTarget.meaning}
                </p>
              </div>

              <button
                type="button"
                onClick={() => playAiSpeech({ text: spellingTarget.word, voice: 'Kore' })}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#3157D5] text-white text-sm font-semibold inline-flex items-center gap-2"
              >
                <Volume2 className="w-4 h-4" />
                <span>Hear Word Aloud</span>
              </button>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={spellingInput}
                  onChange={(e) => {
                    setSpellingInput(e.target.value);
                    setSpellingResult('idle');
                  }}
                  placeholder="Type exact spelling..."
                  className="flex-1 min-h-[44px] px-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm"
                />
                <button
                  type="button"
                  onClick={() => {
                    const ok =
                      spellingInput.trim().toLowerCase() === spellingTarget.word.toLowerCase();
                    setSpellingResult(ok ? 'correct' : 'wrong');
                  }}
                  className="min-h-[44px] px-5 py-2 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-sm font-semibold"
                >
                  Check
                </button>
              </div>

              {spellingResult === 'correct' && (
                <p className="text-sm font-semibold text-[#118C75] dark:text-[#34D399]">
                  Correct! "{spellingTarget.word}" spelled accurately.
                </p>
              )}
              {spellingResult === 'wrong' && (
                <p className="text-sm text-rose-600 dark:text-rose-400">
                  Close! The correct spelling is <span className="font-bold">{spellingTarget.word}</span>.
                </p>
              )}

              <button
                type="button"
                onClick={() => {
                  setQuizIndex((i) => i + 1);
                  setSpellingInput('');
                  setSpellingResult('idle');
                }}
                className="text-xs font-semibold text-[#3157D5] dark:text-[#7B9BFF] hover:underline"
              >
                Try Another Word
              </button>
            </div>
          )}
          {practiceMode === 'matching' && (
            <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    Word-to-Meaning Matching
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Tap an English word on the left, then tap its matching definition on the right.
                  </p>
                </div>
                <div className="flex items-center gap-3 text-xs font-mono-nums">
                  <span className="text-[#19B89A] font-bold">
                    {matchedIds.length}/{matchingPairs.length} matched
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setMatchedIds([]);
                      setSelectedMatchWordId(null);
                      setMatchAttempts(0);
                      setMatchWrongId(null);
                    }}
                    className="text-[#3157D5] dark:text-[#7B9BFF] font-semibold hover:underline"
                  >
                    Reset Board
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2.5">
                  <p className="text-xs font-semibold text-slate-500">Words</p>
                  {matchingPairs.map((w) => {
                    const isMatched = matchedIds.includes(w.id);
                    const isSelected = selectedMatchWordId === w.id;
                    return (
                      <button
                        key={w.id}
                        type="button"
                        disabled={isMatched}
                        onClick={() => setSelectedMatchWordId(w.id)}
                        className={`w-full min-h-[52px] text-left px-4 py-3 rounded-xl border text-sm font-semibold transition-colors flex items-center justify-between ${
                          isMatched
                            ? 'border-[#19B89A] bg-[#19B89A]/10 text-[#0F766E] dark:text-[#34D399]'
                            : isSelected
                              ? 'border-[#3157D5] bg-[#3157D5] text-white'
                              : 'border-slate-200 dark:border-slate-800 hover:border-[#3157D5]'
                        }`}
                      >
                        <span>{w.word}</span>
                        <span className="font-mono-nums text-xs opacity-75">{w.ipa}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-2.5">
                  <p className="text-xs font-semibold text-slate-500">Meanings</p>
                  {shuffledMeanings.map((w) => {
                    const isMatched = matchedIds.includes(w.id);
                    const isWrong = matchWrongId === w.id;
                    return (
                      <button
                        key={w.id}
                        type="button"
                        disabled={isMatched}
                        onClick={() => void handlePickMeaning(w.id)}
                        className={`w-full min-h-[52px] text-left px-4 py-3 rounded-xl border text-xs leading-relaxed transition-colors ${
                          isMatched
                            ? 'border-[#19B89A] bg-[#19B89A]/10 text-[#0F766E] dark:text-[#34D399]'
                            : isWrong
                              ? 'border-rose-500 bg-rose-500/10 text-rose-600 dark:text-rose-400'
                              : 'border-slate-200 dark:border-slate-800 hover:border-[#3157D5] text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {w.meaning}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {practiceMode === 'sentence' && (
            <div className="max-w-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs text-slate-500">
                    Active Recall · {sentenceTarget.partOfSpeech} · {sentenceTarget.difficulty}
                  </p>
                  <h3 className="font-display text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
                    Use “{sentenceTarget.word}” in a sentence
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                    {sentenceTarget.meaning}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSentenceIdx((i) => i + 1);
                    setSentenceInput('');
                    setSentenceFeedback(null);
                    setSentenceError('');
                  }}
                  className="text-xs font-semibold text-[#3157D5] dark:text-[#7B9BFF] hover:underline shrink-0"
                >
                  Next Word
                </button>
              </div>

              <textarea
                rows={3}
                value={sentenceInput}
                onChange={(e) => setSentenceInput(e.target.value)}
                placeholder={`Write an original sentence using "${sentenceTarget.word}"...`}
                className="w-full p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-[#3157D5]"
              />

              {sentenceError && <p className="text-xs text-rose-600 dark:text-rose-400">{sentenceError}</p>}

              <button
                type="button"
                disabled={sentenceChecking}
                onClick={() => void handleCheckSentence()}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#3157D5] hover:bg-[#2647B8] text-white text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-60"
              >
                <Sparkles className="w-4 h-4" />
                <span>{sentenceChecking ? 'Checking Usage...' : 'Check Sentence with AI'}</span>
              </button>

              {sentenceFeedback && (
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 dark:text-white">Usage & Grammar Score</span>
                    <span className="font-mono-nums font-bold text-[#19B89A]">
                      {sentenceFeedback.overallScore}/100
                    </span>
                  </div>
                  <p className="text-slate-700 dark:text-slate-300">{sentenceFeedback.summaryFeedback}</p>
                  {sentenceFeedback.rewrittenVersion && (
                    <p className="text-xs text-slate-600 dark:text-slate-400 pt-1">
                      <span className="font-semibold text-slate-900 dark:text-white">Polished Version: </span>
                      {sentenceFeedback.rewrittenVersion}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Tab 4: My Vocabulary (Saved + Collection Filter + Add Custom Word) */}
      {tab === 'mine' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {userCollections.map((col) => (
                <button
                  key={col}
                  type="button"
                  onClick={() => setSelectedCollection(col)}
                  className={`min-h-[36px] px-3.5 py-1.5 rounded-xl border text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    selectedCollection === col
                      ? 'bg-[#3157D5] border-[#3157D5] text-white'
                      : 'bg-white dark:bg-[#111827] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {col}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowCustomForm((v) => !v)}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>{showCustomForm ? 'Close Form' : 'Add Custom Word'}</span>
            </button>
          </div>

          {showCustomForm && (
            <form
              onSubmit={(e) => void handleAddCustomWord(e)}
              className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4"
            >
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Add a Custom Word to Your Vocabulary Bank
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={customWord}
                  onChange={(e) => setCustomWord(e.target.value)}
                  placeholder="English word (e.g. Eloquence)"
                  className="min-h-[42px] px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm"
                />
                <input
                  type="text"
                  required
                  value={customMeaning}
                  onChange={(e) => setCustomMeaning(e.target.value)}
                  placeholder="Clear English meaning"
                  className="min-h-[42px] px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm"
                />
                <input
                  type="text"
                  value={customHindi}
                  onChange={(e) => setCustomHindi(e.target.value)}
                  placeholder="Hindi meaning (optional)"
                  className="min-h-[42px] px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm"
                />
                <input
                  type="text"
                  value={customCollection}
                  onChange={(e) => setCustomCollection(e.target.value)}
                  placeholder="Collection (e.g. Interview Prep)"
                  className="min-h-[42px] px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm"
                />
                <select
                  value={customPos}
                  onChange={(e) => setCustomPos(e.target.value)}
                  className="min-h-[42px] px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm"
                >
                  <option value="noun">Noun</option>
                  <option value="verb">Verb</option>
                  <option value="adjective">Adjective</option>
                  <option value="adverb">Adverb</option>
                  <option value="phrase">Phrase / Idiom</option>
                </select>
                <select
                  value={customTier}
                  onChange={(e) => setCustomTier(e.target.value as CourseTier)}
                  className="min-h-[42px] px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>
              <input
                type="text"
                value={customExample}
                onChange={(e) => setCustomExample(e.target.value)}
                placeholder="Example sentence (optional)"
                className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm"
              />
              <button
                type="submit"
                className="min-h-[42px] px-5 py-2 rounded-xl bg-[#3157D5] hover:bg-[#2647B8] text-white text-xs font-semibold"
              >
                Save to My Vocabulary
              </button>
            </form>
          )}

          {filteredMyWords.length === 0 ? (
            <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center space-y-3">
              <BookMarked className="w-8 h-8 text-[#3157D5] mx-auto" />
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                {vocabulary.length === 0
                  ? 'Your personal word bank is empty'
                  : 'No words in this collection yet'}
              </h3>
              <p className="text-sm text-slate-500 max-w-md mx-auto">
                Save words from Daily 5, Reading passages, or add your own custom words above to build your spaced-repetition deck.
              </p>
              <button
                type="button"
                onClick={() => setTab('daily')}
                className="min-h-[42px] px-5 py-2 rounded-xl bg-[#3157D5] text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Browse Today’s 5 Words</span>
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl">
              {filteredMyWords.map((item) => (
                <div
                  key={item.id}
                  className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-[#3157D5] dark:text-[#7B9BFF] capitalize">
                        {item.status}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{item.collectionName}</span>
                      <span aria-hidden="true">·</span>
                      <span>Interval {item.intervalDays}d</span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                      {item.word}{' '}
                      <span className="font-mono-nums text-xs font-normal text-slate-400">
                        {item.ipa}
                      </span>
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300">{item.meaning}</p>
                    <p className="text-xs text-slate-500">Hindi: {item.hindiMeaning}</p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => playAiSpeech({ text: item.word, voice: 'Kore' })}
                      aria-label={`Pronounce ${item.word}`}
                      className="min-w-[40px] min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center text-[#3157D5]"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => reviewVocabWord(item.id, 'easy')}
                      className="min-h-[40px] px-3 py-1.5 rounded-xl border border-[#19B89A] text-[#0F766E] dark:text-[#34D399] text-xs font-semibold"
                    >
                      Mark Mastered
                    </button>
                    <button
                      type="button"
                      onClick={() => removeVocabWord(item.id)}
                      aria-label={`Delete ${item.word}`}
                      className="min-w-[40px] min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-400 hover:text-rose-500"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
