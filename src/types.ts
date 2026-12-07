export type EnglishLevel =
  | 'Beginner'
  | 'Elementary'
  | 'Intermediate'
  | 'Upper Intermediate'
  | 'Advanced';

export type CourseTier = 'Beginner' | 'Intermediate' | 'Advanced';

export type NavTab = 'home' | 'learn' | 'practice' | 'vocabulary' | 'profile';

export type LearnSubModule = 'reading' | 'writing' | 'speaking' | 'listening' | 'grammar';

export interface SkillScores {
  reading: number;
  writing: number;
  speaking: number;
  listening: number;
  grammar: number;
  vocabulary: number;
}

export interface DailyPlanMinutes {
  vocab: number;
  reading: number;
  writing: number;
  speaking: number;
  listening: number;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string;
  level: EnglishLevel;
  primaryGoal: string;
  dailyMinutes: number;
  biggestChallenge: string;
  onboardingComplete: boolean;
  hindiSupport: boolean;
  theme: 'light' | 'dark';
  streakDays: number;
  lastActiveDate: string;
  totalPracticeMinutes: number;
  overallScore: number;
  skillScores: SkillScores;
  dailyPlanMinutes: DailyPlanMinutes;
  completedLessons: string[];
  savedQuotes: string[];
  bookmarks: string[];
  badges: string[];
  remindersEnabled: boolean;
  reminderTime: string;
}

export interface UserVocabItem {
  id: string;
  userId: string;
  word: string;
  ipa: string;
  meaning: string;
  hindiMeaning: string;
  partOfSpeech: string;
  category: string;
  difficulty: CourseTier;
  example: string;
  collectionName: string;
  status: 'learning' | 'reviewing' | 'mastered';
  repetitionCount: number;
  intervalDays: number;
  nextReviewAt: string;
}

export interface PracticeSession {
  id: string;
  userId: string;
  module: 'reading' | 'writing' | 'speaking' | 'listening' | 'grammar' | 'vocabulary' | 'assessment';
  title: string;
  level: string;
  score: number;
  durationMinutes: number;
  aiFeedbackSummary: string;
  createdAtIso: string;
}

export interface JournalEntry {
  id: string;
  userId: string;
  title: string;
  content: string;
  mood: string;
  tags: string[];
  createdAtIso: string;
}

export interface DailyProgress {
  userId: string;
  date: string;
  vocabDone: boolean;
  readingDone: boolean;
  writingDone: boolean;
  speakingDone: boolean;
  listeningDone: boolean;
  minutesLogged: number;
}

export interface VocabWord {
  id: string;
  word: string;
  ipa: string;
  meaning: string;
  hindiMeaning: string;
  partOfSpeech: string;
  synonyms: string[];
  antonyms: string[];
  examples: string[];
  commonUsage: string;
  category: string;
  difficulty: CourseTier;
}

export interface DailyQuote {
  id: string;
  quote: string;
  author: string;
  category: string;
  meaning: string;
  explanation: string;
  application: string;
  keyVocab: { word: string; meaning: string }[];
}

export interface ReadingPassage {
  id: string;
  title: string;
  tier: CourseTier;
  genre: string;
  estimatedMinutes: number;
  wordCount: number;
  paragraphs: string[];
  difficultWords: { word: string; ipa: string; meaning: string; hindi: string }[];
  mcqs: { question: string; options: string[]; answerIndex: number; explanation: string }[];
  trueFalse: { statement: string; answer: boolean; explanation: string }[];
}

export interface WritingLesson {
  id: string;
  title: string;
  tier: CourseTier;
  topicType: string;
  prompt: string;
  targetWords: number;
  guidelines: string[];
  sampleStarter: string;
}

export interface SpeakingScenario {
  id: string;
  title: string;
  tier: CourseTier;
  category: string;
  aiRole: string;
  description: string;
  openingLine: string;
  usefulPhrases: string[];
}

export interface ListeningExercise {
  id: string;
  title: string;
  tier: CourseTier;
  format: string;
  accentStyle: string;
  voiceName: 'Kore' | 'Puck' | 'Charon' | 'Fenrir' | 'Zephyr';
  script: string;
  fillBlankSentence: string;
  fillBlankAnswer: string;
  dictationLine: string;
  mcqs: { question: string; options: string[]; answerIndex: number }[];
  trueFalse: { statement: string; answer: boolean }[];
}

export interface GrammarTopic {
  id: string;
  title: string;
  tier: CourseTier;
  summary: string;
  rules: string[];
  examples: { correct: string; wrong?: string; note: string }[];
  realLifeUsage: string;
  quiz: { question: string; options: string[]; answerIndex: number; explanation: string }[];
}

export interface WritingEvaluation {
  overallScore: number;
  grammarScore: number;
  vocabularyScore: number;
  clarityScore: number;
  summaryFeedback: string;
  mistakes: { original: string; corrected: string; explanation: string; category: string }[];
  vocabularyUpgrades: { basic: string; upgraded: string; reason: string }[];
  rewrittenVersion: string;
  improvements: string[];
  hindiTip?: string;
}

export interface SpeakingEvaluation {
  overallScore: number;
  pronunciationScore: number;
  grammarScore: number;
  fluencyScore: number;
  vocabularyScore: number;
  confidenceScore: number;
  wpm: number;
  paceLabel: string;
  fillerWordsDetected: string[];
  mistakes: { original: string; correction: string; reason: string }[];
  betterAlternatives: string[];
  wordsToPractice: string[];
  suggestions: string[];
  confidenceNote: string;
}

export interface ReadingEvaluation {
  summaryScore: number;
  feedback: string;
  keyPointsCaptured: string[];
  missedIdea: string;
  speedAdvice: string;
  recommendedTopics: string[];
}
