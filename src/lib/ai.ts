import type {
  WritingEvaluation,
  SpeakingEvaluation,
  ReadingEvaluation,
} from '../types';

async function postJson<T>(url: string, body: Record<string, unknown>): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export async function askAiCoach(params: {
  messages: { role: 'user' | 'model'; text: string }[];
  userLevel: string;
  primaryGoal: string;
  hindiSupport: boolean;
  progressSummary: string;
}): Promise<{ reply: string }> {
  return postJson('/api/ai/coach', params);
}

export async function evaluateWriting(params: {
  text: string;
  taskTitle: string;
  level: string;
  hindiSupport: boolean;
}): Promise<WritingEvaluation> {
  return postJson('/api/ai/writing-evaluate', params);
}

export async function sendSpeakingTurn(params: {
  scenario: string;
  scenarioRole: string;
  level: string;
  history: { role: 'user' | 'model'; text: string }[];
  userMessage: string;
}): Promise<{ reply: string; quickTip: string }> {
  return postJson('/api/ai/speaking-turn', params);
}

export async function evaluateSpeaking(params: {
  transcript: string;
  scenario: string;
  durationSeconds: number;
  level: string;
}): Promise<SpeakingEvaluation> {
  return postJson('/api/ai/speaking-evaluate', params);
}

export async function evaluateReadingSummary(params: {
  passageTitle: string;
  passageText: string;
  userSummary: string;
  wpm: number;
  quizAccuracy: number;
  level: string;
}): Promise<ReadingEvaluation> {
  return postJson('/api/ai/reading-evaluate', params);
}

export async function generateFreshPractice(params: {
  level: string;
  primaryGoal: string;
  challengeType?: string;
}): Promise<{
  writingPrompt: string;
  writingTargetWords: number;
  speakingPrompt: string;
  idiom: string;
  idiomMeaning: string;
  idiomExample: string;
  mistakeWrong: string;
  mistakeRight: string;
  mistakeReason: string;
}> {
  return postJson('/api/ai/generate-practice', params);
}

export async function transcribeAudioBlob(audioBlob: Blob): Promise<{ transcript: string }> {
  const base64 = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = String(reader.result || '');
      const idx = result.indexOf(',');
      resolve(idx >= 0 ? result.slice(idx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Failed to read audio recording.'));
    reader.readAsDataURL(audioBlob);
  });
  return postJson('/api/ai/transcribe', {
    audioBase64: base64,
    mimeType: audioBlob.type || 'audio/webm',
  });
}

// Natural TTS with Gemini 3.8 Flash Lite TTS + graceful browser SpeechSynthesis fallback if needed
let currentAudio: HTMLAudioElement | null = null;

export function stopSpeakingAudio(): void {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export async function playAiSpeech(params: {
  text: string;
  voice?: 'Kore' | 'Puck' | 'Charon' | 'Fenrir' | 'Zephyr';
  style?: string;
  rate?: number;
  onEnd?: () => void;
}): Promise<{ usedBrowserFallback: boolean }> {
  stopSpeakingAudio();
  const playbackRate = params.rate ?? 1;
  try {
    const data = await postJson<{ audioBase64: string; mimeType: string }>('/api/ai/tts', {
      text: params.text,
      voice: params.voice ?? 'Kore',
      style: params.style ?? 'Clear, warm, natural English communication teacher',
    });
    const audio = new Audio(`data:${data.mimeType};base64,${data.audioBase64}`);
    audio.playbackRate = playbackRate;
    currentAudio = audio;
    audio.onended = () => {
      currentAudio = null;
      params.onEnd?.();
    };
    audio.onerror = () => {
      currentAudio = null;
      params.onEnd?.();
    };
    await audio.play();
    return { usedBrowserFallback: false };
  } catch {
    // Graceful browser Web Speech synthesis fallback so audio buttons always work reliably
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const utter = new SpeechSynthesisUtterance(params.text);
      utter.lang = 'en-US';
      utter.rate = playbackRate;
      utter.onend = () => params.onEnd?.();
      utter.onerror = () => params.onEnd?.();
      window.speechSynthesis.speak(utter);
      return { usedBrowserFallback: true };
    }
    params.onEnd?.();
    throw new Error('Audio playback unavailable.');
  }
}
