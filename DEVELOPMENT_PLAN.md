# Bass Bingo Companion (PWA) — Development Plan 📋

This document outlines the architecture, data models, game engine algorithms, UI specifications, offline PWA configuration, implementation roadmap, and Vercel deployment strategy for the **Bass Bingo Companion** Progressive Web Application.

---

## 1. System Architecture & Tech Stack

### 1.1 Architecture Overview
- **Build Tool**: Vite (React + TypeScript)
- **Styling**: Tailwind CSS v3 / v4 + Lucide React Icons
- **State & Storage**: Zustand with `persist` middleware (backed by `localStorage`)
- **PWA Service Worker**: `vite-plugin-pwa` configured with `generateSW` and Workbox caching
- **Celebration Effects**: `canvas-confetti` + Web Vibration API (haptic feedback on mobile)
- **Hosting & CI/CD**: Vercel (zero-config static deployment)

```
[ Browser / iPhone Safari (Standalone PWA) ]
      │
      ├── Service Worker & Cache (100% Offline Support)
      │
      ├── React App Root (Vite + TypeScript)
      │     ├── Game State Store (Zustand + LocalStorage)
      │     ├── Bingo Engine (Pattern Matcher & Distance-to-Win Calculator)
      │     ├── Card Setup View (Grid Input & Validation)
      │     ├── Active Game View (3-Card Switcher, Dauber, Called Bar)
      │     └── Win Celebration Modal (Confetti & Visual Line Highlights)
```

---

## 2. Core Data Models (`src/types/bingo.ts`)

```typescript
export type BingoColumn = 'B' | 'I' | 'N' | 'G' | 'O';

export interface BingoCell {
  id: string;             // e.g., "c0-r2-c3"
  row: number;            // 0 to 4
  col: number;            // 0 to 4
  letter: BingoColumn;    // 'B' | 'I' | 'N' | 'G' | 'O'
  value: number | 'FREE';
  isMarked: boolean;
  isWinningCell?: boolean;
}

export type BingoGrid = BingoCell[][]; // 5x5 matrix

export interface BingoPatternResult {
  patternName: string;   // e.g. "Row 2", "Diagonal 1", "4 Corners"
  cells: [number, number][]; // [row, col] coordinates
  unmarkedCount: number;
  neededNumbers: number[];
}

export interface BingoCard {
  id: string;             // "card-1", "card-2", "card-3"
  name: string;           // "Card 1", "Card 2", "Card 3"
  grid: BingoGrid;
  isBingo: boolean;
  winningPatterns: string[];
  bestDistanceToWin: number; // 0 = BINGO, 1 = 1-Away, etc.
  targetNumbersForWin: number[]; // numbers needed to trigger a win
}

export interface GameState {
  cards: BingoCard[];
  calledNumbers: number[];
  isGameActive: boolean;
  activeCardIndex: number; // 0, 1, 2
  roundNumber: number;
}
```

### Column Constraints
```typescript
export const COLUMN_RANGES: Record<BingoColumn, { min: number; max: number }> = {
  B: { min: 1, max: 15 },
  I: { min: 16, max: 30 },
  N: { min: 31, max: 45 },
  G: { min: 46, max: 60 },
  O: { min: 61, max: 75 },
};
```

---

## 3. Bingo Engine & Win Pattern Algorithms (`src/utils/bingoEngine.ts`)

### 3.1 Supported Patterns
1. **5 Horizontal Rows**: `row ∈ [0..4], col ∈ [0..4]`
2. **5 Vertical Columns**: `col ∈ [0..4], row ∈ [0..4]`
3. **2 Diagonals**:
   - Diagonal 1: `(0,0), (1,1), (2,2), (3,3), (4,4)`
   - Diagonal 2: `(0,4), (1,3), (2,2), (3,1), (4,0)`
4. **4 Corners + Free Center Space**:
   - `(0,0), (0,4), (4,0), (4,4)` + `(2,2)` (Center Free)

### 3.2 Real-Time Proximity ("N-Away") Logic
For each card and every pattern $P$:
1. Check each cell in $P$: count how many are unmarked.
2. Collect the number values of any unmarked cells in that pattern.
3. Card's `bestDistanceToWin` is $\min(P.\text{unmarkedCount})$.
4. If `bestDistanceToWin === 0`: Mark `isBingo = true` and record winning cells.
5. If `bestDistanceToWin === 1`: Mark as "1 Away" and expose `targetNumbersForWin` (e.g. "Needs B-12 or G-54").

---

## 4. UI/UX Specifications

### 4.1 Screens & Components

```
src/
├── components/
│   ├── CardSetupView.tsx       # 3-step card input with allowed quick-select & cell shake
│   ├── GameView.tsx            # Active game screen with compact mobile layout
│   ├── BingoCardGrid.tsx       # 5x5 card renderer with daub & winning line animations
│   ├── NumberKeypad.tsx        # Compact numpad + 1-75 quick-pick drawer
│   ├── CalledNumbersBar.tsx    # Chronological bottom ticker + undo button
│   ├── CardTabsHeader.tsx      # Card 1/2/3 tabs with "N-Away" status badges
│   ├── ThemeSelector.tsx       # 5 EDM themes dropdown (Dubstep, Emily Pink, Electric Forest, etc.)
│   ├── ResetConfirmModal.tsx   # Safety confirmation dialog for resetting rounds / cards
│   └── WinCelebrationModal.tsx # Confetti + winning line highlight view
├── store/
│   └── useBingoStore.ts        # Zustand store with localStorage persistence & themes
├── utils/
│   └── bingoEngine.ts          # Pattern detection, validation, & distance-to-win math
├── types/
│   ├── bingo.ts                # Card, cell, grid & column interfaces
│   └── themes.ts               # EDM theme definitions & color mappings
├── pwa.ts                      # Service worker registration for 100% offline gameplay
└── main.tsx
```

### 4.2 Key Interactions
- **Card Setup Screen**:
  - Step-by-step navigation: **Next Card (Card 2) $\rightarrow$ Next Card (Card 3) $\rightarrow$ Lock Cards & Start Game**.
  - Dynamic allowed number selector for the active column below the grid.
  - Strict duplicate blocking with a red highlight and **cell shake animation** (`animate-shake`).
  - Top header includes a dedicated **Reset** button (with confirmation) and **EDM Theme Selector**.
- **Game Screen**:
  - Top tab bar shows all 3 cards with live status chips (e.g., `Card 1: 2 Away`, `Card 2: 1 AWAY! 🔥`, `Card 3: 3 Away`).
  - Single-screen layout optimized for mobile screens without vertical page scrolling.
  - Tapping a called number in the bottom bar triggers an **Undo** confirmation to fix mistakes.
  - Haptic vibration triggered on mobile when a number is marked or a Bingo is hit.
- **Dual Reset Modals**:
  - **Reset Round**: Resets marks and called numbers to 0, increments round count, keeps card setups.
  - **New Cards / Setup Reset**: Confirms discard and wipes card numbers to start fresh.

---

## 5. Offline PWA & Service Worker Configuration

### `vite.config.ts` PWA Setup
```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'masked-icon.svg'],
      manifest: {
        name: 'Bass Bingo Companion',
        short_name: 'BassBingo',
        description: 'Track 3 Bingo cards simultaneously with instant auto-daubing and win detection.',
        theme_color: '#1e293b',
        background_color: '#0f172a',
        display: 'standalone',
        orientation: 'portrait',
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable'
          }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,json}']
      }
    })
  ]
});
```

---

## 6. Implementation Roadmap

```mermaid
gantt
    title Bass Bingo PWA Implementation Roadmap
    dateFormat  YYYY-MM-DD
    section Phase 1: Foundation
    Scaffold Vite + React + TS + Tailwind      :p1_1, 2026-08-21, 1d
    Implement Bingo Engine & Win Patterns     :p1_2, after p1_1, 1d
    Zustand Store with LocalStorage           :p1_3, after p1_2, 1d
    section Phase 2: UI & Workflows
    Card Setup Screen & Column Validators     :p2_1, after p1_3, 2d
    Active Game Screen & 3-Card Switcher      :p2_2, after p2_1, 2d
    Number Keypad & Auto-Dauber Across Cards  :p2_3, after p2_2, 1d
    Called History Strip & Undo Flow          :p2_4, after p2_3, 1d
    section Phase 3: Polish & Offline
    Win Modal with Confetti & Highlights      :p3_1, after p2_4, 1d
    PWA Manifest, Icons & Service Worker      :p3_2, after p3_1, 1d
    Vercel Deployment & Mobile Testing        :p3_3, after p3_2, 1d
```

### Phase 1: Foundation & Engine
- [ ] Initialize Vite React TypeScript project.
- [ ] Configure Tailwind CSS.
- [ ] Build `bingoEngine.ts` with test cases for all 14 patterns + corner patterns + proximity calculator.
- [ ] Set up Zustand store with persistence to save cards and game state across reloads.

### Phase 2: Setup & Game UI
- [ ] Build `CardSetupView` with auto-focusing inputs and column range validation.
- [ ] Build `BingoCardGrid` with high-contrast, responsive daubed markers.
- [ ] Build `NumberKeypad` with direct number input and column-based quick selector.
- [ ] Build `CalledNumbersBar` with horizontal scrolling and tap-to-undo.
- [ ] Implement live proximity calculation so top tabs show "X Away".

### Phase 3: Wins, PWA, & Deployment
- [ ] Build `WinCelebrationModal` with confetti (`canvas-confetti`) and highlighted winning line.
- [ ] Implement Reset Round vs. New Cards confirmation dialogs.
- [ ] Configure `vite-plugin-pwa` for full offline caching.
- [ ] Create `apple-touch-icon` and Web App Manifest icons for iOS home screen.
- [ ] Deploy to Vercel and verify offline functionality in Airplane mode.
