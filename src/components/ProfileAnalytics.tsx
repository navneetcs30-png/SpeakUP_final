import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  AreaChart,
  Area,
  CartesianGrid,
} from 'recharts';
import {
  Sun,
  Moon,
  Bell,
  LogOut,
  Award,
  Download,
  Bookmark,
  Sparkles,
  Flame,
  Quote,
  Printer,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { READING_PASSAGES, DAILY_QUOTES } from '../data/curriculum';

export function ProfileAnalytics() {
  const {
    profile,
    firebaseUser,
    isGuestMode,
    vocabulary,
    sessions,
    dailyHistory,
    offlineLessonIds,
    updateSettings,
    toggleSaveQuote,
    signInGoogle,
    logout,
    navigateToSkill,
    showToast,
  } = useApp();

  const [reportPeriod, setReportPeriod] = useState<'weekly' | 'monthly'>('weekly');
  const [certOpen, setCertOpen] = useState(false);

  const skillData = useMemo(() => {
    if (!profile) return [];
    return [
      { skill: 'Reading', score: profile.skillScores.reading },
      { skill: 'Writing', score: profile.skillScores.writing },
      { skill: 'Speaking', score: profile.skillScores.speaking },
      { skill: 'Listening', score: profile.skillScores.listening },
      { skill: 'Grammar', score: profile.skillScores.grammar },
      { skill: 'Vocab', score: profile.skillScores.vocabulary },
    ];
  }, [profile]);

  const weeklyTrend = useMemo(() => {
    const days: { label: string; minutes: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const label = d.toLocaleDateString('en-US', { weekday: 'short' });
      const found = dailyHistory.find((h) => h.date === iso);
      days.push({ label, minutes: found?.minutesLogged || 0 });
    }
    return days;
  }, [dailyHistory]);

  const monthlyTrend = useMemo(() => {
    const buckets: { label: string; minutes: number; activeDays: number }[] = [
      { label: 'Week 1', minutes: 0, activeDays: 0 },
      { label: 'Week 2', minutes: 0, activeDays: 0 },
      { label: 'Week 3', minutes: 0, activeDays: 0 },
      { label: 'This Week', minutes: 0, activeDays: 0 },
    ];
    for (let i = 27; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const found = dailyHistory.find((h) => h.date === iso);
      const bucketIdx = Math.min(3, Math.floor((27 - i) / 7));
      const mins = found?.minutesLogged || 0;
      buckets[bucketIdx].minutes += mins;
      if (mins > 0) buckets[bucketIdx].activeDays += 1;
    }
    return buckets;
  }, [dailyHistory]);

  const activeTrendData = reportPeriod === 'weekly' ? weeklyTrend : monthlyTrend;
  const periodMinutesTotal = activeTrendData.reduce((acc, item) => acc + item.minutes, 0);

  if (!profile) return null;

  const savedQuoteObjects = DAILY_QUOTES.filter((q) => profile.savedQuotes.includes(q.id));

  const sortedSkills = [...skillData].sort((a, b) => b.score - a.score);
  const strongest = sortedSkills[0];
  const focusArea = sortedSkills[sortedSkills.length - 1];

  const handleToggleReminders = async () => {
    const next = !profile.remindersEnabled;
    if (next && typeof window !== 'undefined' && 'Notification' in window) {
      try {
        await Notification.requestPermission();
      } catch {
        // Ignore if blocked in iframe
      }
    }
    await updateSettings({ remindersEnabled: next });
    showToast(next ? `Daily reminder set for ${profile.reminderTime}.` : 'Daily reminders paused.');
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Header & Profile Identity */}
      <section className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          {profile.photoURL ? (
            <img
              src={profile.photoURL}
              alt={profile.displayName}
              referrerPolicy="no-referrer"
              className="w-16 h-16 rounded-2xl object-cover border border-slate-200 dark:border-slate-700"
            />
          ) : (
            <div className="w-16 h-16 rounded-2xl bg-[#3157D5] text-white font-display font-bold text-2xl flex items-center justify-center">
              {profile.displayName.charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <p className="text-xs text-slate-500">
              {profile.level} · {isGuestMode ? 'Local Preview Mode' : firebaseUser?.email}
            </p>
            <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              {profile.displayName}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Goal: {profile.primaryGoal} · Challenge: {profile.biggestChallenge}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isGuestMode && (
            <button
              type="button"
              onClick={() => void signInGoogle()}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-[#3157D5] text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Sync with Google</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => void logout()}
            className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </section>

      {/* Overall Score & KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
          <p className="text-xs text-slate-500">Overall Communication Score</p>
          <p className="font-display text-3xl font-extrabold font-mono-nums text-[#3157D5] dark:text-[#7B9BFF] mt-1">
            {profile.overallScore}<span className="text-sm font-normal text-slate-400">/100</span>
          </p>
        </div>
        <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
          <p className="text-xs text-slate-500">Weekly Streak</p>
          <p className="font-display text-3xl font-extrabold font-mono-nums text-slate-900 dark:text-white mt-1 flex items-center gap-1.5">
            <Flame className="w-6 h-6 text-amber-500" />
            <span>{profile.streakDays}d</span>
          </p>
        </div>
        <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
          <p className="text-xs text-slate-500">Total Practice Time</p>
          <p className="font-display text-3xl font-extrabold font-mono-nums text-slate-900 dark:text-white mt-1">
            {profile.totalPracticeMinutes}<span className="text-sm font-normal text-slate-400"> min</span>
          </p>
        </div>
        <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
          <p className="text-xs text-slate-500">Vocabulary Learned</p>
          <p className="font-display text-3xl font-extrabold font-mono-nums text-[#19B89A] mt-1">
            {vocabulary.length}
          </p>
        </div>
      </section>

      {/* Charts: Skill Performance & Weekly Practice Minutes */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Skill-Wise Mastery Breakdown
            </h2>
            <p className="text-xs text-slate-500">
              Strongest: <span className="font-semibold text-[#19B89A]">{strongest?.skill} ({strongest?.score}%)</span> ·
              Priority focus: <span className="font-semibold text-[#3157D5] dark:text-[#7B9BFF]">{focusArea?.skill} ({focusArea?.score}%)</span>
            </p>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={skillData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.15} />
                <XAxis dataKey="skill" tick={{ fontSize: 12 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="score" fill="#3157D5" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                {reportPeriod === 'weekly' ? 'Weekly Report' : 'Monthly Report'}
              </h2>
              <p className="text-xs text-slate-500">
                <span className="font-mono-nums font-semibold text-slate-800 dark:text-slate-200">
                  {periodMinutesTotal} min
                </span>{' '}
                logged · Target {profile.dailyMinutes} min/day
              </p>
            </div>
            <div className="flex items-center gap-1 p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
              {(['weekly', 'monthly'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setReportPeriod(p)}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold capitalize transition-colors ${
                    reportPeriod === p
                      ? 'bg-white dark:bg-slate-900 text-[#3157D5] dark:text-[#7B9BFF]'
                      : 'text-slate-500'
                  }`}
                >
                  {p === 'weekly' ? '7D' : '30D'}
                </button>
              ))}
            </div>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={activeTrendData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.15} />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="minutes"
                  stroke="#19B89A"
                  fill="#19B89A"
                  fillOpacity={0.2}
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Personalized Recommendation + Badges + Settings */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-6">
          {/* Personalized Recommendation */}
          <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-3">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Personalized Growth Recommendation
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Your <span className="font-semibold text-slate-900 dark:text-white">{focusArea?.skill}</span> score ({focusArea?.score}%) currently offers the highest lift toward your overall communication score. Spend 10 focused minutes in{' '}
              {focusArea?.skill} today to directly address "{profile.biggestChallenge.toLowerCase()}".
            </p>
            <button
              type="button"
              onClick={() => {
                const target = focusArea?.skill.toLowerCase();
                if (target === 'reading' || target === 'writing' || target === 'speaking' || target === 'listening' || target === 'grammar') {
                  navigateToSkill(target);
                } else {
                  navigateToSkill('speaking');
                }
              }}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-[#3157D5] text-white text-xs font-semibold"
            >
              Practice {focusArea?.skill} Now
            </button>
          </div>

          {/* Achievements & Certificates */}
          <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Achievements & Level Certificate
              </h2>
              <button
                type="button"
                onClick={() => setCertOpen(true)}
                className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#7957D5]/12 text-[#5B3BB5] dark:text-[#C4B5FD] text-xs font-semibold hover:bg-[#7957D5]/20 transition-colors"
              >
                View Proficiency Certificate
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {profile.badges.map((badge) => (
                <button
                  key={badge}
                  type="button"
                  onClick={() => setCertOpen(true)}
                  className="text-left p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#7957D5] flex items-center gap-2.5 transition-colors"
                >
                  <Award className="w-5 h-5 text-[#7957D5] shrink-0" />
                  <span className="text-xs font-semibold text-slate-900 dark:text-white">
                    {badge}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Recent Sessions History */}
          <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-3">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Recent Activity & AI Feedback
            </h2>
            {sessions.length === 0 ? (
              <p className="text-sm text-slate-500">
                Complete any Reading, Writing, Speaking, Listening, or Grammar activity to see detailed reports here.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {sessions.slice(0, 8).map((s) => (
                  <div key={s.id} className="py-3 flex items-start justify-between gap-4">
                    <div className="space-y-0.5">
                      <p className="text-xs text-slate-500 capitalize">
                        {s.module} · {s.level} · {new Date(s.createdAtIso).toLocaleDateString()}
                      </p>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">{s.title}</p>
                      <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                        {s.aiFeedbackSummary}
                      </p>
                    </div>
                    <span className="font-mono-nums text-sm font-bold text-[#3157D5] dark:text-[#7B9BFF] shrink-0">
                      {s.score}/100
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Settings, Theme, Reminders, Saved & Offline */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Preferences & Accessibility
            </h2>

            <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800">
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">Appearance</p>
                <p className="text-xs text-slate-500">Switch between Light and Dark theme</p>
              </div>
              <button
                type="button"
                onClick={() => updateSettings({ theme: profile.theme === 'dark' ? 'light' : 'dark' })}
                className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold inline-flex items-center gap-2"
              >
                {profile.theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                <span>{profile.theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
              </button>
            </div>

            <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800">
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">Hindi Explanations</p>
                <p className="text-xs text-slate-500">Show Hindi guidance in AI Coach & Writing</p>
              </div>
              <input
                type="checkbox"
                checked={profile.hindiSupport}
                onChange={(e) => updateSettings({ hindiSupport: e.target.checked })}
                className="w-5 h-5 accent-[#3157D5]"
              />
            </div>

            <div className="space-y-2 py-2 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">Daily Study Reminder</p>
                  <p className="text-xs text-slate-500">Stay consistent at your preferred hour</p>
                </div>
                <button
                  type="button"
                  onClick={handleToggleReminders}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 ${
                    profile.remindersEnabled
                      ? 'bg-[#19B89A]/15 text-[#0F766E] dark:text-[#34D399]'
                      : 'border border-slate-200 dark:border-slate-700 text-slate-500'
                  }`}
                >
                  <Bell className="w-3.5 h-3.5" />
                  <span>{profile.remindersEnabled ? 'Active' : 'Paused'}</span>
                </button>
              </div>
              <input
                type="time"
                value={profile.reminderTime}
                onChange={(e) => updateSettings({ reminderTime: e.target.value })}
                className="px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-mono-nums"
              />
            </div>

            <button
              type="button"
              onClick={() => updateSettings({ onboardingComplete: false })}
              className="text-xs font-semibold text-[#3157D5] dark:text-[#7B9BFF] hover:underline"
            >
              Update Learning Goals & Level Plan
            </button>
          </div>

          {/* Bookmarks & Offline Saved Lessons */}
          <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Saved & Offline Lessons
            </h2>
            <div className="space-y-2 text-xs">
              <p className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Bookmark className="w-3.5 h-3.5 text-[#3157D5]" />
                <span>Bookmarked Lessons ({profile.bookmarks.length})</span>
              </p>
              <p className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 pt-2">
                <Download className="w-3.5 h-3.5 text-[#19B89A]" />
                <span>Downloaded for Offline Reading ({offlineLessonIds.length})</span>
              </p>
              {offlineLessonIds.length > 0 && (
                <ul className="list-disc pl-5 text-slate-500 space-y-1 pt-1">
                  {offlineLessonIds.map((id) => {
                    const p = READING_PASSAGES.find((x) => x.id === id);
                    return <li key={id}>{p ? p.title : id}</li>;
                  })}
                </ul>
              )}
            </div>
          </div>

          {/* Saved Quotes History */}
          <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Quote className="w-4 h-4 text-[#7957D5]" />
                <span>Saved Quotes ({savedQuoteObjects.length})</span>
              </h2>
            </div>
            {savedQuoteObjects.length === 0 ? (
              <p className="text-xs text-slate-500 leading-relaxed">
                Save inspiring quotes from your Home dashboard to revisit their daily communication lessons anytime.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {savedQuoteObjects.map((q) => (
                  <div key={q.id} className="py-3 space-y-1">
                    <p className="text-sm font-medium text-slate-900 dark:text-white leading-snug">
                      “{q.quote}”
                    </p>
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>— {q.author} · {q.category}</span>
                      <button
                        type="button"
                        onClick={() => void toggleSaveQuote(q.id)}
                        className="text-rose-500 hover:underline font-medium"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Printable Proficiency Certificate Modal */}
      {certOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="SpeakUp Level Certificate"
        >
          <div className="w-full max-w-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100 dark:border-slate-800">
              <span className="text-xs font-semibold text-slate-500">
                SpeakUp Official Progress Certificate
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#3157D5] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print / Save PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCertOpen(false)}
                  aria-label="Close certificate"
                  className="min-w-[36px] min-h-[36px] rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-500"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-8 sm:p-10 text-center space-y-5 bg-linear-to-b from-slate-50 to-white dark:from-slate-900 dark:to-[#111827]">
              <div className="w-12 h-12 rounded-2xl bg-[#3157D5]/12 text-[#3157D5] dark:text-[#7B9BFF] flex items-center justify-center mx-auto">
                <Award className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <p className="text-xs uppercase tracking-[0.2em] text-slate-500 font-semibold">
                  SpeakUp Communication Academy
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                  Certificate of Proficiency
                </h3>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                This certifies that
              </p>
              <p className="font-display text-2xl font-bold text-[#3157D5] dark:text-[#7B9BFF]">
                {profile.displayName}
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto leading-relaxed">
                has achieved <span className="font-bold text-slate-900 dark:text-white">{profile.level}</span> standing in English Communication across Reading, Writing, Speaking, Listening, Grammar, and Vocabulary.
              </p>

              <div className="grid grid-cols-3 gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                <div>
                  <p className="text-xs text-slate-500">Overall Score</p>
                  <p className="font-mono-nums text-lg font-bold text-slate-900 dark:text-white">
                    {profile.overallScore}/100
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Practice Logged</p>
                  <p className="font-mono-nums text-lg font-bold text-slate-900 dark:text-white">
                    {profile.totalPracticeMinutes} min
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Issued Date</p>
                  <p className="font-mono-nums text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                    {new Date().toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
