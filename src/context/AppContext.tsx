import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  auth,
  createDefaultProfile,
  createUserProfileDoc,
  fetchUserProfile,
  updateUserSettingsDoc,
  updateUserProgressDoc,
  loadUserVocabulary,
  saveUserVocabWord,
  deleteUserVocabWord,
  loadPracticeSessions,
  logPracticeSessionDoc,
  loadJournalEntries,
  saveJournalEntryDoc,
  deleteJournalEntryDoc,
  loadDailyProgress,
  upsertTodayProgressDoc,
  getTodayIso,
  signInWithGooglePopup,
  signInEmailPassword,
  signUpEmailPassword,
  signOutUser,
  sanitizeId,
} from '../lib/firebase';
import { LEVEL_ORDER } from '../data/curriculum';
import type {
  UserProfile,
  UserVocabItem,
  PracticeSession,
  JournalEntry,
  DailyProgress,
  NavTab,
  LearnSubModule,
  VocabWord,
  EnglishLevel,
  DailyPlanMinutes,
} from '../types';

const GUEST_STORAGE_KEY = 'speakup_guest_state_v1';
const OFFLINE_LESSONS_KEY = 'speakup_offline_lessons_v1';

interface AppContextValue {
  firebaseUser: User | null;
  authReady: boolean;
  isGuestMode: boolean;
  profile: UserProfile | null;
  vocabulary: UserVocabItem[];
  sessions: PracticeSession[];
  journal: JournalEntry[];
  dailyHistory: DailyProgress[];
  todayProgress: DailyProgress;
  offlineLessonIds: string[];
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  learnModule: LearnSubModule;
  setLearnModule: (mod: LearnSubModule) => void;
  coachOpen: boolean;
  setCoachOpen: (open: boolean) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  navigateToSkill: (mod: LearnSubModule) => void;
  signInGoogle: () => Promise<void>;
  signInEmail: (email: string, password: string) => Promise<void>;
  signUpEmail: (name: string, email: string, password: string) => Promise<void>;
  enterGuestMode: (name?: string) => void;
  logout: () => Promise<void>;
  completeOnboarding: (answers: {
    displayName?: string;
    level: EnglishLevel;
    primaryGoal: string;
    dailyMinutes: number;
    biggestChallenge: string;
    hindiSupport: boolean;
  }) => Promise<void>;
  updateSettings: (patch: Partial<UserProfile>) => Promise<void>;
  updateDailyPlan: (plan: DailyPlanMinutes) => Promise<void>;
  addWordToVocabulary: (word: VocabWord, collectionName?: string) => Promise<void>;
  reviewVocabWord: (wordId: string, quality: 'again' | 'good' | 'easy') => Promise<void>;
  removeVocabWord: (wordId: string) => Promise<void>;
  recordSession: (params: {
    module: PracticeSession['module'];
    title: string;
    level: string;
    score: number;
    durationMinutes: number;
    aiFeedbackSummary: string;
    lessonId?: string;
    unlockNextLevel?: boolean;
  }) => Promise<void>;
  toggleSaveQuote: (quoteId: string) => Promise<void>;
  toggleBookmark: (itemId: string) => Promise<void>;
  toggleOfflineLesson: (lessonId: string) => void;
  addJournalEntry: (entry: { title: string; content: string; mood: string; tags: string[] }) => Promise<void>;
  removeJournalEntry: (entryId: string) => Promise<void>;
  toggleDailyTask: (task: 'vocabDone' | 'readingDone' | 'writingDone' | 'speakingDone' | 'listeningDone') => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

function buildDefaultPlan(dailyMinutes: number): DailyPlanMinutes {
  if (dailyMinutes <= 15) return { vocab: 3, reading: 3, writing: 3, speaking: 4, listening: 2 };
  if (dailyMinutes <= 30) return { vocab: 5, reading: 5, writing: 5, speaking: 10, listening: 5 };
  if (dailyMinutes <= 45) return { vocab: 8, reading: 10, writing: 8, speaking: 12, listening: 7 };
  return { vocab: 10, reading: 12, writing: 12, speaking: 16, listening: 10 };
}

function emptyTodayProgress(uid: string): DailyProgress {
  return {
    userId: uid,
    date: getTodayIso(),
    vocabDone: false,
    readingDone: false,
    writingDone: false,
    speakingDone: false,
    listeningDone: false,
    minutesLogged: 0,
  };
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isGuestMode, setIsGuestMode] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [vocabulary, setVocabulary] = useState<UserVocabItem[]>([]);
  const [sessions, setSessions] = useState<PracticeSession[]>([]);
  const [journal, setJournal] = useState<JournalEntry[]>([]);
  const [dailyHistory, setDailyHistory] = useState<DailyProgress[]>([]);
  const [offlineLessonIds, setOfflineLessonIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(OFFLINE_LESSONS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [learnModule, setLearnModule] = useState<LearnSubModule>('reading');
  const [coachOpen, setCoachOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 3200);
    return () => clearTimeout(t);
  }, [toastMessage]);

  // Sync Tailwind v4 dark class
  useEffect(() => {
    const isDark = profile?.theme === 'dark';
    document.documentElement.classList.toggle('dark', Boolean(isDark));
  }, [profile?.theme]);

  // Persist guest mode locally
  const persistGuest = useCallback(
    (
      nextProfile: UserProfile | null,
      nextVocab: UserVocabItem[],
      nextSessions: PracticeSession[],
      nextJournal: JournalEntry[],
      nextDaily: DailyProgress[]
    ) => {
      if (!isGuestMode) return;
      try {
        localStorage.setItem(
          GUEST_STORAGE_KEY,
          JSON.stringify({
            profile: nextProfile,
            vocabulary: nextVocab,
            sessions: nextSessions,
            journal: nextJournal,
            dailyHistory: nextDaily,
          })
        );
      } catch {
        // Ignore storage quota issues
      }
    },
    [isGuestMode]
  );

  // Firebase Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        setIsGuestMode(false);
        try {
          let existingProfile = await fetchUserProfile(user.uid);
          if (!existingProfile) {
            const fresh = createDefaultProfile(user);
            if (user.emailVerified) {
              await createUserProfileDoc(fresh);
            }
            existingProfile = fresh;
          }
          setProfile(existingProfile);
          const [v, s, j, d] = await Promise.all([
            loadUserVocabulary(user.uid).catch(() => []),
            loadPracticeSessions(user.uid).catch(() => []),
            loadJournalEntries(user.uid).catch(() => []),
            loadDailyProgress(user.uid).catch(() => []),
          ]);
          setVocabulary(v);
          setSessions(s);
          setJournal(j);
          setDailyHistory(d);
        } catch (err) {
          console.error('Failed to load learner data:', err);
          setProfile(createDefaultProfile(user));
        }
      } else {
        // Check if saved guest session exists
        try {
          const raw = localStorage.getItem(GUEST_STORAGE_KEY);
          if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed?.profile) {
              setIsGuestMode(true);
              setProfile(parsed.profile);
              setVocabulary(parsed.vocabulary || []);
              setSessions(parsed.sessions || []);
              setJournal(parsed.journal || []);
              setDailyHistory(parsed.dailyHistory || []);
            } else {
              setProfile(null);
            }
          } else {
            setProfile(null);
          }
        } catch {
          setProfile(null);
        }
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const canWriteCloud = Boolean(firebaseUser && firebaseUser.emailVerified && !isGuestMode);

  const todayProgress = useMemo(() => {
    const today = getTodayIso();
    const found = dailyHistory.find((d) => d.date === today);
    return found || emptyTodayProgress(profile?.uid || 'guest');
  }, [dailyHistory, profile?.uid]);

  const navigateToSkill = useCallback((mod: LearnSubModule) => {
    setLearnModule(mod);
    setActiveTab('learn');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const signInGoogle = useCallback(async () => {
    await signInWithGooglePopup();
    showToast('Signed in with Google.');
  }, [showToast]);

  const signInEmail = useCallback(
    async (email: string, password: string) => {
      await signInEmailPassword(email, password);
      showToast('Signed in successfully.');
    },
    [showToast]
  );

  const signUpEmail = useCallback(
    async (name: string, email: string, password: string) => {
      await signUpEmailPassword(name, email, password);
      showToast('Account created. Please check your inbox to verify your email for cloud sync.');
    },
    [showToast]
  );

  const enterGuestMode = useCallback(
    (name?: string) => {
      const guestProfile = createDefaultProfile({
        uid: 'guest_learner',
        displayName: name?.trim() || 'Guest Learner',
        email: 'guest@speakup.local',
      });
      setIsGuestMode(true);
      setProfile(guestProfile);
      setVocabulary([]);
      setSessions([]);
      setJournal([]);
      setDailyHistory([emptyTodayProgress('guest_learner')]);
      localStorage.setItem(
        GUEST_STORAGE_KEY,
        JSON.stringify({
          profile: guestProfile,
          vocabulary: [],
          sessions: [],
          journal: [],
          dailyHistory: [emptyTodayProgress('guest_learner')],
        })
      );
      showToast('Started SpeakUp preview session.');
    },
    [showToast]
  );

  const logout = useCallback(async () => {
    if (firebaseUser) {
      await signOutUser();
    }
    localStorage.removeItem(GUEST_STORAGE_KEY);
    setIsGuestMode(false);
    setProfile(null);
    setVocabulary([]);
    setSessions([]);
    setJournal([]);
    setDailyHistory([]);
    setActiveTab('home');
    showToast('Signed out.');
  }, [firebaseUser, showToast]);

  const completeOnboarding = useCallback(
    async (answers: {
      displayName?: string;
      level: EnglishLevel;
      primaryGoal: string;
      dailyMinutes: number;
      biggestChallenge: string;
      hindiSupport: boolean;
    }) => {
      if (!profile) return;
      const plan = buildDefaultPlan(answers.dailyMinutes);
      const next: UserProfile = {
        ...profile,
        displayName: answers.displayName?.trim() || profile.displayName,
        level: answers.level,
        primaryGoal: answers.primaryGoal,
        dailyMinutes: answers.dailyMinutes,
        biggestChallenge: answers.biggestChallenge,
        hindiSupport: answers.hindiSupport,
        dailyPlanMinutes: plan,
        onboardingComplete: true,
      };
      setProfile(next);
      if (canWriteCloud && firebaseUser) {
        await updateUserSettingsDoc(firebaseUser.uid, {
          displayName: next.displayName,
          level: next.level,
          primaryGoal: next.primaryGoal,
          dailyMinutes: next.dailyMinutes,
          biggestChallenge: next.biggestChallenge,
          hindiSupport: next.hindiSupport,
          dailyPlanMinutes: next.dailyPlanMinutes,
          onboardingComplete: true,
        });
      } else {
        persistGuest(next, vocabulary, sessions, journal, dailyHistory);
      }
      showToast('Your personalized SpeakUp plan is ready.');
    },
    [profile, canWriteCloud, firebaseUser, persistGuest, vocabulary, sessions, journal, dailyHistory, showToast]
  );

  const updateSettings = useCallback(
    async (patch: Partial<UserProfile>) => {
      if (!profile) return;
      const next = { ...profile, ...patch };
      setProfile(next);
      if (canWriteCloud && firebaseUser) {
        const settingsKeys = [
          'displayName',
          'photoURL',
          'level',
          'primaryGoal',
          'dailyMinutes',
          'biggestChallenge',
          'onboardingComplete',
          'hindiSupport',
          'theme',
          'dailyPlanMinutes',
          'remindersEnabled',
          'reminderTime',
        ] as const;
        const cleanPatch: Record<string, unknown> = {};
        for (const k of settingsKeys) {
          if (k in patch) cleanPatch[k] = patch[k];
        }
        if (Object.keys(cleanPatch).length > 0) {
          await updateUserSettingsDoc(firebaseUser.uid, cleanPatch);
        }
      } else {
        persistGuest(next, vocabulary, sessions, journal, dailyHistory);
      }
    },
    [profile, canWriteCloud, firebaseUser, persistGuest, vocabulary, sessions, journal, dailyHistory]
  );

  const updateDailyPlan = useCallback(
    async (plan: DailyPlanMinutes) => {
      const total = plan.vocab + plan.reading + plan.writing + plan.speaking + plan.listening;
      await updateSettings({ dailyPlanMinutes: plan, dailyMinutes: Math.max(10, total) });
      showToast('Daily learning schedule updated.');
    },
    [updateSettings, showToast]
  );

  const addWordToVocabulary = useCallback(
    async (word: VocabWord, collectionName = 'My Favorites') => {
      if (!profile) return;
      const wordId = sanitizeId(word.word.toLowerCase());
      const nextReview = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
      const newItem: UserVocabItem = {
        id: wordId,
        userId: profile.uid,
        word: word.word,
        ipa: word.ipa,
        meaning: word.meaning,
        hindiMeaning: word.hindiMeaning,
        partOfSpeech: word.partOfSpeech,
        category: word.category,
        difficulty: word.difficulty,
        example: word.examples[0] || word.commonUsage,
        collectionName,
        status: 'learning',
        repetitionCount: 0,
        intervalDays: 1,
        nextReviewAt: nextReview,
      };
      const nextVocab = [newItem, ...vocabulary.filter((v) => v.id !== wordId)];
      setVocabulary(nextVocab);
      if (canWriteCloud && firebaseUser) {
        const { id: _ignored, ...payload } = newItem;
        await saveUserVocabWord(firebaseUser.uid, payload);
      } else {
        persistGuest(profile, nextVocab, sessions, journal, dailyHistory);
      }
      showToast(`Added "${word.word}" to ${collectionName}.`);
    },
    [profile, vocabulary, canWriteCloud, firebaseUser, persistGuest, sessions, journal, dailyHistory, showToast]
  );

  const reviewVocabWord = useCallback(
    async (wordId: string, quality: 'again' | 'good' | 'easy') => {
      if (!profile) return;
      const item = vocabulary.find((v) => v.id === wordId);
      if (!item) return;
      let nextInterval = 1;
      let nextCount = item.repetitionCount;
      let nextStatus: UserVocabItem['status'] = 'learning';
      if (quality === 'again') {
        nextInterval = 1;
        nextCount = Math.max(0, nextCount);
        nextStatus = 'learning';
      } else if (quality === 'good') {
        nextCount += 1;
        nextInterval = nextCount === 1 ? 1 : nextCount === 2 ? 3 : Math.min(30, item.intervalDays * 2);
        nextStatus = nextCount >= 3 ? 'mastered' : 'reviewing';
      } else {
        nextCount += 2;
        nextInterval = Math.min(60, Math.max(4, item.intervalDays * 3));
        nextStatus = 'mastered';
      }
      const nextReviewAt = new Date(Date.now() + nextInterval * 86400000).toISOString();
      const updated: UserVocabItem = {
        ...item,
        repetitionCount: nextCount,
        intervalDays: nextInterval,
        status: nextStatus,
        nextReviewAt,
      };
      const nextVocab = vocabulary.map((v) => (v.id === wordId ? updated : v));
      setVocabulary(nextVocab);
      if (canWriteCloud && firebaseUser) {
        const { id: _ignored, ...payload } = updated;
        await saveUserVocabWord(firebaseUser.uid, payload);
      } else {
        persistGuest(profile, nextVocab, sessions, journal, dailyHistory);
      }
      showToast(
        quality === 'again'
          ? `"${item.word}" scheduled again for tomorrow.`
          : `"${item.word}" next review in ${nextInterval} day${nextInterval > 1 ? 's' : ''}.`
      );
    },
    [profile, vocabulary, canWriteCloud, firebaseUser, persistGuest, sessions, journal, dailyHistory, showToast]
  );

  const removeVocabWord = useCallback(
    async (wordId: string) => {
      if (!profile) return;
      const nextVocab = vocabulary.filter((v) => v.id !== wordId);
      setVocabulary(nextVocab);
      if (canWriteCloud && firebaseUser) {
        await deleteUserVocabWord(firebaseUser.uid, wordId);
      } else {
        persistGuest(profile, nextVocab, sessions, journal, dailyHistory);
      }
      showToast('Removed word from My Vocabulary.');
    },
    [profile, vocabulary, canWriteCloud, firebaseUser, persistGuest, sessions, journal, dailyHistory, showToast]
  );

  const toggleDailyTask = useCallback(
    async (task: 'vocabDone' | 'readingDone' | 'writingDone' | 'speakingDone' | 'listeningDone') => {
      if (!profile) return;
      const today = getTodayIso();
      const current = dailyHistory.find((d) => d.date === today) || emptyTodayProgress(profile.uid);
      const updated: DailyProgress = {
        ...current,
        [task]: !current[task],
        minutesLogged: current.minutesLogged + (current[task] ? 0 : 5),
      };
      const nextDaily = [updated, ...dailyHistory.filter((d) => d.date !== today)];
      setDailyHistory(nextDaily);
      if (canWriteCloud && firebaseUser) {
        await upsertTodayProgressDoc(firebaseUser.uid, updated);
      } else {
        persistGuest(profile, vocabulary, sessions, journal, nextDaily);
      }
    },
    [profile, dailyHistory, canWriteCloud, firebaseUser, persistGuest, vocabulary, sessions, journal]
  );

  const recordSession = useCallback(
    async (params: {
      module: PracticeSession['module'];
      title: string;
      level: string;
      score: number;
      durationMinutes: number;
      aiFeedbackSummary: string;
      lessonId?: string;
      unlockNextLevel?: boolean;
    }) => {
      if (!profile) return;
      const today = getTodayIso();
      const score = Math.max(0, Math.min(100, Math.round(params.score)));
      const newSession: PracticeSession = {
        id: `sess_${Date.now()}`,
        userId: profile.uid,
        module: params.module,
        title: params.title,
        level: params.level,
        score,
        durationMinutes: params.durationMinutes,
        aiFeedbackSummary: params.aiFeedbackSummary,
        createdAtIso: new Date().toISOString(),
      };

      const nextScores = { ...profile.skillScores };
      if (params.module !== 'assessment') {
        const currentVal = nextScores[params.module];
        nextScores[params.module] = Math.round(currentVal * 0.65 + score * 0.35);
      }
      const avgOverall = Math.round(
        (nextScores.reading +
          nextScores.writing +
          nextScores.speaking +
          nextScores.listening +
          nextScores.grammar +
          nextScores.vocabulary) /
          6
      );

      let nextLevel = profile.level;
      const nextBadges = [...profile.badges];
      if (params.unlockNextLevel) {
        const idx = LEVEL_ORDER.indexOf(profile.level);
        if (idx >= 0 && idx < LEVEL_ORDER.length - 1) {
          nextLevel = LEVEL_ORDER[idx + 1];
          const badgeName = `${nextLevel} Unlocked`;
          if (!nextBadges.includes(badgeName)) nextBadges.push(badgeName);
        }
      }
      if (params.module === 'speaking' && !nextBadges.includes('Confident Speaker')) {
        nextBadges.push('Confident Speaker');
      }
      if (params.module === 'writing' && !nextBadges.includes('Clear Writer')) {
        nextBadges.push('Clear Writer');
      }

      const nextLessons =
        params.lessonId && !profile.completedLessons.includes(params.lessonId)
          ? [...profile.completedLessons, params.lessonId]
          : profile.completedLessons;

      const streakIncrement = profile.lastActiveDate !== today ? 1 : 0;
      const nextProfile: UserProfile = {
        ...profile,
        level: nextLevel,
        skillScores: nextScores,
        overallScore: avgOverall,
        totalPracticeMinutes: profile.totalPracticeMinutes + params.durationMinutes,
        streakDays: Math.max(1, profile.streakDays + streakIncrement),
        lastActiveDate: today,
        completedLessons: nextLessons,
        badges: nextBadges,
      };

      const currentDaily = dailyHistory.find((d) => d.date === today) || emptyTodayProgress(profile.uid);
      const updatedDaily: DailyProgress = {
        ...currentDaily,
        minutesLogged: currentDaily.minutesLogged + params.durationMinutes,
        readingDone: currentDaily.readingDone || params.module === 'reading',
        writingDone: currentDaily.writingDone || params.module === 'writing',
        speakingDone: currentDaily.speakingDone || params.module === 'speaking',
        listeningDone: currentDaily.listeningDone || params.module === 'listening',
        vocabDone: currentDaily.vocabDone || params.module === 'vocabulary',
      };

      const nextSessions = [newSession, ...sessions].slice(0, 50);
      const nextDailyHistory = [updatedDaily, ...dailyHistory.filter((d) => d.date !== today)];

      setProfile(nextProfile);
      setSessions(nextSessions);
      setDailyHistory(nextDailyHistory);

      if (canWriteCloud && firebaseUser) {
        await Promise.all([
          logPracticeSessionDoc(firebaseUser.uid, {
            userId: firebaseUser.uid,
            module: params.module,
            title: params.title,
            level: params.level,
            score,
            durationMinutes: params.durationMinutes,
            aiFeedbackSummary: params.aiFeedbackSummary,
          }),
          updateUserProgressDoc(firebaseUser.uid, {
            level: nextProfile.level,
            streakDays: nextProfile.streakDays,
            lastActiveDate: nextProfile.lastActiveDate,
            totalPracticeMinutes: nextProfile.totalPracticeMinutes,
            overallScore: nextProfile.overallScore,
            skillScores: nextProfile.skillScores,
            completedLessons: nextProfile.completedLessons,
            badges: nextProfile.badges,
          }),
          upsertTodayProgressDoc(firebaseUser.uid, updatedDaily),
        ]);
      } else {
        persistGuest(nextProfile, vocabulary, nextSessions, journal, nextDailyHistory);
      }

      if (params.unlockNextLevel && nextLevel !== profile.level) {
        showToast(`Congratulations! Advanced to ${nextLevel} level.`);
      } else {
        showToast(`Progress saved (${score}/100).`);
      }
    },
    [profile, dailyHistory, sessions, canWriteCloud, firebaseUser, persistGuest, vocabulary, journal, showToast]
  );

  const toggleSaveQuote = useCallback(
    async (quoteId: string) => {
      if (!profile) return;
      const exists = profile.savedQuotes.includes(quoteId);
      const nextQuotes = exists
        ? profile.savedQuotes.filter((id) => id !== quoteId)
        : [...profile.savedQuotes, quoteId];
      const nextProfile = { ...profile, savedQuotes: nextQuotes };
      setProfile(nextProfile);
      if (canWriteCloud && firebaseUser) {
        await updateUserProgressDoc(firebaseUser.uid, { savedQuotes: nextQuotes });
      } else {
        persistGuest(nextProfile, vocabulary, sessions, journal, dailyHistory);
      }
      showToast(exists ? 'Removed quote from saved collection.' : 'Saved quote to your collection.');
    },
    [profile, canWriteCloud, firebaseUser, persistGuest, vocabulary, sessions, journal, dailyHistory, showToast]
  );

  const toggleBookmark = useCallback(
    async (itemId: string) => {
      if (!profile) return;
      const exists = profile.bookmarks.includes(itemId);
      const nextBookmarks = exists
        ? profile.bookmarks.filter((id) => id !== itemId)
        : [...profile.bookmarks, itemId];
      const nextProfile = { ...profile, bookmarks: nextBookmarks };
      setProfile(nextProfile);
      if (canWriteCloud && firebaseUser) {
        await updateUserProgressDoc(firebaseUser.uid, { bookmarks: nextBookmarks });
      } else {
        persistGuest(nextProfile, vocabulary, sessions, journal, dailyHistory);
      }
      showToast(exists ? 'Bookmark removed.' : 'Lesson bookmarked.');
    },
    [profile, canWriteCloud, firebaseUser, persistGuest, vocabulary, sessions, journal, dailyHistory, showToast]
  );

  const toggleOfflineLesson = useCallback(
    (lessonId: string) => {
      setOfflineLessonIds((prev) => {
        const exists = prev.includes(lessonId);
        const next = exists ? prev.filter((id) => id !== lessonId) : [...prev, lessonId];
        localStorage.setItem(OFFLINE_LESSONS_KEY, JSON.stringify(next));
        showToast(exists ? 'Removed offline download.' : 'Saved lesson for offline access.');
        return next;
      });
    },
    [showToast]
  );

  const addJournalEntry = useCallback(
    async (entry: { title: string; content: string; mood: string; tags: string[] }) => {
      if (!profile) return;
      const localEntry: JournalEntry = {
        id: `journal_${Date.now()}`,
        userId: profile.uid,
        title: entry.title,
        content: entry.content,
        mood: entry.mood,
        tags: entry.tags,
        createdAtIso: new Date().toISOString(),
      };
      let savedId = localEntry.id;
      if (canWriteCloud && firebaseUser) {
        savedId = await saveJournalEntryDoc(firebaseUser.uid, entry);
      }
      const nextJournal = [{ ...localEntry, id: savedId }, ...journal];
      setJournal(nextJournal);
      if (!canWriteCloud) {
        persistGuest(profile, vocabulary, sessions, nextJournal, dailyHistory);
      }
      showToast('Journal reflection saved.');
    },
    [profile, canWriteCloud, firebaseUser, journal, persistGuest, vocabulary, sessions, dailyHistory, showToast]
  );

  const removeJournalEntry = useCallback(
    async (entryId: string) => {
      if (!profile) return;
      const nextJournal = journal.filter((j) => j.id !== entryId);
      setJournal(nextJournal);
      if (canWriteCloud && firebaseUser) {
        await deleteJournalEntryDoc(firebaseUser.uid, entryId);
      } else {
        persistGuest(profile, vocabulary, sessions, nextJournal, dailyHistory);
      }
      showToast('Journal entry deleted.');
    },
    [profile, journal, canWriteCloud, firebaseUser, persistGuest, vocabulary, sessions, dailyHistory, showToast]
  );

  return (
    <AppContext.Provider
      value={{
        firebaseUser,
        authReady,
        isGuestMode,
        profile,
        vocabulary,
        sessions,
        journal,
        dailyHistory,
        todayProgress,
        offlineLessonIds,
        activeTab,
        setActiveTab,
        learnModule,
        setLearnModule,
        coachOpen,
        setCoachOpen,
        searchOpen,
        setSearchOpen,
        toastMessage,
        showToast,
        navigateToSkill,
        signInGoogle,
        signInEmail,
        signUpEmail,
        enterGuestMode,
        logout,
        completeOnboarding,
        updateSettings,
        updateDailyPlan,
        addWordToVocabulary,
        reviewVocabWord,
        removeVocabWord,
        recordSession,
        toggleSaveQuote,
        toggleBookmark,
        toggleOfflineLesson,
        addJournalEntry,
        removeJournalEntry,
        toggleDailyTask,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
