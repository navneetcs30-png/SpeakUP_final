import React, { useState, useRef, useEffect } from 'react';
import {
  Mic,
  Square,
  Volume2,
  Send,
  Sparkles,
  RotateCcw,
  CheckCircle2,
  Clock,
  Timer,
  Play,
  Pause,
} from 'lucide-react';
import {
  SPEAKING_SCENARIOS,
  SPEAKING_CHALLENGE_TOPICS,
  PRONUNCIATION_DRILLS,
  ASSETS,
} from '../../data/curriculum';
import { useApp } from '../../context/AppContext';
import {
  sendSpeakingTurn,
  evaluateSpeaking,
  playAiSpeech,
  transcribeAudioBlob,
  stopSpeakingAudio,
} from '../../lib/ai';
import type { CourseTier, SpeakingEvaluation } from '../../types';

interface Turn {
  role: 'user' | 'model';
  text: string;
  tip?: string;
}

type SpeakingStudioMode = 'roleplay' | 'challenge' | 'pronunciation';

function normalizeWord(w: string) {
  return w.toLowerCase().replace(/[^a-z0-9']/g, '');
}

export function SpeakingModule() {
  const { profile, recordSession, showToast } = useApp();
  const [studioMode, setStudioMode] = useState<SpeakingStudioMode>('roleplay');
  const [tierFilter, setTierFilter] = useState<'All' | CourseTier>('All');

  // Roleplay state
  const [selectedId, setSelectedId] = useState(SPEAKING_SCENARIOS[0].id);
  const scenario = SPEAKING_SCENARIOS.find((s) => s.id === selectedId) || SPEAKING_SCENARIOS[0];
  const [turns, setTurns] = useState<Turn[]>([
    { role: 'model', text: SPEAKING_SCENARIOS[0].openingLine },
  ]);
  const [draftSpeech, setDraftSpeech] = useState('');

  // 2-Minute Speaking Challenge state
  const [challengeId, setChallengeId] = useState(SPEAKING_CHALLENGE_TOPICS[0].id);
  const challengeTopic =
    SPEAKING_CHALLENGE_TOPICS.find((t) => t.id === challengeId) || SPEAKING_CHALLENGE_TOPICS[0];
  const [challengeTranscript, setChallengeTranscript] = useState('');
  const [remainingSec, setRemainingSec] = useState(120);
  const [timerRunning, setTimerRunning] = useState(false);

  // Pronunciation Practice state
  const [drillId, setDrillId] = useState(PRONUNCIATION_DRILLS[0].id);
  const activeDrill =
    PRONUNCIATION_DRILLS.find((d) => d.id === drillId) || PRONUNCIATION_DRILLS[0];
  const [pronTranscript, setPronTranscript] = useState('');
  const [pronAccuracy, setPronAccuracy] = useState<number | null>(null);

  // Shared audio & evaluation state
  const [isRecording, setIsRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [sending, setSending] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [evaluation, setEvaluation] = useState<SpeakingEvaluation | null>(null);
  const [error, setError] = useState('');
  const [autoSpeakAi, setAutoSpeakAi] = useState(true);
  const [sessionSeconds, setSessionSeconds] = useState(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordStartRef = useRef<number>(0);

  const filteredScenarios =
    tierFilter === 'All'
      ? SPEAKING_SCENARIOS
      : SPEAKING_SCENARIOS.filter((s) => s.tier === tierFilter);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          showToast('2-minute challenge complete! Run AI evaluation below.');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, showToast]);

  useEffect(() => {
    return () => {
      stopSpeakingAudio();
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
    };
  }, []);

  const switchMode = (nextMode: SpeakingStudioMode) => {
    stopSpeakingAudio();
    if (isRecording) {
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
    }
    setStudioMode(nextMode);
    setEvaluation(null);
    setError('');
  };

  const startScenario = (id: string) => {
    stopSpeakingAudio();
    const next = SPEAKING_SCENARIOS.find((s) => s.id === id) || SPEAKING_SCENARIOS[0];
    setSelectedId(next.id);
    setTurns([{ role: 'model', text: next.openingLine }]);
    setDraftSpeech('');
    setEvaluation(null);
    setError('');
    setSessionSeconds(0);
  };

  const selectChallenge = (id: string) => {
    const next =
      SPEAKING_CHALLENGE_TOPICS.find((t) => t.id === id) || SPEAKING_CHALLENGE_TOPICS[0];
    setChallengeId(next.id);
    setChallengeTranscript('');
    setRemainingSec(next.targetSeconds);
    setTimerRunning(false);
    setEvaluation(null);
    setError('');
  };

  const selectDrill = (id: string) => {
    setDrillId(id);
    setPronTranscript('');
    setPronAccuracy(null);
    setError('');
  };

  const scorePronunciationAttempt = async (spoken: string, drill = activeDrill) => {
    const spokenSet = new Set(spoken.split(/\s+/).map(normalizeWord).filter(Boolean));
    const expectedWords = drill.sentence.split(/\s+/).map(normalizeWord).filter(Boolean);
    const matched = expectedWords.filter((w) => spokenSet.has(w)).length;
    const pct = expectedWords.length ? Math.round((matched / expectedWords.length) * 100) : 0;
    setPronAccuracy(pct);
    await recordSession({
      module: 'speaking',
      title: `Pronunciation: ${drill.focus}`,
      level: drill.tier,
      score: pct,
      durationMinutes: 2,
      aiFeedbackSummary: `Pronunciation match ${pct}% on "${drill.focus}".`,
    });
  };

  const handleToggleMic = async (target: 'roleplay' | 'challenge' | 'pronunciation') => {
    setError('');
    if (isRecording) {
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
      if (target === 'challenge') setTimerRunning(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : 'audio/mp4';
      const recorder = new MediaRecorder(stream, { mimeType });
      audioChunksRef.current = [];
      recordStartRef.current = Date.now();

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const duration = Math.max(2, Math.round((Date.now() - recordStartRef.current) / 1000));
        setSessionSeconds((prev) => prev + duration);
        const blob = new Blob(audioChunksRef.current, { type: mimeType });
        if (blob.size < 500) {
          setError('Recording was too short. Hold the mic and speak a clear sentence.');
          return;
        }
        setTranscribing(true);
        try {
          const res = await transcribeAudioBlob(blob);
          if (res.transcript) {
            if (target === 'roleplay') {
              setDraftSpeech((prev) => (prev ? `${prev} ${res.transcript}` : res.transcript));
              showToast('Speech transcribed. Review or send to your AI partner.');
            } else if (target === 'challenge') {
              setChallengeTranscript((prev) =>
                prev ? `${prev} ${res.transcript}` : res.transcript,
              );
              showToast('Voice segment added to your 2-minute monologue.');
            } else {
              setPronTranscript(res.transcript);
              await scorePronunciationAttempt(res.transcript, activeDrill);
              showToast('Pronunciation analyzed!');
            }
          } else {
            setError('Could not catch clear speech. Try speaking closer to the microphone.');
          }
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Transcription failed.');
        } finally {
          setTranscribing(false);
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      if (target === 'challenge' && remainingSec > 0) {
        setTimerRunning(true);
      }
    } catch {
      setError('Microphone permission denied or unavailable. You can also type your spoken reply below.');
    }
  };

  const handleSendTurn = async () => {
    const msg = draftSpeech.trim();
    if (!msg) return;
    setError('');
    setSending(true);
    const updatedTurns: Turn[] = [...turns, { role: 'user', text: msg }];
    setTurns(updatedTurns);
    setDraftSpeech('');
    if (sessionSeconds === 0) setSessionSeconds(Math.max(15, Math.round(msg.split(/\s+/).length * 0.6)));

    try {
      const res = await sendSpeakingTurn({
        scenario: scenario.title,
        scenarioRole: scenario.aiRole,
        level: profile?.level || scenario.tier,
        history: turns.map((t) => ({ role: t.role, text: t.text })),
        userMessage: msg,
      });
      const replyText = res.reply || 'That sounded thoughtful! Could you tell me a little more?';
      setTurns([...updatedTurns, { role: 'model', text: replyText, tip: res.quickTip }]);
      if (autoSpeakAi) {
        void playAiSpeech({ text: replyText, voice: 'Puck' });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'AI partner could not reply.');
    } finally {
      setSending(false);
    }
  };

  const handleFinishAndEvaluate = async (source: 'roleplay' | 'challenge') => {
    const combined =
      source === 'roleplay'
        ? `${turns
            .filter((t) => t.role === 'user')
            .map((t) => t.text)
            .join(' ')} ${draftSpeech}`.trim()
        : challengeTranscript.trim();

    if (combined.length < 15) {
      setError('Speak at least one or two sentences first so AI can evaluate your fluency and pronunciation.');
      return;
    }

    const elapsedChallenge = Math.max(20, challengeTopic.targetSeconds - remainingSec);
    setError('');
    setEvaluating(true);
    try {
      const title = source === 'roleplay' ? scenario.title : `2-Min Challenge: ${challengeTopic.title}`;
      const tier = source === 'roleplay' ? scenario.tier : challengeTopic.tier;
      const res = await evaluateSpeaking({
        transcript: combined,
        scenario: title,
        durationSeconds: source === 'roleplay' ? Math.max(20, sessionSeconds) : elapsedChallenge,
        level: profile?.level || tier,
      });
      setEvaluation(res);
      await recordSession({
        module: 'speaking',
        title,
        level: tier,
        score: res.overallScore || 78,
        durationMinutes:
          source === 'roleplay'
            ? Math.max(2, Math.round(Math.max(60, sessionSeconds) / 60))
            : Math.max(2, Math.round(elapsedChallenge / 60)),
        aiFeedbackSummary: `${res.confidenceNote} Speed: ${res.wpm} WPM.`,
        lessonId: source === 'roleplay' ? scenario.id : challengeTopic.id,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Speaking evaluation failed.');
    } finally {
      setEvaluating(false);
    }
  };

  const formatCountdown = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const spokenWordSet = new Set(
    pronTranscript.split(/\s+/).map(normalizeWord).filter(Boolean),
  );

  return (
    <div className="space-y-6">
      {/* Studio Mode Switcher & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl overflow-x-auto">
          {(
            [
              { id: 'roleplay', label: 'AI Roleplay Partner' },
              { id: 'challenge', label: '2-Minute Challenge' },
              { id: 'pronunciation', label: 'Pronunciation Lab' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => switchMode(tab.id)}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                studioMode === tab.id
                  ? 'bg-white dark:bg-slate-900 text-[#3157D5] dark:text-[#7B9BFF]'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {studioMode === 'roleplay' && (
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl">
              {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((tier) => (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setTierFilter(tier)}
                  className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-semibold ${
                    tierFilter === tier
                      ? 'bg-white dark:bg-slate-900 text-[#3157D5] dark:text-[#7B9BFF]'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {tier}
                </button>
              ))}
            </div>

            <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 cursor-pointer">
              <input
                type="checkbox"
                checked={autoSpeakAi}
                onChange={(e) => setAutoSpeakAi(e.target.checked)}
                className="accent-[#3157D5]"
              />
              <span>Auto-play AI voice</span>
            </label>
          </div>
        )}
      </div>

      {/* MODE 1: AI ROLEPLAY PARTNER */}
      {studioMode === 'roleplay' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Scenario Picker */}
          <div className="lg:col-span-4 space-y-3">
            <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827]">
              <img
                src={ASSETS.speakingStage}
                alt="Speaking studio microphone"
                referrerPolicy="no-referrer"
                className="w-full h-36 object-cover"
              />
              <div className="p-4">
                <p className="text-xs text-slate-500 dark:text-slate-400">AI Speaking Partner</p>
                <p className="font-display font-bold text-base text-slate-900 dark:text-white mt-0.5">
                  Real-Life Roleplay Studio
                </p>
              </div>
            </div>

            {filteredScenarios.map((item) => {
              const active = item.id === scenario.id;
              const done = profile?.completedLessons.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => startScenario(item.id)}
                  className={`w-full text-left p-4 rounded-2xl border transition-colors ${
                    active
                      ? 'border-[#3157D5] bg-[#3157D5]/5 dark:bg-[#3157D5]/15'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>{item.tier} · {item.category}</span>
                    {done && <CheckCircle2 className="w-4 h-4 text-[#19B89A]" />}
                  </div>
                  <p className="font-display font-bold text-sm text-slate-900 dark:text-white mt-1">
                    {item.title}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                    {item.description}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Active Conversation Studio */}
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {scenario.tier} · Roleplay Partner: {scenario.aiRole}
                  </p>
                  <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                    {scenario.title}
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono-nums text-slate-500 inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {sessionSeconds}s
                  </span>
                  <button
                    type="button"
                    onClick={() => startScenario(scenario.id)}
                    className="min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 inline-flex items-center gap-1"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Restart</span>
                  </button>
                </div>
              </div>

              {/* Useful Phrases Helper */}
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Helpful Starters (tap to insert)
                </p>
                <div className="flex flex-wrap gap-2">
                  {scenario.usefulPhrases.map((phrase, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setDraftSpeech((prev) => (prev ? `${prev} ${phrase}` : phrase))}
                      className="text-xs px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-[#3157D5] transition-colors"
                    >
                      {phrase}
                    </button>
                  ))}
                </div>
              </div>

              {/* Dialogue History */}
              <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
                {turns.map((turn, idx) => (
                  <div
                    key={idx}
                    className={`flex flex-col ${turn.role === 'user' ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                        turn.role === 'user'
                          ? 'bg-[#3157D5] text-white'
                          : 'bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      <p>{turn.text}</p>
                      {turn.role === 'model' && (
                        <button
                          type="button"
                          onClick={() => playAiSpeech({ text: turn.text, voice: 'Puck' })}
                          className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#3157D5] dark:text-[#7B9BFF] hover:underline"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>Play voice</span>
                        </button>
                      )}
                    </div>
                    {turn.tip && (
                      <p className="text-xs text-[#118C75] dark:text-[#34D399] mt-1 px-1">
                        Coach tip: {turn.tip}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              {/* Mic & Input Controls */}
              <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <button
                    type="button"
                    disabled={transcribing}
                    onClick={() => void handleToggleMic('roleplay')}
                    className={`min-h-[48px] px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-colors shrink-0 ${
                      isRecording
                        ? 'bg-rose-600 hover:bg-rose-700 text-white'
                        : 'bg-[#19B89A] hover:bg-[#149A81] text-white'
                    }`}
                  >
                    {isRecording ? <Square className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                    <span>
                      {isRecording ? 'Stop Recording' : transcribing ? 'Transcribing...' : 'Speak with Mic'}
                    </span>
                  </button>

                  <div className="flex-1 flex gap-2">
                    <input
                      type="text"
                      value={draftSpeech}
                      onChange={(e) => setDraftSpeech(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !sending) void handleSendTurn();
                      }}
                      placeholder="Speak into mic or type your reply..."
                      className="flex-1 min-h-[48px] px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-[#3157D5]"
                    />
                    <button
                      type="button"
                      disabled={sending || !draftSpeech.trim()}
                      onClick={handleSendTurn}
                      aria-label="Send spoken turn"
                      className="min-w-[48px] min-h-[48px] px-4 rounded-xl bg-[#3157D5] hover:bg-[#2647B8] text-white flex items-center justify-center disabled:opacity-50"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {error && <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Complete 2–3 exchanges, then run full AI Speaking Feedback.
                  </p>
                  <button
                    type="button"
                    disabled={evaluating}
                    onClick={() => void handleFinishAndEvaluate('roleplay')}
                    className="min-h-[42px] px-5 py-2 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-semibold inline-flex items-center gap-2 hover:opacity-90 disabled:opacity-50"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>{evaluating ? 'Analyzing Speech...' : 'Finish & Evaluate Speaking'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODE 2: 2-MINUTE SPEAKING CHALLENGE */}
      {studioMode === 'challenge' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 space-y-3">
            {SPEAKING_CHALLENGE_TOPICS.map((topic) => {
              const active = topic.id === challengeTopic.id;
              const done = profile?.completedLessons.includes(topic.id);
              return (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => selectChallenge(topic.id)}
                  className={`w-full text-left p-4 rounded-2xl border transition-colors ${
                    active
                      ? 'border-[#3157D5] bg-[#3157D5]/5 dark:bg-[#3157D5]/15'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>{topic.tier} · 2-Min Solo Talk</span>
                    {done && <CheckCircle2 className="w-4 h-4 text-[#19B89A]" />}
                  </div>
                  <p className="font-display font-bold text-sm text-slate-900 dark:text-white mt-1">
                    {topic.title}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div className="space-y-1 max-w-xl">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {challengeTopic.tier} · Daily 2-Minute Fluency Challenge
                  </p>
                  <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                    {challengeTopic.title}
                  </h2>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {challengeTopic.prompt}
                  </p>
                </div>

                {/* Live Countdown Display */}
                <div className="text-right space-y-1 shrink-0">
                  <p className="text-xs text-slate-500 inline-flex items-center gap-1">
                    <Timer className="w-3.5 h-3.5 text-[#3157D5]" />
                    <span>Countdown</span>
                  </p>
                  <p
                    className={`font-display text-3xl font-extrabold font-mono-nums ${
                      remainingSec <= 20 ? 'text-rose-600 dark:text-rose-400' : 'text-[#3157D5] dark:text-[#7B9BFF]'
                    }`}
                  >
                    {formatCountdown(remainingSec)}
                  </p>
                </div>
              </div>

              {/* Talking Points Outline */}
              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Structure Guide (4 beats to stay fluent)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {challengeTopic.bulletHints.map((hint, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300"
                    >
                      <span className="font-mono-nums font-bold text-[#3157D5] dark:text-[#7B9BFF] mr-1.5">
                        0{idx + 1}.
                      </span>
                      {hint}
                    </div>
                  ))}
                </div>
              </div>

              {/* Timer & Mic Controls */}
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  disabled={transcribing}
                  onClick={() => void handleToggleMic('challenge')}
                  className={`min-h-[46px] px-5 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 transition-colors ${
                    isRecording
                      ? 'bg-rose-600 hover:bg-rose-700 text-white'
                      : 'bg-[#19B89A] hover:bg-[#149A81] text-white'
                  }`}
                >
                  {isRecording ? <Square className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  <span>
                    {isRecording ? 'Stop & Transcribe' : transcribing ? 'Transcribing...' : 'Record 2-Min Talk'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setTimerRunning((r) => !r)}
                  className="min-h-[46px] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5"
                >
                  {timerRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  <span>{timerRunning ? 'Pause Timer' : 'Start Timer'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setTimerRunning(false);
                    setRemainingSec(challengeTopic.targetSeconds);
                    setChallengeTranscript('');
                    setEvaluation(null);
                  }}
                  className="min-h-[46px] px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 inline-flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Live Speech Transcript (auto-filled by mic or editable)</span>
                  <span className="font-mono-nums">
                    {challengeTranscript.trim() ? challengeTranscript.trim().split(/\s+/).length : 0} words
                  </span>
                </div>
                <textarea
                  rows={5}
                  value={challengeTranscript}
                  onChange={(e) => setChallengeTranscript(e.target.value)}
                  placeholder="Press 'Record 2-Min Talk' to speak aloud—your speech will be transcribed here for WPM, filler word, and fluency analysis..."
                  className="w-full p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#3157D5]"
                />
              </div>

              {error && <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>}

              <button
                type="button"
                disabled={evaluating}
                onClick={() => void handleFinishAndEvaluate('challenge')}
                className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#3157D5] hover:bg-[#2647B8] text-white text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-60"
              >
                <Sparkles className="w-4 h-4" />
                <span>{evaluating ? 'Analyzing 2-Minute Speech...' : 'Evaluate My 2-Minute Speech'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODE 3: PRONUNCIATION LAB */}
      {studioMode === 'pronunciation' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 space-y-3">
            {PRONUNCIATION_DRILLS.map((drill) => {
              const active = drill.id === activeDrill.id;
              return (
                <button
                  key={drill.id}
                  type="button"
                  onClick={() => selectDrill(drill.id)}
                  className={`w-full text-left p-4 rounded-2xl border transition-colors ${
                    active
                      ? 'border-[#3157D5] bg-[#3157D5]/5 dark:bg-[#3157D5]/15'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] hover:border-slate-300'
                  }`}
                >
                  <p className="text-xs text-slate-500 dark:text-slate-400">{drill.tier} Drill</p>
                  <p className="font-display font-bold text-sm text-slate-900 dark:text-white mt-1">
                    {drill.focus}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-8">
            <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
              <div className="space-y-1 pb-4 border-b border-slate-100 dark:border-slate-800">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {activeDrill.tier} · Pronunciation Accuracy Practice
                </p>
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  {activeDrill.focus}
                </h2>
              </div>

              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
                <p className="font-display text-xl sm:text-2xl font-bold leading-snug text-slate-900 dark:text-white">
                  {activeDrill.sentence.split(/\s+/).map((word, idx) => {
                    const clean = normalizeWord(word);
                    const hasResult = pronAccuracy !== null;
                    const matched = spokenWordSet.has(clean);
                    return (
                      <span
                        key={idx}
                        className={`inline-block mr-2 rounded px-1 ${
                          hasResult
                            ? matched
                              ? 'bg-[#19B89A]/15 text-[#0F766E] dark:text-[#34D399]'
                              : 'bg-rose-500/15 text-rose-600 dark:text-rose-400 underline decoration-wavy'
                            : ''
                        }`}
                      >
                        {word}
                      </span>
                    );
                  })}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  <span className="font-semibold text-slate-800 dark:text-slate-200">Articulation Tip: </span>
                  {activeDrill.tip}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => playAiSpeech({ text: activeDrill.sentence, voice: 'Kore' })}
                  className="min-h-[46px] px-5 py-2.5 rounded-xl bg-[#3157D5] hover:bg-[#2647B8] text-white text-sm font-semibold inline-flex items-center gap-2"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Listen to Model Voice</span>
                </button>

                <button
                  type="button"
                  disabled={transcribing}
                  onClick={() => void handleToggleMic('pronunciation')}
                  className={`min-h-[46px] px-5 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 transition-colors ${
                    isRecording
                      ? 'bg-rose-600 hover:bg-rose-700 text-white'
                      : 'bg-[#19B89A] hover:bg-[#149A81] text-white'
                  }`}
                >
                  {isRecording ? <Square className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  <span>
                    {isRecording ? 'Stop & Check Accuracy' : transcribing ? 'Checking...' : 'Record Yourself'}
                  </span>
                </button>
              </div>

              {error && <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>}

              {pronAccuracy !== null && (
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-900 dark:text-white">
                      Word Clarity Match
                    </span>
                    <span className="font-display text-2xl font-extrabold font-mono-nums text-[#19B89A]">
                      {pronAccuracy}%
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">Heard: </span>
                    “{pronTranscript}”
                  </p>
                  <p className="text-xs text-slate-500">
                    Green words matched cleanly; red underlined words need clearer articulation on your next attempt.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Comprehensive Speaking Evaluation Report (Shared for Roleplay & 2-Min Challenge) */}
      {evaluation && studioMode !== 'pronunciation' && (
        <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                AI Speaking Report · {evaluation.wpm} WPM ({evaluation.paceLabel})
              </p>
              <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                Overall Speaking Score:{' '}
                <span className="font-mono-nums text-[#3157D5] dark:text-[#7B9BFF]">
                  {evaluation.overallScore}/100
                </span>
              </h3>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 max-w-sm">
              {evaluation.confidenceNote}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {[
              { label: 'Pronunciation', val: evaluation.pronunciationScore },
              { label: 'Grammar', val: evaluation.grammarScore },
              { label: 'Fluency', val: evaluation.fluencyScore },
              { label: 'Vocabulary', val: evaluation.vocabularyScore },
              { label: 'Confidence', val: evaluation.confidenceScore },
            ].map((m) => (
              <div
                key={m.label}
                className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
              >
                <p className="text-xs text-slate-500">{m.label}</p>
                <p className="font-display text-xl font-bold font-mono-nums text-slate-900 dark:text-white mt-0.5">
                  {m.val}
                </p>
              </div>
            ))}
          </div>

          <div className="text-sm space-y-1">
            <p className="font-semibold text-slate-900 dark:text-white">Filler Words Detected</p>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {evaluation.fillerWordsDetected?.length > 0
                ? evaluation.fillerWordsDetected.join(', ')
                : 'None detected—great clean delivery!'}
            </p>
          </div>

          {evaluation.mistakes?.length > 0 && (
            <div className="space-y-2.5">
              <h4 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Corrections
              </h4>
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {evaluation.mistakes.map((m, i) => (
                  <div key={i} className="py-2.5 text-sm space-y-0.5">
                    <p className="text-rose-600 dark:text-rose-400 line-through">{m.original}</p>
                    <p className="text-[#118C75] dark:text-[#34D399] font-semibold">{m.correction}</p>
                    <p className="text-xs text-slate-500">{m.reason}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {evaluation.betterAlternatives?.length > 0 && (
            <div className="space-y-1.5">
              <h4 className="font-display text-base font-bold text-slate-900 dark:text-white">
                More Natural Phrasings
              </h4>
              <ul className="list-disc pl-5 text-sm text-slate-700 dark:text-slate-300 space-y-1">
                {evaluation.betterAlternatives.map((alt, i) => (
                  <li key={i}>{alt}</li>
                ))}
              </ul>
            </div>
          )}

          {evaluation.wordsToPractice?.length > 0 && (
            <div className="space-y-2">
              <h4 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Words to Practice Aloud
              </h4>
              <div className="flex flex-wrap gap-2">
                {evaluation.wordsToPractice.map((w, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => playAiSpeech({ text: w, voice: 'Kore' })}
                    className="min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 inline-flex items-center gap-1.5 hover:border-[#3157D5]"
                  >
                    <Volume2 className="w-3.5 h-3.5 text-[#3157D5]" />
                    <span>{w}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
