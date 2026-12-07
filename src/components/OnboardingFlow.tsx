import React, { useState } from 'react';
import {
  ArrowRight,
  ArrowLeft,
  Check,
  BookOpen,
  Mic,
  PenTool,
  Headphones,
  Sparkles,
  Mail,
  Lock,
  User as UserIcon,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ASSETS } from '../data/curriculum';
import type { EnglishLevel } from '../types';

const LEVELS: { value: EnglishLevel; desc: string }[] = [
  { value: 'Beginner', desc: 'Starting from everyday words, basic grammar, and simple sentences.' },
  { value: 'Elementary', desc: 'Can read short texts and hold brief familiar conversations.' },
  { value: 'Intermediate', desc: 'Comfortable with daily topics; building fluency and workplace clarity.' },
  { value: 'Upper Intermediate', desc: 'Strong foundation; sharpening interviews, presentations, and nuance.' },
  { value: 'Advanced', desc: 'Mastering persuasive rhetoric, executive writing, and natural accents.' },
];

const GOALS = [
  'Improve daily communication',
  'Speak English confidently',
  'Prepare for interviews',
  'Improve vocabulary',
  'Improve grammar',
  'Improve public speaking',
  'Improve professional communication',
];

const DAILY_TIMES = [
  { mins: 15, label: '15 minutes', note: 'Quick daily consistency' },
  { mins: 30, label: '30 minutes', note: 'Balanced 4-skill routine' },
  { mins: 45, label: '45 minutes', note: 'Accelerated growth' },
  { mins: 60, label: '60 minutes', note: 'Intensive mastery' },
];

const CHALLENGES = [
  'Speaking hesitation',
  'Lack of vocabulary',
  'Grammar mistakes',
  'Poor pronunciation',
  'Difficulty understanding English',
  'Difficulty writing in English',
];

export function OnboardingFlow() {
  const {
    profile,
    signInGoogle,
    signInEmail,
    signUpEmail,
    enterGuestMode,
    completeOnboarding,
  } = useApp();

  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [nameInput, setNameInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  // Onboarding wizard step (1..4) once user is signed in or in guest mode
  const [step, setStep] = useState(1);
  const [level, setLevel] = useState<EnglishLevel>(profile?.level || 'Beginner');
  const [primaryGoal, setPrimaryGoal] = useState(profile?.primaryGoal || GOALS[0]);
  const [dailyMinutes, setDailyMinutes] = useState(profile?.dailyMinutes || 30);
  const [biggestChallenge, setBiggestChallenge] = useState(profile?.biggestChallenge || CHALLENGES[0]);
  const [hindiSupport, setHindiSupport] = useState(profile?.hindiSupport || false);
  const [displayName, setDisplayName] = useState(profile?.displayName || '');
  const [saving, setSaving] = useState(false);

  const handleGoogle = async () => {
    setAuthError('');
    setAuthBusy(true);
    try {
      await signInGoogle();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Google sign-in failed.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!emailInput.trim() || passwordInput.length < 6) {
      setAuthError('Enter a valid email and a password of at least 6 characters.');
      return;
    }
    setAuthBusy(true);
    try {
      if (authMode === 'signup') {
        await signUpEmail(nameInput || 'SpeakUp Learner', emailInput.trim(), passwordInput);
      } else {
        await signInEmail(emailInput.trim(), passwordInput);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('operation-not-allowed')) {
        setAuthError(
          'Email/Password sign-in is not yet enabled in your Firebase Console (Authentication → Sign-in method → Email/Password). Use Google Sign-In for instant cloud sync.'
        );
      } else {
        setAuthError(msg);
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleFinishPlan = async () => {
    setSaving(true);
    try {
      await completeOnboarding({
        displayName: displayName || profile?.displayName || 'SpeakUp Learner',
        level,
        primaryGoal,
        dailyMinutes,
        biggestChallenge,
        hindiSupport,
      });
    } finally {
      setSaving(false);
    }
  };

  // Phase A: Welcome & Authentication
  if (!profile) {
    return (
      <div className="min-h-screen bg-[#F7F8FC] dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 flex flex-col">
        <header className="w-full max-w-6xl mx-auto px-6 py-5 flex items-center justify-between gap-8">
          <span className="font-display text-xl font-extrabold tracking-tight text-[#3157D5] dark:text-[#7B9BFF] whitespace-nowrap shrink-0">
            SpeakUp
          </span>
          <div className="hidden md:flex items-center gap-6 text-sm text-slate-600 dark:text-slate-400">
            <span>Reading</span>
            <span>Writing</span>
            <span>Speaking</span>
            <span>Listening</span>
            <span>AI Coach</span>
          </div>
          <button
            type="button"
            onClick={() => enterGuestMode()}
            className="px-4 py-2 rounded-xl text-sm font-semibold text-[#3157D5] dark:text-[#7B9BFF] hover:bg-[#3157D5]/10 transition-colors whitespace-nowrap shrink-0"
          >
            Explore Preview
          </button>
        </header>

        <main className="flex-1 w-full max-w-6xl mx-auto px-6 py-6 lg:py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Hero Showcase */}
          <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <p className="text-sm font-medium text-[#3157D5] dark:text-[#7B9BFF]">
                Master Your Communication · Beginner to Advanced
              </p>
              <h1
                className="font-display font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.12] max-w-2xl"
                style={{ fontSize: 'clamp(2.1rem, 3.8vw, 3.35rem)', textWrap: 'balance' }}
              >
                Build clear, confident English for every room you walk into.
              </h1>
              <p className="text-base text-slate-600 dark:text-slate-300 max-w-xl leading-relaxed">
                Practice Reading, Writing, Speaking, Listening, Grammar, and Vocabulary in one
                structured daily rhythm—with real AI voice feedback and personalized coaching.
              </p>
            </div>

            <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 aspect-[16/9]">
              <img
                src={ASSETS.onboardingHero}
                alt="Confident professionals practicing English communication in a sunlit studio"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-1">
              {[
                { icon: BookOpen, label: 'Reading', sub: 'WPM & quizzes' },
                { icon: PenTool, label: 'Writing', sub: 'AI grammar polish' },
                { icon: Mic, label: 'Speaking', sub: 'Voice roleplay' },
                { icon: Headphones, label: 'Listening', sub: 'Audio & dictation' },
              ].map((item) => (
                <div
                  key={item.label}
                  className="p-3.5 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800"
                >
                  <item.icon className="w-4 h-4 text-[#3157D5] dark:text-[#7B9BFF] mb-2" />
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{item.label}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{item.sub}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right Auth Card */}
          <div className="lg:col-span-5 flex flex-col justify-center">
            <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
              <div>
                <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                  {authMode === 'login' ? 'Welcome back' : 'Create your profile'}
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  Sync streaks, saved vocabulary, and AI evaluations across devices.
                </p>
              </div>

              <button
                type="button"
                disabled={authBusy}
                onClick={handleGoogle}
                className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-[#3157D5] hover:bg-[#2647B8] text-white font-semibold text-sm flex items-center justify-center gap-2.5 transition-colors disabled:opacity-60"
              >
                <Sparkles className="w-4 h-4" />
                <span>{authBusy ? 'Connecting...' : 'Continue with Google'}</span>
              </button>

              <div className="flex items-center gap-3 text-xs text-slate-400">
                <div className="flex-1 h-px bg-slate-200 dark:bg-slate-800" />
                <span>or use email</span>
                <div className="flex-1 h-px bg-slate-200 dark:bg-slate-800" />
              </div>

              <form onSubmit={handleEmailAuth} className="space-y-4">
                {authMode === 'signup' && (
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-slate-700 dark:text-slate-300">Full Name</span>
                    <div className="relative">
                      <UserIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={nameInput}
                        onChange={(e) => setNameInput(e.target.value)}
                        placeholder="Aarav Mehta"
                        className="w-full min-h-[44px] pl-10 pr-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-[#3157D5]"
                      />
                    </div>
                  </label>
                )}

                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-slate-700 dark:text-slate-300">Email Address</span>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full min-h-[44px] pl-10 pr-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-[#3157D5]"
                    />
                  </div>
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-slate-700 dark:text-slate-300">Password</span>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      required
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      placeholder="At least 6 characters"
                      className="w-full min-h-[44px] pl-10 pr-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-[#3157D5]"
                    />
                  </div>
                </label>

                {authError && (
                  <p className="text-xs text-rose-600 dark:text-rose-400 leading-relaxed" role="alert">
                    {authError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-50"
                >
                  {authMode === 'login' ? 'Sign In with Email' : 'Create Account'}
                </button>
              </form>

              <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode(authMode === 'login' ? 'signup' : 'login');
                    setAuthError('');
                  }}
                  className="font-medium text-[#3157D5] dark:text-[#7B9BFF] hover:underline"
                >
                  {authMode === 'login' ? 'Need an account? Sign up' : 'Already registered? Sign in'}
                </button>
                <button
                  type="button"
                  onClick={() => enterGuestMode(nameInput)}
                  className="text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 font-medium"
                >
                  Continue as Guest
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // Phase B: Personalized 4-Question Learning Plan Wizard
  return (
    <div className="min-h-screen bg-[#F7F8FC] dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#3157D5] dark:text-[#7B9BFF]">
              Personalizing SpeakUp · Step {step} of 4
            </p>
            <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white mt-1">
              {step === 1 && 'What is your current English level?'}
              {step === 2 && 'What is your primary communication goal?'}
              {step === 3 && 'How much time can you dedicate daily?'}
              {step === 4 && 'What is your biggest challenge right now?'}
            </h1>
          </div>
          <span className="font-mono-nums text-sm font-semibold text-slate-500">
            {step * 25}%
          </span>
        </div>

        <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-[#3157D5] transition-all duration-300"
            style={{ width: `${step * 25}%` }}
          />
        </div>

        {step === 1 && (
          <div className="space-y-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                What should we call you?
              </span>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Your first name"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-[#3157D5]"
              />
            </label>

            <div className="space-y-2.5">
              {LEVELS.map((item) => {
                const selected = level === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setLevel(item.value)}
                    className={`w-full text-left p-4 rounded-xl border transition-colors flex items-start justify-between gap-4 ${
                      selected
                        ? 'border-[#3157D5] bg-[#3157D5]/5 dark:bg-[#3157D5]/15'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">{item.value}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{item.desc}</p>
                    </div>
                    {selected && <Check className="w-5 h-5 text-[#3157D5] shrink-0 mt-0.5" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {GOALS.map((g) => {
              const selected = primaryGoal === g;
              return (
                <button
                  key={g}
                  type="button"
                  onClick={() => setPrimaryGoal(g)}
                  className={`min-h-[52px] text-left px-4 py-3.5 rounded-xl border text-sm font-medium transition-colors flex items-center justify-between gap-2 ${
                    selected
                      ? 'border-[#3157D5] bg-[#3157D5]/5 dark:bg-[#3157D5]/15 text-[#3157D5] dark:text-[#7B9BFF]'
                      : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                  }`}
                >
                  <span>{g}</span>
                  {selected && <Check className="w-4 h-4 shrink-0" />}
                </button>
              );
            })}
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {DAILY_TIMES.map((t) => {
                const selected = dailyMinutes === t.mins;
                return (
                  <button
                    key={t.mins}
                    type="button"
                    onClick={() => setDailyMinutes(t.mins)}
                    className={`p-4 rounded-xl border text-left transition-colors flex items-center justify-between ${
                      selected
                        ? 'border-[#3157D5] bg-[#3157D5]/5 dark:bg-[#3157D5]/15'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                    }`}
                  >
                    <div>
                      <p className="text-base font-bold font-mono-nums text-slate-900 dark:text-white">
                        {t.label}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{t.note}</p>
                    </div>
                    {selected && <Check className="w-5 h-5 text-[#3157D5]" />}
                  </button>
                );
              })}
            </div>

            <label className="flex items-center justify-between p-4 rounded-xl border border-slate-200 dark:border-slate-800 cursor-pointer">
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  Enable Hindi Explanations
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Show optional Hindi meanings in Vocabulary and beginner tips in AI Coach.
                </p>
              </div>
              <input
                type="checkbox"
                checked={hindiSupport}
                onChange={(e) => setHindiSupport(e.target.checked)}
                className="w-5 h-5 accent-[#3157D5] rounded"
              />
            </label>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {CHALLENGES.map((c) => {
                const selected = biggestChallenge === c;
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setBiggestChallenge(c)}
                    className={`min-h-[52px] text-left px-4 py-3.5 rounded-xl border text-sm font-medium transition-colors flex items-center justify-between gap-2 ${
                      selected
                        ? 'border-[#3157D5] bg-[#3157D5]/5 dark:bg-[#3157D5]/15 text-[#3157D5] dark:text-[#7B9BFF]'
                        : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                    }`}
                  >
                    <span>{c}</span>
                    {selected && <Check className="w-4 h-4 shrink-0" />}
                  </button>
                );
              })}
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 space-y-1">
              <p className="font-semibold text-slate-900 dark:text-white text-sm">
                Your Personalized Learning Plan Preview
              </p>
              <p>
                Level: <span className="font-semibold">{level}</span> · Daily target:{' '}
                <span className="font-semibold font-mono-nums">{dailyMinutes} min</span> · Focus:{' '}
                <span className="font-semibold">{primaryGoal}</span>
              </p>
              <p>
                We will prioritize exercises that directly address <span className="font-semibold">{biggestChallenge.toLowerCase()}</span>.
              </p>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            disabled={step === 1}
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            className="min-h-[44px] px-4 py-2 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 flex items-center gap-1.5 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          {step < 4 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s + 1)}
              className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#3157D5] hover:bg-[#2647B8] text-white text-sm font-semibold flex items-center gap-2 transition-colors"
            >
              <span>Continue</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={saving}
              onClick={handleFinishPlan}
              className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#3157D5] hover:bg-[#2647B8] text-white text-sm font-semibold flex items-center gap-2 transition-colors disabled:opacity-60"
            >
              <span>{saving ? 'Building Plan...' : 'Start Learning Journey'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
