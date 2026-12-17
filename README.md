# ReadList — Books & Reading Discovery App

**Course:** IN3210 Mobile Applications Development — Assignment 2  
**Index Number:** `234011`  
**Assigned Topic:**
- **Domain (last digit `1`):** Books & Reading (`Open Library API` + `DummyJSON Auth`)
- **Twist (second-last digit `1`):** **Smart Search** — debounced search (`400ms`), interactive subject filter chips, and an empty state with filter reset
- **Bonus Feature:** **Persisted Dark Mode** toggle remembered across app restarts

---

## Features Implemented

1. **Authentication & Validation (`src/features/auth/`)**
   - Login and Registration forms built with `react-hook-form` + `zod` validation and clear inline field errors.
   - Integrates with DummyJSON (`POST /auth/login`, `GET /auth/me`, and simulated `POST /users/add` registration).
   - Stores auth tokens exclusively in native secure storage via `expo-secure-store` (Android Keystore / iOS Keychain) — never in AsyncStorage.
   - Displays the signed-in user's name in the header (`Hi, {firstName}`) and clears both SecureStore credentials and RTK Query caches on logout.

2. **Navigation (`src/navigation/`)**
   - Separate `AuthNavigator` (`Login`, `Register`) and `MainNavigator` (`HomeTab`, `FavouritesTab`) switched automatically by `RootNavigator` after session bootstrap.
   - Nested stacks (`HomeStack` and `FavouritesStack`) with strictly typed route params (`BookDetails: { workId: string }`).

3. **Books Discovery & Smart Search Twist (`src/features/books/`)**
   - **Home Discovery Feed:** Responsive 1-column (phone) / 2-column (tablet) card layout with cover images, Feather fallbacks, loading indicators, error state with Retry, and pull-to-refresh.
   - **Smart Search:** Custom `useDebounce` (`400ms`) hook ensures Open Library `/search.json` is never queried on every keystroke, paired with scrollable category filter chips (`All`, `Fiction`, `Sci-Fi`, `Mystery`, `Fantasy`, `History`, `Biography`) and a dedicated zero-results empty state with a **Clear search & filters** button.
   - **Book Details Screen:** Receives only `workId` in navigation params, fetches `/works/{workId}.json` and primary author metadata independently, normalizes polymorphic descriptions, and syncs the favourite toggle.

4. **Persistent Favourites (`src/features/favourites/`)**
   - Add or remove favourites from the Home feed, Details screen, or Favourites tab.
   - Persisted across app restarts in `@react-native-async-storage/async-storage` and hydrated on startup.

5. **Theme System & Persisted Dark Mode (`src/theme/`)**
   - Centralized light/dark color palettes, spacing, radii, typography, and `48dp` minimum touch targets.
   - Feather icons (`@expo/vector-icons/Feather`) used consistently across all screens.

---

## Prerequisites & Setup

### 1. Environment Requirements
- **Node.js:** `>= 22.11.0`
- **Expo Go** installed on your physical Android or iOS device (from Google Play Store / Apple App Store), or an Android Emulator / iOS Simulator.

### 2. Install & Run
```bash
git clone https://github.com/jisfaazahmed/ReadList.git
cd ReadList
npm install
```

Start the Expo development server:
```bash
npx expo start
```
- **Physical device (recommended):** Open **Expo Go** and scan the QR code shown in the terminal (if your phone and PC are on different networks, run `npx expo start --tunnel`).
- **USB Android device / Emulator:** Press `a` in the Expo CLI terminal or run `npm run android`.

### 3. Demo Credentials
Because DummyJSON `POST /users/add` simulates user creation without persisting new accounts on its backend, use the built-in DummyJSON test account (also available via the **Fill Demo Credentials** button on the Login screen):
- **Username:** `emilys`
- **Password:** `emilyspass`

### 4. Quality & Test Commands
```bash
npx tsc --noEmit   # TypeScript type-check
npm run lint       # ESLint check
npm test           # Jest unit test suite
```

---

## Screenshots

| Login Screen | Home & Smart Search | Book Details |
| :---: | :---: | :---: |
| <img src="./docs/screenshots/login.jpg" alt="Login Screen" width="220" /> | <img src="./docs/screenshots/home.jpg" alt="Home Screen" width="220" /> | <img src="./docs/screenshots/details.jpg" alt="Book Details Screen" width="220" /> |

| Favourites Tab | Smart Search Empty State | Dark Mode |
| :---: | :---: | :---: |
| <img src="./docs/screenshots/favourites.jpg" alt="Favourites Screen" width="220" /> | <img src="./docs/screenshots/empty-search.jpg" alt="Smart Search Empty State" width="220" /> | <img src="./docs/screenshots/dark-mode.jpg" alt="Dark Mode Screen" width="220" /> |

---

## Architecture Overview

```text
src/
├── api/                  # RTK Query services (authApi, booksApi)
├── components/           # Shared theme-aware UI primitives (AppButton, AppIcon, IconButton, StateView)
├── features/
│   ├── auth/             # LoginScreen, RegisterScreen, authSlice, authSchema, tokenStorage
│   ├── books/            # HomeScreen, BookDetailsScreen, BookCard, SearchBar, FilterChips, useDebounce, bookUtils
│   └── favourites/       # FavouritesScreen, favouritesSlice, favouritesStorage
├── navigation/           # RootNavigator, AuthNavigator, MainNavigator, strictly typed route param lists
├── store/                # Redux Toolkit store configuration and typed hooks
├── theme/                # Design tokens (light/dark), themeSlice, AsyncStorage persistence, useTheme
└── __tests__/            # Jest unit tests (Zod schemas, favourites reducer, bookUtils, useDebounce)
```

### State Management Choice
**Redux Toolkit + RTK Query** was selected over manual `createAsyncThunk` boilerplate or Redux-Saga:
- **Search caching & deduplication:** When the user switches between filter chips (`Fiction`, `Sci-Fi`, `Mystery`) or re-types a recent query, RTK Query serves cached results instantly while managing `isLoading`, `isFetching`, and `isError` states automatically.
- **Clean separation:** Server state (`authApi`, `booksApi`) stays cleanly separated from local persisted client state (`authSlice`, `favouritesSlice`, `themeSlice`).

---

## Key Decisions

1. **RTK Query + Debounced Query Parameters for Smart Search**  
   Rather than firing API requests on every `onChangeText` event or manually tracking abort controllers inside thunks, `HomeScreen` pipes user input through `useDebounce(..., 400)` and passes `{ query: debouncedSearch, filterId }` as the cache key to `useSearchBooksQuery`. This guarantees network calls only fire after typing pauses and gives instant tab/filter switching via RTK Query's normalized cache.

2. **Strict Security Boundary Between SecureStore and AsyncStorage**  
   Authentication tokens (`accessToken`) are stored exclusively with `expo-secure-store` (backed by Android Keystore / iOS Keychain) under the alphanumeric key `readlist_auth_token` in `src/features/auth/tokenStorage.ts`. Non-sensitive user preferences (saved reading list and dark/light theme mode) use `@react-native-async-storage/async-storage`. On logout, SecureStore credentials and RTK Query caches are cleared together.

3. **ID-Only Details Navigation & Open Library Response Normalization**  
   `BookDetailsScreen` receives only `{ workId: string }` in route params rather than passing the full search result object. Because Open Library's `/works/{id}.json` endpoint returns `description` inconsistently (either a plain string or `{ value: string }`) and separates author names behind `/authors/{id}.json` references, `booksApi.getBookDetails` uses a custom `queryFn` and `normalizeDescription` helper to handle both shapes safely and resolve primary author names gracefully without crashing when optional fields are missing.

4. **Centralized Design Tokens Powering Persisted Dark Mode & Expo Go Portability**  
   All colors, spacing, radii, typography, and `48dp` minimum touch targets live in `src/theme/tokens.ts` and are exposed via `useTheme()`. React Navigation's `NavigationContainer` theme is synchronized with the same Redux `themeSlice` state so headers, tab bars, status bar, and cards switch cleanly in unison and persist across restarts. Running on **Expo SDK 58 (Expo Go)** keeps native security (`expo-secure-store`) and Feather icons (`@expo/vector-icons/Feather`) intact while allowing rapid testing on a real device without heavy local Gradle/NDK build overhead.
