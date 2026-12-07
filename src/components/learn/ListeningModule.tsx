import React, { useState, useEffect } from 'react';
import { Play, Square, RotateCcw, Eye, CheckCircle2, Volume2 } from 'lucide-react';
import { LISTENING_EXERCISES } from '../../data/curriculum';
import { useApp } from '../../context/AppContext';
import { playAiSpeech, stopSpeakingAudio } from '../../lib/ai';
import type { CourseTier } from '../../types';

export function ListeningModule() {
  const { profile, recordSession } = useApp();
  const [tierFilter, setTierFilter] = useState<'All' | CourseTier>('All');
  const [selectedId, setSelectedId] = useState(LISTENING_EXERCISES[0].id);
  const exercise = LISTENING_EXERCISES.find((e) => e.id === selectedId) || LISTENING_EXERCISES[0];

  const [speed, setSpeed] = useState<number>(1);
  const [playing, setPlaying] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);
  const [fillAnswer, setFillAnswer] = useState('');
  const [dictationAnswer, setDictationAnswer] = useState('');
  const [mcqAnswers, setMcqAnswers] = useState<Record<number, number>>({});
  const [tfAnswers, setTfAnswers] = useState<Record<number, boolean>>({});
  const [submitted, setSubmitted] = useState(false);
  const [accuracy, setAccuracy] = useState<number | null>(null);

  const filtered =
    tierFilter === 'All'
      ? LISTENING_EXERCISES
      : LISTENING_EXERCISES.filter((e) => e.tier === tierFilter);

  useEffect(() => {
    return () => stopSpeakingAudio();
  }, []);

  const selectExercise = (id: string) => {
    stopSpeakingAudio();
    setPlaying(false);
    setSelectedId(id);
    setShowTranscript(false);
    setFillAnswer('');
    setDictationAnswer('');
    setMcqAnswers({});
    setTfAnswers({});
    setSubmitted(false);
    setAccuracy(null);
  };

  const handlePlay = async (textToPlay: string) => {
    if (playing) {
      stopSpeakingAudio();
      setPlaying(false);
      return;
    }
    setPlaying(true);
    try {
      await playAiSpeech({
        text: textToPlay,
        voice: exercise.voiceName,
        style: exercise.accentStyle,
        rate: speed,
        onEnd: () => setPlaying(false),
      });
    } catch {
      setPlaying(false);
    }
  };

  const handleSubmit = async () => {
    let earned = 0;
    const total = exercise.mcqs.length + exercise.trueFalse.length + 2;

    exercise.mcqs.forEach((q, idx) => {
      if (mcqAnswers[idx] === q.answerIndex) earned += 1;
    });
    exercise.trueFalse.forEach((tf, idx) => {
      if (tfAnswers[idx] === tf.answer) earned += 1;
    });
    if (fillAnswer.trim().toLowerCase() === exercise.fillBlankAnswer.toLowerCase()) {
      earned += 1;
    }
    // Dictation word-overlap check
    const targetWords = exercise.dictationLine
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .split(/\s+/)
      .filter(Boolean);
    const userWords = dictationAnswer
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .split(/\s+/)
      .filter(Boolean);
    const matched = targetWords.filter((w) => userWords.includes(w)).length;
    if (targetWords.length > 0 && matched / targetWords.length >= 0.7) {
      earned += 1;
    }

    const scorePct = Math.round((earned / total) * 100);
    setAccuracy(scorePct);
    setSubmitted(true);
    setShowTranscript(true);

    await recordSession({
      module: 'listening',
      title: exercise.title,
      level: exercise.tier,
      score: scorePct,
      durationMinutes: 5,
      aiFeedbackSummary: `Listening exercise completed with ${scorePct}% accuracy at ${speed}x playback speed.`,
      lessonId: exercise.id,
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
          Natural AI voice audio · Speed control · Dictation & transcript
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Track List */}
        <div className="lg:col-span-4 space-y-3">
          {filtered.map((item) => {
            const active = item.id === exercise.id;
            const done = profile?.completedLessons.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectExercise(item.id)}
                className={`w-full text-left p-4 rounded-2xl border transition-colors ${
                  active
                    ? 'border-[#3157D5] bg-[#3157D5]/5 dark:bg-[#3157D5]/15'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>{item.tier} · {item.format}</span>
                  {done && <CheckCircle2 className="w-4 h-4 text-[#19B89A]" />}
                </div>
                <p className="font-display font-bold text-sm text-slate-900 dark:text-white mt-1">
                  {item.title}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {item.accentStyle}
                </p>
              </button>
            );
          })}
        </div>

        {/* Player & Exercises */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {exercise.tier} · {exercise.format}
              </p>
              <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white mt-1">
                {exercise.title}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Voice style: {exercise.accentStyle}
              </p>
            </div>

            {/* Playback Controls */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => handlePlay(exercise.script)}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#3157D5] hover:bg-[#2647B8] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors"
                >
                  {playing ? <Square className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  <span>{playing ? 'Stop Audio' : 'Play Audio Clip'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    stopSpeakingAudio();
                    setPlaying(false);
                    void handlePlay(exercise.script);
                  }}
                  aria-label="Replay audio"
                  className="min-w-[44px] min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center hover:bg-white dark:hover:bg-slate-800"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-1 p-1 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
                {[0.75, 1, 1.25].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setSpeed(r)}
                    className={`px-2.5 py-1 rounded text-xs font-mono-nums font-semibold ${
                      speed === r
                        ? 'bg-[#3157D5] text-white'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {r}x
                  </button>
                ))}
              </div>
            </div>

            {/* Transcript Toggle */}
            <div>
              <button
                type="button"
                onClick={() => setShowTranscript((v) => !v)}
                className="text-xs font-semibold text-[#3157D5] dark:text-[#7B9BFF] inline-flex items-center gap-1.5 hover:underline"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>{showTranscript ? 'Hide Transcript' : 'Show Audio Transcript'}</span>
              </button>
              {showTranscript && (
                <p className="mt-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {exercise.script}
                </p>
              )}
            </div>
          </div>

          {/* Interactive Listening Tasks */}
          <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Listening Comprehension & Dictation
              </h3>
              {accuracy !== null && (
                <span className="font-mono-nums text-sm font-bold text-[#19B89A]">
                  Accuracy: {accuracy}%
                </span>
              )}
            </div>

            {/* Fill in the Blank */}
            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                1. Fill in the Blank
              </p>
              <p className="text-sm text-slate-900 dark:text-white">{exercise.fillBlankSentence}</p>
              <input
                type="text"
                disabled={submitted}
                value={fillAnswer}
                onChange={(e) => setFillAnswer(e.target.value)}
                placeholder="Type the missing word..."
                className="w-full sm:max-w-xs min-h-[42px] px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-[#3157D5]"
              />
              {submitted && (
                <p className="text-xs text-[#118C75] dark:text-[#34D399]">
                  Correct answer: <span className="font-semibold">{exercise.fillBlankAnswer}</span>
                </p>
              )}
            </div>

            {/* Dictation Practice */}
            <div className="space-y-2 pt-4 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  2. Dictation Practice (Listen and type exact sentence)
                </p>
                <button
                  type="button"
                  onClick={() => handlePlay(exercise.dictationLine)}
                  className="text-xs font-semibold text-[#3157D5] dark:text-[#7B9BFF] inline-flex items-center gap-1 hover:underline"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Play Dictation Line</span>
                </button>
              </div>
              <input
                type="text"
                disabled={submitted}
                value={dictationAnswer}
                onChange={(e) => setDictationAnswer(e.target.value)}
                placeholder="Type what you hear..."
                className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-[#3157D5]"
              />
              {submitted && (
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Exact sentence: <span className="font-semibold text-slate-900 dark:text-white">{exercise.dictationLine}</span>
                </p>
              )}
            </div>

            {/* MCQs */}
            <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                3. Multiple Choice Questions
              </p>
              {exercise.mcqs.map((q, qIdx) => (
                <div key={qIdx} className="space-y-2">
                  <p className="text-sm font-medium text-slate-900 dark:text-white">{q.question}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt, optIdx) => {
                      const picked = mcqAnswers[qIdx] === optIdx;
                      const isCorrect = optIdx === q.answerIndex;
                      let style = 'border-slate-200 dark:border-slate-800';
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
                          onClick={() => !submitted && setMcqAnswers((prev) => ({ ...prev, [qIdx]: optIdx }))}
                          className={`min-h-[42px] text-left px-3.5 py-2 rounded-xl border text-xs font-medium ${style}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* True / False */}
            <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                4. True or False
              </p>
              {exercise.trueFalse.map((tf, idx) => (
                <div key={idx} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <p className="text-sm text-slate-800 dark:text-slate-200">{tf.statement}</p>
                  <div className="flex items-center gap-2 shrink-0">
                    {[true, false].map((val) => {
                      const picked = tfAnswers[idx] === val;
                      const isCorrect = tf.answer === val;
                      let style = 'border-slate-200 dark:border-slate-700';
                      if (submitted) {
                        if (isCorrect) style = 'border-[#19B89A] bg-[#19B89A]/10 text-[#0F766E] dark:text-[#34D399]';
                        else if (picked) style = 'border-rose-500 bg-rose-500/10 text-rose-600';
                      } else if (picked) {
                        style = 'border-[#3157D5] bg-[#3157D5] text-white';
                      }
                      return (
                        <button
                          key={String(val)}
                          type="button"
                          onClick={() => !submitted && setTfAnswers((prev) => ({ ...prev, [idx]: val }))}
                          className={`min-h-[38px] px-4 py-1.5 rounded-lg border text-xs font-semibold ${style}`}
                        >
                          {val ? 'True' : 'False'}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {!submitted && (
              <button
                type="button"
                onClick={handleSubmit}
                className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#3157D5] hover:bg-[#2647B8] text-white text-sm font-semibold"
              >
                Submit Listening Exercise
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
