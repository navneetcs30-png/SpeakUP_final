import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '15mb' }));

const PORT = Number(process.env.PORT) || 3000;

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured. Please check Settings > Secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

let cachedTtsClient: GoogleGenAI | null = null;
function getTtsClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured. Please check Settings > Secrets.');
  }
  if (!cachedTtsClient) {
    cachedTtsClient = new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedTtsClient;
}

async function withRetry<T>(fn: () => Promise<T>, maxAttempts = 2): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      const raw = err instanceof Error ? err.message : String(err);
      const isTransient =
        raw.includes('503') ||
        raw.includes('UNAVAILABLE') ||
        raw.includes('429') ||
        raw.includes('RESOURCE_EXHAUSTED');
      if (!isTransient || attempt === maxAttempts) {
        throw err;
      }
      await new Promise((r) => setTimeout(r, attempt * 600));
    }
  }
  throw lastErr;
}

async function generateWithFailover(
  ai: GoogleGenAI,
  params: Omit<Parameters<GoogleGenAI['models']['generateContent']>[0], 'model'>
) {
  try {
    return await withRetry(() =>
      ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        ...params,
      })
    );
  } catch (err) {
    const raw = err instanceof Error ? err.message : String(err);
    if (raw.includes('503') || raw.includes('UNAVAILABLE')) {
      return await withRetry(() =>
        ai.models.generateContent({
          model: 'gemini-3.1-flash-lite',
          ...params,
        })
      );
    }
    throw err;
  }
}

function formatApiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('API_KEY_INVALID') || raw.includes('PERMISSION_DENIED') || raw.includes('403')) {
    return {
      status: 403,
      message: 'AI service key is missing or invalid. Please check your API key in Settings > Secrets.',
    };
  }
  if (raw.includes('503') || raw.includes('UNAVAILABLE')) {
    return {
      status: 503,
      message: 'The AI model is experiencing a brief traffic spike. Please wait a few seconds and try again.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message: 'AI service is temporarily rate-limited. Please wait a moment and try again.',
    };
  }
  return { status: 500, message: 'Could not reach the AI service right now. Please try again.' };
}

// Health check
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true });
});

// 1. SpeakUp AI Personal Communication Coach
app.post('/api/ai/coach', async (req: Request, res: Response) => {
  try {
    const {
      messages = [],
      userLevel = 'Intermediate',
      primaryGoal = 'Improve daily communication',
      hindiSupport = false,
      progressSummary = '',
    } = req.body ?? {};

    if (!Array.isArray(messages) || messages.length === 0) {
      res.status(400).json({ error: 'Messages array is required.' });
      return;
    }

    const ai = getAiClient();
    const systemInstruction = [
      'You are SpeakUp AI Coach, a warm, encouraging, expert English communication mentor.',
      `Learner level: ${String(userLevel).slice(0, 40)}.`,
      `Primary goal: ${String(primaryGoal).slice(0, 120)}.`,
      progressSummary ? `Learner progress context: ${String(progressSummary).slice(0, 400)}.` : '',
      'Guidelines:',
      '- Adapt vocabulary and sentence complexity to the learner level.',
      '- When the learner makes English mistakes, gently show the corrected sentence AND briefly explain WHY so they learn.',
      '- Give actionable, concise replies (under 220 words unless asked for a detailed essay/lesson).',
      '- End with a short follow-up practice prompt or question to keep them communicating.',
      hindiSupport
        ? '- IMPORTANT: Because Hindi explanation mode is enabled, include a brief, clear Hindi explanation (in Devanagari with simple Hinglish gloss where helpful) beneath your English response.'
        : '- Respond in clear, natural English.',
    ]
      .filter(Boolean)
      .join('\n');

    const contents = messages.slice(-14).map((m: { role?: string; text?: string }) => ({
      role: m.role === 'model' ? 'model' : 'user',
      parts: [{ text: String(m.text ?? '').slice(0, 3000) }],
    }));

    const response = await generateWithFailover(ai, {
      contents,
      config: {
        systemInstruction,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    });

    res.json({ reply: response.text ?? 'I am here to help you practice. Could you rephrase that?' });
  } catch (err) {
    const formatted = formatApiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// 2. AI Writing Assistant & Evaluator
app.post('/api/ai/writing-evaluate', async (req: Request, res: Response) => {
  try {
    const { text = '', taskTitle = 'General Writing', level = 'Intermediate', hindiSupport = false } = req.body ?? {};
    const trimmed = String(text).trim();
    if (trimmed.length < 10) {
      res.status(400).json({ error: 'Please write at least 10 characters for evaluation.' });
      return;
    }

    const ai = getAiClient();
    const response = await generateWithFailover(ai, {
      contents: `Task: ${String(taskTitle).slice(0, 120)}\nLearner Level: ${String(level).slice(0, 40)}\nLearner Text:\n"""\n${trimmed.slice(0, 4000)}\n"""`,
      config: {
        systemInstruction:
          'You are an expert English writing instructor. Evaluate the learner text accurately and kindly. Identify grammar and spelling issues with clear explanations, suggest richer vocabulary upgrades, provide a polished rewrite, give an honest 0-100 score, and suggest 3 concrete improvements.' +
          (hindiSupport ? ' Also include a brief Hindi summary in hindiTip.' : ' Leave hindiTip as an empty string.'),
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overallScore: { type: Type.INTEGER },
            grammarScore: { type: Type.INTEGER },
            vocabularyScore: { type: Type.INTEGER },
            clarityScore: { type: Type.INTEGER },
            summaryFeedback: { type: Type.STRING },
            mistakes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  original: { type: Type.STRING },
                  corrected: { type: Type.STRING },
                  explanation: { type: Type.STRING },
                  category: { type: Type.STRING },
                },
              },
            },
            vocabularyUpgrades: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  basic: { type: Type.STRING },
                  upgraded: { type: Type.STRING },
                  reason: { type: Type.STRING },
                },
              },
            },
            rewrittenVersion: { type: Type.STRING },
            improvements: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            hindiTip: { type: Type.STRING },
          },
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    res.json(parsed);
  } catch (err) {
    const formatted = formatApiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// 3. AI Speaking Partner Turn
app.post('/api/ai/speaking-turn', async (req: Request, res: Response) => {
  try {
    const {
      scenario = 'Job Interview',
      scenarioRole = 'Hiring Manager',
      level = 'Intermediate',
      history = [],
      userMessage = '',
    } = req.body ?? {};

    if (!String(userMessage).trim()) {
      res.status(400).json({ error: 'Spoken message is required.' });
      return;
    }

    const ai = getAiClient();
    const formattedHistory = Array.isArray(history)
      ? history.slice(-10).map((h: { role?: string; text?: string }) => ({
          role: h.role === 'model' ? 'model' : 'user',
          parts: [{ text: String(h.text ?? '').slice(0, 1000) }],
        }))
      : [];

    formattedHistory.push({
      role: 'user',
      parts: [{ text: String(userMessage).slice(0, 1500) }],
    });

    const response = await generateWithFailover(ai, {
      contents: formattedHistory,
      config: {
        systemInstruction: `You are playing the role of "${String(scenarioRole).slice(0, 80)}" in a realistic English speaking practice scenario: "${String(scenario).slice(0, 100)}". Learner level: ${String(level).slice(0, 40)}. Respond naturally in character in 2-4 concise spoken sentences so it sounds great when read aloud, and ask a natural follow-up question. Also return a tiny one-line coaching nudge on how the learner sounded.`,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            reply: { type: Type.STRING },
            quickTip: { type: Type.STRING },
          },
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    res.json(parsed);
  } catch (err) {
    const formatted = formatApiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// 4. AI Speaking Session Full Evaluation
app.post('/api/ai/speaking-evaluate', async (req: Request, res: Response) => {
  try {
    const {
      transcript = '',
      scenario = 'Free Speaking',
      durationSeconds = 60,
      level = 'Intermediate',
    } = req.body ?? {};

    const cleanTranscript = String(transcript).trim();
    if (cleanTranscript.length < 5) {
      res.status(400).json({ error: 'Transcript is too short to evaluate. Please speak a few sentences first.' });
      return;
    }

    const wordCount = cleanTranscript.split(/\s+/).filter(Boolean).length;
    const mins = Math.max(Number(durationSeconds) / 60, 0.2);
    const computedWpm = Math.round(wordCount / mins);

    const ai = getAiClient();
    const response = await generateWithFailover(ai, {
      contents: `Scenario: ${String(scenario).slice(0, 100)}\nLearner Level: ${String(level).slice(0, 40)}\nEstimated Speaking Speed: ${computedWpm} WPM (${wordCount} words in ${durationSeconds}s)\nLearner Spoken Transcript:\n"""\n${cleanTranscript.slice(0, 5000)}\n"""`,
      config: {
        systemInstruction:
          'You are a professional English speaking and pronunciation coach. Analyze the learner transcript carefully. Detect filler words (umm, uh, like, actually, you know, basically, so), evaluate pronunciation/clarity cues, grammar, fluency, vocabulary, sentence formation, and confidence indicators. Return constructive corrections, stronger alternative phrasings, and specific words to practice.',
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overallScore: { type: Type.INTEGER },
            pronunciationScore: { type: Type.INTEGER },
            grammarScore: { type: Type.INTEGER },
            fluencyScore: { type: Type.INTEGER },
            vocabularyScore: { type: Type.INTEGER },
            confidenceScore: { type: Type.INTEGER },
            wpm: { type: Type.INTEGER },
            paceLabel: { type: Type.STRING },
            fillerWordsDetected: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            mistakes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  original: { type: Type.STRING },
                  correction: { type: Type.STRING },
                  reason: { type: Type.STRING },
                },
              },
            },
            betterAlternatives: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            wordsToPractice: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            suggestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            confidenceNote: { type: Type.STRING },
          },
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    parsed.wpm = parsed.wpm || computedWpm;
    res.json(parsed);
  } catch (err) {
    const formatted = formatApiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// 5. Reading Comprehension Summary Evaluator & Recommendation
app.post('/api/ai/reading-evaluate', async (req: Request, res: Response) => {
  try {
    const {
      passageTitle = '',
      passageText = '',
      userSummary = '',
      wpm = 140,
      quizAccuracy = 80,
      level = 'Intermediate',
    } = req.body ?? {};

    const ai = getAiClient();
    const response = await generateWithFailover(ai, {
      contents: `Passage Title: ${String(passageTitle).slice(0, 120)}\nPassage Excerpt: ${String(passageText).slice(0, 2000)}\nLearner Summary: ${String(userSummary).slice(0, 1500)}\nReading Speed: ${wpm} WPM\nQuiz Accuracy: ${quizAccuracy}%\nLevel: ${level}`,
      config: {
        systemInstruction:
          'You are an English reading comprehension coach. Evaluate how well the learner summarized the passage, comment on their reading pace (WPM) and comprehension accuracy, and recommend 2 tailored next reading topics.',
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summaryScore: { type: Type.INTEGER },
            feedback: { type: Type.STRING },
            keyPointsCaptured: { type: Type.ARRAY, items: { type: Type.STRING } },
            missedIdea: { type: Type.STRING },
            speedAdvice: { type: Type.STRING },
            recommendedTopics: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    res.json(parsed);
  } catch (err) {
    const formatted = formatApiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// 6. Fresh Personalized Daily Plan / Challenge Generator
app.post('/api/ai/generate-practice', async (req: Request, res: Response) => {
  try {
    const { level = 'Intermediate', primaryGoal = 'Improve daily communication', challengeType = 'daily' } = req.body ?? {};
    const ai = getAiClient();
    const response = await generateWithFailover(ai, {
      contents: `Generate a fresh, non-repetitive ${challengeType} communication practice set for a ${level} English learner whose goal is "${primaryGoal}".`,
      config: {
        systemInstruction:
          'Generate fresh practical English communication tasks: one short writing prompt (with target word count), one 2-minute speaking prompt, one idiom with meaning and example, and one common English mistake correction.',
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            writingPrompt: { type: Type.STRING },
            writingTargetWords: { type: Type.INTEGER },
            speakingPrompt: { type: Type.STRING },
            idiom: { type: Type.STRING },
            idiomMeaning: { type: Type.STRING },
            idiomExample: { type: Type.STRING },
            mistakeWrong: { type: Type.STRING },
            mistakeRight: { type: Type.STRING },
            mistakeReason: { type: Type.STRING },
          },
        },
      },
    });
    const parsed = JSON.parse((response.text ?? '{}').trim());
    res.json(parsed);
  } catch (err) {
    const formatted = formatApiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// 7. Natural Text-to-Speech via Gemini 3.8 Flash Lite TTS
app.post('/api/ai/tts', async (req: Request, res: Response) => {
  try {
    const { text = '', voice = 'Kore', style = 'Clear, natural, articulate English instructor' } = req.body ?? {};
    const cleanText = String(text).trim().slice(0, 2000);
    if (!cleanText) {
      res.status(400).json({ error: 'Text is required for TTS.' });
      return;
    }

    const allowedVoices = new Set(['Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr']);
    const voiceName = allowedVoices.has(voice) ? voice : 'Kore';

    const ttsAi = getTtsClient();
    const response = await withRetry(() =>
      ttsAi.models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: cleanText,
                speechMetadata: {
                  style: String(style).slice(0, 120),
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName },
            },
          },
        },
      })
    );

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      res.status(502).json({ error: 'No audio returned from speech synthesizer.' });
      return;
    }

    res.json({ audioBase64: base64Audio, mimeType: 'audio/wav' });
  } catch (err) {
    const formatted = formatApiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// 8. Audio Transcription via Gemini 3.5 Transcribe
app.post('/api/ai/transcribe', async (req: Request, res: Response) => {
  try {
    const { audioBase64 = '', mimeType = 'audio/webm' } = req.body ?? {};
    if (!audioBase64 || typeof audioBase64 !== 'string') {
      res.status(400).json({ error: 'Base64 audio is required.' });
      return;
    }

    const ai = getAiClient();
    const response = await withRetry(() =>
      ai.models.generateContent({
        model: 'gemini-3.5-transcribe',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: String(mimeType).slice(0, 50),
                data: audioBase64,
              },
            },
            { text: 'Transcribe this spoken English accurately, preserving natural filler words like umm or uh if clearly spoken.' },
          ],
        },
      })
    );

    res.json({ transcript: (response.text ?? '').trim() });
  } catch (err) {
    const formatted = formatApiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SpeakUp server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
