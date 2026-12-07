# SpeakUp – Master Your Communication

An interactive, AI-powered English communication skills application designed to take learners from Beginner to Advanced across **Reading, Writing, Speaking, Listening, Grammar, and Vocabulary**.

## Key Features

- **Personalized Onboarding & Daily Plan**: Tailored learning schedule based on current English level, primary goal, daily study time, and biggest communication challenge.
- **Reading Skills Module**: Leveled passages (Beginner to Advanced) with reading-speed (WPM) tracking, inline clickable vocabulary lookups with IPA & Hindi meanings, comprehension MCQs, True/False checks, and AI summary feedback.
- **Writing Skills Module**: Guided courses (Diary, Professional Emails, Opinion Essays, Business Proposals, Resume & Cover Letters), a Daily 150-Word Challenge, and an AI Writing Assistant with grammar corrections, vocabulary upgrades, and polished rewrites.
- **Speaking Studio**: AI Roleplay Partner across real-world scenarios (Self-Introduction, Cafe, Mentor, Group Discussion, Job Interview, Executive Pitch), a timed 2-Minute Fluency Challenge, and a Pronunciation Lab with live speech transcription and word-by-word accuracy highlights.
- **Listening Module**: Natural AI voice playback with speed controls (`0.75x`, `1x`, `1.25x`), synchronized transcripts, fill-in-the-blank, dictation, and comprehension quizzes.
- **Grammar Academy**: 10 structured lessons from Parts of Speech and Prepositions to Tenses, Conditionals, Active/Passive Voice, Reported Speech, and Executive Punctuation.
- **Vocabulary Builder**: Daily 5 words, 10 real-world categories, spaced-repetition flashcards, meaning quiz, audio spelling test, word matching, AI sentence builder, and custom word collections.
- **Progress, Assessments & AI Coach**: Overall communication score, weekly/monthly analytics charts, Initial/Weekly/Monthly assessments with level advancement, printable proficiency certificate, personal learning journal, and an on-demand AI Communication Coach (with optional Hindi support).

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS, Recharts, Lucide Icons
- **Backend**: Express (`server.ts`) with server-side AI endpoints
- **Database & Auth**: Firebase Authentication (Google & Email/Password) + Cloud Firestore

## Getting Started Locally

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   Copy `.env.example` to `.env` and set your API key:
   ```bash
   cp .env.example .env
   ```
   Set `GEMINI_API_KEY` in `.env`.

3. **Run in development mode**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

4. **Build and run for production**
   ```bash
   npm run build
   NODE_ENV=production npm start
   ```
