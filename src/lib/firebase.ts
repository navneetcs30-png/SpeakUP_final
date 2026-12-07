import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  sendEmailVerification,
  signOut,
  type User,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  query,
  where,
  limit,
  serverTimestamp,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type {
  UserProfile,
  UserVocabItem,
  PracticeSession,
  JournalEntry,
  DailyProgress,
} from '../types';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
  return cleaned || `id_${Date.now()}`;
}

export function getTodayIso(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function createDefaultProfile(user: {
  uid: string;
  displayName?: string | null;
  email?: string | null;
  photoURL?: string | null;
}): UserProfile {
  return {
    uid: user.uid,
    displayName: (user.displayName || 'SpeakUp Learner').slice(0, 100),
    email: (user.email || '').slice(0, 200),
    photoURL: (user.photoURL || '').slice(0, 500),
    level: 'Beginner',
    primaryGoal: 'Improve daily communication',
    dailyMinutes: 30,
    biggestChallenge: 'Speaking hesitation',
    onboardingComplete: false,
    hindiSupport: false,
    theme: 'light',
    streakDays: 1,
    lastActiveDate: getTodayIso(),
    totalPracticeMinutes: 0,
    overallScore: 48,
    skillScores: {
      reading: 52,
      writing: 46,
      speaking: 42,
      listening: 50,
      grammar: 48,
      vocabulary: 50,
    },
    dailyPlanMinutes: {
      vocab: 5,
      reading: 5,
      writing: 5,
      speaking: 10,
      listening: 5,
    },
    completedLessons: [],
    savedQuotes: [],
    bookmarks: [],
    badges: ['First Step'],
    remindersEnabled: true,
    reminderTime: '08:30',
  };
}

export async function signInWithGooglePopup(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signInEmailPassword(email: string, password: string): Promise<User> {
  const result = await signInWithEmailAndPassword(auth, email, password);
  return result.user;
}

export async function signUpEmailPassword(
  name: string,
  email: string,
  password: string
): Promise<User> {
  const result = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(result.user, { displayName: name.slice(0, 100) });
  await sendEmailVerification(result.user);
  return result.user;
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

export async function fetchUserProfile(uid: string): Promise<UserProfile | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      ...createDefaultProfile({ uid }),
      ...data,
    } as UserProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function createUserProfileDoc(profile: UserProfile): Promise<void> {
  const path = `users/${profile.uid}`;
  try {
    await setDoc(doc(db, 'users', profile.uid), {
      uid: sanitizeId(profile.uid),
      displayName: profile.displayName.slice(0, 100) || 'SpeakUp Learner',
      email: profile.email.slice(0, 200),
      photoURL: profile.photoURL.slice(0, 500),
      level: profile.level,
      primaryGoal: profile.primaryGoal.slice(0, 120),
      dailyMinutes: Math.max(5, Math.min(240, profile.dailyMinutes)),
      biggestChallenge: profile.biggestChallenge.slice(0, 120),
      onboardingComplete: Boolean(profile.onboardingComplete),
      hindiSupport: Boolean(profile.hindiSupport),
      theme: profile.theme === 'dark' ? 'dark' : 'light',
      streakDays: Math.max(0, Math.min(10000, profile.streakDays)),
      lastActiveDate: profile.lastActiveDate,
      totalPracticeMinutes: Math.max(0, profile.totalPracticeMinutes),
      overallScore: Math.max(0, Math.min(100, Math.round(profile.overallScore))),
      skillScores: profile.skillScores,
      dailyPlanMinutes: profile.dailyPlanMinutes,
      completedLessons: profile.completedLessons.slice(0, 200),
      savedQuotes: profile.savedQuotes.slice(0, 100),
      bookmarks: profile.bookmarks.slice(0, 100),
      badges: profile.badges.slice(0, 50),
      remindersEnabled: Boolean(profile.remindersEnabled),
      reminderTime: profile.reminderTime.slice(0, 16),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateUserSettingsDoc(
  uid: string,
  patch: Partial<
    Pick<
      UserProfile,
      | 'displayName'
      | 'photoURL'
      | 'level'
      | 'primaryGoal'
      | 'dailyMinutes'
      | 'biggestChallenge'
      | 'onboardingComplete'
      | 'hindiSupport'
      | 'theme'
      | 'dailyPlanMinutes'
      | 'remindersEnabled'
      | 'reminderTime'
    >
  >
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      ...patch,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateUserProgressDoc(
  uid: string,
  patch: Partial<
    Pick<
      UserProfile,
      | 'level'
      | 'streakDays'
      | 'lastActiveDate'
      | 'totalPracticeMinutes'
      | 'overallScore'
      | 'skillScores'
      | 'completedLessons'
      | 'savedQuotes'
      | 'bookmarks'
      | 'badges'
    >
  >
): Promise<void> {
  const path = `users/${uid}`;
  const cleanPatch: Record<string, unknown> = { ...patch, updatedAt: serverTimestamp() };
  if (patch.completedLessons) cleanPatch.completedLessons = patch.completedLessons.slice(0, 200);
  if (patch.savedQuotes) cleanPatch.savedQuotes = patch.savedQuotes.slice(0, 100);
  if (patch.bookmarks) cleanPatch.bookmarks = patch.bookmarks.slice(0, 100);
  if (patch.badges) cleanPatch.badges = patch.badges.slice(0, 50);
  try {
    await updateDoc(doc(db, 'users', uid), cleanPatch);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function loadUserVocabulary(uid: string): Promise<UserVocabItem[]> {
  const path = `users/${uid}/vocabulary`;
  try {
    const q = query(
      collection(db, 'users', uid, 'vocabulary'),
      where('userId', '==', uid),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<UserVocabItem, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveUserVocabWord(uid: string, item: Omit<UserVocabItem, 'id'>): Promise<string> {
  const wordId = sanitizeId(item.word.toLowerCase());
  const path = `users/${uid}/vocabulary/${wordId}`;
  try {
    const ref = doc(db, 'users', uid, 'vocabulary', wordId);
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      await updateDoc(ref, {
        collectionName: item.collectionName.slice(0, 60),
        status: item.status,
        repetitionCount: item.repetitionCount,
        intervalDays: item.intervalDays,
        nextReviewAt: item.nextReviewAt.slice(0, 32),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        userId: uid,
        word: item.word.slice(0, 80),
        ipa: item.ipa.slice(0, 80),
        meaning: item.meaning.slice(0, 400),
        hindiMeaning: item.hindiMeaning.slice(0, 200),
        partOfSpeech: item.partOfSpeech.slice(0, 40),
        category: item.category.slice(0, 60),
        difficulty: item.difficulty,
        example: item.example.slice(0, 400),
        collectionName: item.collectionName.slice(0, 60),
        status: item.status,
        repetitionCount: item.repetitionCount,
        intervalDays: item.intervalDays,
        nextReviewAt: item.nextReviewAt.slice(0, 32),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return wordId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteUserVocabWord(uid: string, wordId: string): Promise<void> {
  const cleanId = sanitizeId(wordId);
  const path = `users/${uid}/vocabulary/${cleanId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'vocabulary', cleanId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function loadPracticeSessions(uid: string): Promise<PracticeSession[]> {
  const path = `users/${uid}/sessions`;
  try {
    const q = query(
      collection(db, 'users', uid, 'sessions'),
      where('userId', '==', uid),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          userId: data.userId,
          module: data.module,
          title: data.title,
          level: data.level,
          score: data.score,
          durationMinutes: data.durationMinutes,
          aiFeedbackSummary: data.aiFeedbackSummary,
          createdAtIso: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : new Date().toISOString(),
        };
      })
      .sort((a, b) => b.createdAtIso.localeCompare(a.createdAtIso));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function logPracticeSessionDoc(
  uid: string,
  session: Omit<PracticeSession, 'id' | 'createdAtIso'>
): Promise<string> {
  const sessionId = sanitizeId(`sess_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`);
  const path = `users/${uid}/sessions/${sessionId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'sessions', sessionId), {
      userId: uid,
      module: session.module,
      title: session.title.slice(0, 160),
      level: session.level.slice(0, 40),
      score: Math.max(0, Math.min(100, Math.round(session.score))),
      durationMinutes: Math.max(0, Math.min(300, Math.round(session.durationMinutes))),
      aiFeedbackSummary: session.aiFeedbackSummary.slice(0, 2000),
      createdAt: serverTimestamp(),
    });
    return sessionId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function loadJournalEntries(uid: string): Promise<JournalEntry[]> {
  const path = `users/${uid}/journal`;
  try {
    const q = query(
      collection(db, 'users', uid, 'journal'),
      where('userId', '==', uid),
      limit(40)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          userId: data.userId,
          title: data.title,
          content: data.content,
          mood: data.mood,
          tags: Array.isArray(data.tags) ? data.tags : [],
          createdAtIso: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : new Date().toISOString(),
        };
      })
      .sort((a, b) => b.createdAtIso.localeCompare(a.createdAtIso));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveJournalEntryDoc(
  uid: string,
  entry: { title: string; content: string; mood: string; tags: string[] }
): Promise<string> {
  const entryId = sanitizeId(`journal_${Date.now()}`);
  const path = `users/${uid}/journal/${entryId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'journal', entryId), {
      userId: uid,
      title: entry.title.slice(0, 140),
      content: entry.content.slice(0, 4000),
      mood: entry.mood.slice(0, 40),
      tags: entry.tags.slice(0, 10).map((t) => String(t).slice(0, 30)),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return entryId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteJournalEntryDoc(uid: string, entryId: string): Promise<void> {
  const cleanId = sanitizeId(entryId);
  const path = `users/${uid}/journal/${cleanId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'journal', cleanId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function loadDailyProgress(uid: string): Promise<DailyProgress[]> {
  const path = `users/${uid}/dailyProgress`;
  try {
    const q = query(
      collection(db, 'users', uid, 'dailyProgress'),
      where('userId', '==', uid),
      limit(31)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as DailyProgress);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function upsertTodayProgressDoc(
  uid: string,
  progress: DailyProgress
): Promise<void> {
  const dateId = sanitizeId(progress.date);
  const path = `users/${uid}/dailyProgress/${dateId}`;
  try {
    const ref = doc(db, 'users', uid, 'dailyProgress', dateId);
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      await updateDoc(ref, {
        vocabDone: Boolean(progress.vocabDone),
        readingDone: Boolean(progress.readingDone),
        writingDone: Boolean(progress.writingDone),
        speakingDone: Boolean(progress.speakingDone),
        listeningDone: Boolean(progress.listeningDone),
        minutesLogged: Math.max(0, Math.min(600, Math.round(progress.minutesLogged))),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        userId: uid,
        date: progress.date,
        vocabDone: Boolean(progress.vocabDone),
        readingDone: Boolean(progress.readingDone),
        writingDone: Boolean(progress.writingDone),
        speakingDone: Boolean(progress.speakingDone),
        listeningDone: Boolean(progress.listeningDone),
        minutesLogged: Math.max(0, Math.min(600, Math.round(progress.minutesLogged))),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
