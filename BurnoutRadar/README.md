# BurnoutRadar

**Understand Your Energy. Protect Your Well-being.**

BurnoutRadar is a modern, welcoming React Native + Expo mobile application for working professionals to monitor weekly well-being across four factors:

1. **Workload**
2. **Sleep**
3. **Control**
4. **Recovery**

> **Important disclaimer:** BurnoutRadar is a personal wellness self-monitoring tool, not a medical diagnostic application. It does not diagnose, treat, or clinically predict burnout.

## Key Features

- **Onboarding & Auth:** Splash screen, Welcome, Register (with password strength indicator), Login (remember me), Forgot Password, and optional Profile Setup.
- **Dashboard:** Personalized greeting, animated burnout risk ring, week-over-week comparison, streak counter, 4-factor cards, check-in status, smart insights (strictly from real records), and quick actions.
- **Weekly Assessment:** 16-question guided flow (1 question at a time), category progress bars, clear answer option, save & resume drafts, work-life balance rating, weekly reflection, duplicate-submission prevention, and confirmation dialog.
- **Transparent Scoring:** Polarity-aware 0–100 normalization (`src/utils/scoringUtils.ts`) with application-defined bands (0–29 Low, 30–59 Moderate, 60–79 High, 80–100 Very High).
- **Boundary-Setting Actions:** Focused recommendations engine prioritizing up to 3 relevant actions, completion tracking, favorites, and browsable library.
- **Analytics & History:** 5 interactive SVG charts (Risk Line Chart, Four-Factor Bar Chart, Jan–Dec Monthly Bar Chart, Category Share Donut, Weekly Improvement Delta), chronological history, detail modal, side-by-side comparison, and confirmed deletion.
- **Monthly Wellness Report:** Period preview, personalized observations, PDF export (`expo-print` + `expo-sharing`), and text share. Private journal entries are always excluded by default.
- **Daily Wellness Tools:** Daily Mood Check-in, Energy Tracker, animated 4-4-6 Breathing Exercise with timer, Private Journal (full CRUD), Weekly Wellness Goals, and Wellness Tips Library.
- **Settings & Privacy:** Light / Dark / System theme, reminder preferences (`expo-notifications`), JSON data export, history deletion, account deletion, FAQ, and privacy info.

## Backend & Storage Modes

- **Offline-first (default out of the box):** Uses `AsyncStorage` and `expo-secure-store` (with SHA-256 salted password hashing via `expo-crypto`) so every feature works immediately without external credentials.
- **Supabase Cloud Mode (optional):** Copy `.env.example` to `.env`, set `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY`, and run `supabase/schema.sql` in your Supabase SQL Editor. Every table enforces Row Level Security (RLS) so users can only access their own data.

## Running Locally

```bash
cd BurnoutRadar
npm install
npm start          # Expo Dev Server
npm run android    # Android emulator/device
npm run ios        # iOS simulator/device (macOS)
npm run web        # Web preview
```

## Verification Commands

```bash
npx tsc --noEmit
npx tsc --ignoreConfig tests/logic.test.ts --outDir /tmp/br-tests --module commonjs --target es2022 --moduleResolution bundler --esModuleInterop --skipLibCheck --strict && node /tmp/br-tests/tests/logic.test.js
npx expo export --platform web --output-dir dist
```
