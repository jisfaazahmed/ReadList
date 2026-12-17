# AI Usage Disclosure (`AI_USAGE.md`)

This document outlines how AI coding assistance was used while developing **ReadList** (IN3210 Assignment 2, Index `234011`) and describes specific cases where I reviewed, corrected, or changed AI-generated output.

## What AI Was Used For
- **Project scaffolding & configuration:** Setting up the feature-based TypeScript folder structure (`src/features/*`, `src/api/*`, `src/navigation/*`, `src/theme/*`), Expo SDK 58 configuration (`app.json`, `babel.config.js`, `metro.config.js`), and Jest mock setup (`jest.setup.js`).
- **Boilerplate & typing:** Drafting RTK Query endpoints (`authApi`, `booksApi`), Zod validation schemas (`loginSchema`, `registerSchema`), and React Navigation typed param lists (`AuthStackParamList`, `MainTabParamList`, `HomeStackParamList`, `FavouritesStackParamList`).
- **Unit test scaffolding:** Writing initial Jest test suites for Zod validation rules, Redux reducer logic, Open Library normalization helpers, and fake-timer testing for `useDebounce`.

## Cases Where I Corrected or Changed AI Output (and Why)

1. **Handling Open Library's Polymorphic `description` and Author References**
   - *Initial AI output:* Assumed `/works/{workId}.json` returned `{ description: string, authors: string[] }` directly, matching the `/search.json` response shape.
   - *What I changed and why:* Open Library's Works endpoint frequently returns `description` as an object (`{ type: '/type/text', value: '...' }`) rather than a string, and returns `authors` as reference keys (`[{ author: { key: '/authors/OL...' } }]`) instead of display names. I added `normalizeDescription` in `src/features/books/bookUtils.ts` to handle both shapes safely and wrote a custom `queryFn` in `src/api/booksApi.ts` to fetch the primary author's name with a non-fatal fallback if that request fails.

2. **Fixing a Leading-Whitespace Bug in `extractWorkId` and Enforcing `expo-secure-store` Key Rules**
   - *Initial AI output:* `extractWorkId` stripped `/works/` before calling `.trim()`, and an earlier draft suggested storing session data in general AsyncStorage and using `@readlist/auth_token` as a storage key.
   - *What I changed and why:* Unit testing `' /works/OL27448W '` revealed the leading space prevented `^\/works\/` from matching, so I moved `.trim()` before the regex replacement in `src/features/books/bookUtils.ts`. Because assignment rules prohibit storing auth tokens in AsyncStorage, I isolated token persistence in `src/features/auth/tokenStorage.ts` using `expo-secure-store` (backed by Android Keystore / iOS Keychain) and changed the key to `readlist_auth_token` since `expo-secure-store` only allows alphanumeric characters, `.`, `-`, and `_`.

3. **Resolving ESLint Nested-Component Warnings, Jest Preset Mismatch, and Test Teardown**
   - *Initial AI output:* Defined inline arrow functions for `headerTitle`, `headerRight`, and `tabBarIcon` inside `MainNavigator` screen options, left `@react-native/jest-preset` on `0.89.0` after moving to Expo SDK 58 (`react-native@0.88.2`), and omitted component cleanup in `__tests__/App.test.tsx`.
   - *What I changed and why:* Extracted stable top-level renderers (`renderHomeHeaderTitle`, `renderFavouritesHeaderTitle`, `renderHeaderActions`) and memoized `useCallback` tab icon renderers in `src/navigation/MainNavigator.tsx` to satisfy `react/no-unstable-nested-components`, aligned `@react-native/*` devDependencies to `0.88.2` so Jest resolves `react-native` internals cleanly, and added `renderer.unmount()` in `__tests__/App.test.tsx` to eliminate open-handle warnings.

4. **Enforcing 48dp Touch Targets, Feather-Only Icons, and Expo Managed Workflow**
   - *What I changed and why:* Standardized all icons through `AppIcon` (`@expo/vector-icons/Feather`) and wrapped interactive icon controls in `IconButton` (`minWidth: 48`, `minHeight: 48`) and `FilterChips` (`minHeight: 44`) so tap targets remain consistent across screen sizes. When local Gradle/Maven network timeouts blocked bare Android builds, I migrated the native shell to Expo SDK 58 (Expo Go) so the app could be tested and verified end-to-end on a physical Android device while preserving `expo-secure-store`, Feather icons, Redux Toolkit, and all Jest tests.
