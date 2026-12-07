import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Volume2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ASSETS } from '../data/curriculum';
import { askAiCoach, playAiSpeech, stopSpeakingAudio } from '../lib/ai';

interface CoachMessage {
  role: 'user' | 'model';
  text: string;
}

const QUICK_PROMPTS = [
  'Correct my sentence: "I am working here since two years."',
  'Give me 5 powerful words for a job interview.',
  'Give me a 2-minute speaking topic with a simple outline.',
  'Explain Present Perfect vs Simple Past simply.',
  'Help me introduce myself confidently in 30 seconds.',
];

export function AiCoachModal() {
  const { coachOpen, setCoachOpen, profile, updateSettings } = useApp();
  const [messages, setMessages] = useState<CoachMessage[]>([
    {
      role: 'model',
      text: 'Hello! I’m your SpeakUp AI Coach. Ask me to correct a sentence, explain grammar simply, suggest vocabulary, or practice interview answers together.',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  useEffect(() => {
    if (!coachOpen) stopSpeakingAudio();
  }, [coachOpen]);

  if (!coachOpen || !profile) return null;

  const sendMessage = async (textOverride?: string) => {
    const clean = (textOverride ?? input).trim();
    if (!clean || loading) return;
    setError('');
    const nextMessages: CoachMessage[] = [...messages, { role: 'user', text: clean }];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);
    try {
      const progressSummary = `Overall ${profile.overallScore}/100 (Reading ${profile.skillScores.reading}, Writing ${profile.skillScores.writing}, Speaking ${profile.skillScores.speaking}, Listening ${profile.skillScores.listening}, Grammar ${profile.skillScores.grammar}). Biggest challenge: ${profile.biggestChallenge}.`;
      const res = await askAiCoach({
        messages: nextMessages,
        userLevel: profile.level,
        primaryGoal: profile.primaryGoal,
        hindiSupport: profile.hindiSupport,
        progressSummary,
      });
      setMessages([...nextMessages, { role: 'model', text: res.reply }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Coach could not respond right now.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="SpeakUp AI Coach"
    >
      <div className="w-full sm:max-w-2xl h-[88vh] sm:h-[82vh] bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-t-3xl sm:rounded-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={ASSETS.coachAvatar}
              alt="SpeakUp AI Coach"
              referrerPolicy="no-referrer"
              className="w-10 h-10 rounded-full object-cover shrink-0"
            />
            <div className="min-w-0">
              <h2 className="font-display font-bold text-base text-slate-900 dark:text-white truncate">
                SpeakUp AI Coach
              </h2>
              <p className="text-xs text-slate-500 truncate">
                Tailored for {profile.level} · {profile.primaryGoal}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <label className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={profile.hindiSupport}
                onChange={(e) => updateSettings({ hindiSupport: e.target.checked })}
                className="accent-[#3157D5]"
              />
              <span>Hindi</span>
            </label>
            <button
              type="button"
              onClick={() => setCoachOpen(false)}
              aria-label="Close AI Coach"
              className="min-w-[40px] min-h-[40px] rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-500"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                  m.role === 'user'
                    ? 'bg-[#3157D5] text-white'
                    : 'bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200'
                }`}
              >
                {m.text}
                {m.role === 'model' && (
                  <div className="mt-2 pt-2 border-t border-slate-200/70 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => playAiSpeech({ text: m.text, voice: 'Kore' })}
                      className="text-xs font-semibold text-[#3157D5] dark:text-[#7B9BFF] inline-flex items-center gap-1 hover:underline"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Listen</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
          {loading && (
            <p className="text-xs text-slate-500">SpeakUp AI Coach is thinking...</p>
          )}
          {error && <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>}
          <div ref={endRef} />
        </div>

        {/* Quick Prompts */}
        <div className="px-5 py-2 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2 overflow-x-auto">
          {QUICK_PROMPTS.map((q, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => sendMessage(q)}
              className="text-xs px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-[#3157D5] whitespace-nowrap shrink-0"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendMessage();
          }}
          className="p-4 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2 pb-safe"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask your communication coach anything..."
            className="flex-1 min-h-[46px] px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-[#3157D5]"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            aria-label="Send message to AI Coach"
            className="min-w-[46px] min-h-[46px] rounded-xl bg-[#3157D5] hover:bg-[#2647B8] text-white flex items-center justify-center disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
