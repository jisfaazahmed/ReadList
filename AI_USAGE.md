# AI Usage Disclosure (`AI_USAGE.md`)

This document describes how AI coding assistance was used while building **ReadList** (IN3210 Assignment 2, Index `234011`) and highlights specific cases where AI-generated output was reviewed, corrected, or adapted to meet engineering and assignment requirements.

## What AI Was Used For
- **Project scaffolding & configuration:** Setting up the feature-based TypeScript folder structure (`src/features/*`, `src/api/*`, `src/navigation/*`, `src/theme/*`), Expo SDK 58 managed workflow configuration (`app.json`, `babel.config.js`, `metro.config.js`), and Jest mock setup (`jest.setup.js`).
- **Boilerplate & typing:** Drafting RTK Query endpoints (`authApi`, `booksApi`), Zod validation schemas (`loginSchema`, `registerSchema`), and React Navigation typed param lists (`AuthStackParamList`, `MainTabParamList`, `HomeStackParamList`, `FavouritesStackParamList`).
- **Unit test scaffolding:** Writing initial test cases in Jest for Zod validation rules, Redux reducer behavior, Open Library utility functions, and fake-timer verification of `useDebounce`.

## Where AI Output Was Corrected or Changed (and Why)

1. **Handling Open Library's Polymorphic `description` & Author References**
   - *Initial AI assumption:* Typing `/works/{workId}.json` as returning `{ description: string, authors: string[] }` directly (similar to `/search.json`).
   - *Correction & why:* Open Library's Works endpoint frequently returns `description` as an object (`{ type: '/type/text', value: '...' }`) rather than a string, and returns `authors` as reference objects (`[{ author: { key: '/authors/OL...' } }]`) instead of display names. I introduced `normalizeDescription` in `src/features/books/bookUtils.ts` and a custom `queryFn` in `src/api/booksApi.ts` to safely handle both shapes and perform a non-fatal secondary lookup for the primary author's name.

2. **Separating Token Storage from General Persistence**
   - *Initial suggestion:* Persisting the entire Redux store (including auth state) via a single AsyncStorage persistence wrapper.
   - *Correction & why:* Assignment requirements forbid storing auth tokens in AsyncStorage/MMKV. I kept auth tokens strictly isolated in `src/features/auth/tokenStorage.ts` using `expo-secure-store` (Android Keystore / iOS Keychain) with a SecureStore-safe key (`readlist_auth_token`), while using AsyncStorage only for non-sensitive favourites and theme preference (`favouritesStorage.ts`, `themeStorage.ts`).

3. **Preventing ESLint Nested-Component Warnings in React Navigation Headers**
   - *Initial pattern:* Defining inline arrow functions for `headerTitle`, `headerRight`, and `tabBarIcon` inside `MainNavigator` screen options.
   - *Correction & why:* `@react-native/eslint-config` enforces `react/no-unstable-nested-components` and recreating functions on every render hurts header/tab stability. Extracted stable top-level render functions (`renderHomeHeaderTitle`, `renderFavouritesHeaderTitle`, `renderHeaderActions`) and memoized `useCallback` tab icon renderers in `src/navigation/MainNavigator.tsx`.

4. **Touch Target, Icon Consistency & Expo Managed Workflow**
   - *Adjustment:* Standardized interactive icon controls through `IconButton` (`minWidth: 48`, `minHeight: 48`) and `FilterChips` (`minHeight: 44`) using strictly `@expo/vector-icons/Feather` via `AppIcon` so every tap target meets the `44pt / 48dp` accessibility guideline. Also migrated from bare React Native CLI to Expo Go (SDK 58) after encountering slow/flaky Gradle/Maven network timeouts, aligning `@react-native/*` Jest/Babel/ESLint presets to `0.88.2` so `tsc`, `eslint`, and Jest all pass cleanly.

> *Note for final submission:* Add any additional edits or debugging fixes you performed while testing in Expo Go before recording the demo video.
