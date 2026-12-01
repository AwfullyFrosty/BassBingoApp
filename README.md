# Bass Bingo Companion (PWA) 🎯

A mobile-first **Progressive Web App (PWA)** for tracking 1–20 physical Bingo cards simultaneously during live games on an iPhone, Android phone, or browser.

---

## 📌 Project Overview

Choose how many cards you are playing, enter or scan each card, then enter each called number with a single touch. The app marks the number across all cards, tracks called history, calculates which card is closest to winning, and alerts you when you hit a Bingo.

### 🌟 Key Features
- **Installable PWA**: Works like a native iOS/Android app. Just visit your Vercel URL in Safari, tap **"Add to Home Screen"**, and launch it in full-screen standalone mode with an app icon.
- **Offline Support**: After the app and its scanner assets have been downloaded and cached, it works without Wi-Fi or cellular signal.
- **1–20 Cards**: Choose the card count at the start, then scroll through card status tabs.
- **Phone Card Scanner**: Take or select a photo of one 5×5 card, align the overlay with its number boxes, and scan. Photos are processed on the device. Review every result against the physical card and correct empty or misread boxes before continuing. Use a straight-on, well-lit photo; the scanner does not correct perspective.
- **Single-Input Instant Daubing**: Enter a called number once (via compact numpad or quick grid), and it daubs across all cards simultaneously.
- **Strict Column Validation & Quick Select**:
  - **B**: 1 – 15
  - **I**: 16 – 30
  - **N**: 31 – 45 (Center slot is always `FREE`)
  - **G**: 46 – 60
  - **O**: 61 – 75
  - Dynamic column drawer filters allowed numbers and blocks duplicates with a cell-shake animation.
- **Step-by-Step Card Flow**: Setup guides you through each card, ensuring all numbers are valid before locking.
- **5 EDM-Themed Color Schemes**:
  - 🔊 **Dubstep / Bass Drop** (Default)
  - 🌸 **Emily Pink**
  - 🌲 **Electric Forest**
  - ⚡ **Laser Beam / High Voltage**
  - 🌌 **Midnight Rave / UV Glow**
- **Real-Time Closeness Indicator**: Shows how many marks each card is away from winning (e.g., *"Card 2: 1 Away! (Needs G-52)"*).
- **Automated Win Detection & Highlighting**:
  - 5 Horizontal rows
  - 5 Vertical columns
  - 2 Diagonals (Top-Left to Bottom-Right, Top-Right to Bottom-Left)
  - 4 Corners + Free Center Space
- **Celebration Modal**: Confetti animation and visual highlights of the exact winning combination on the winning card.
- **Called Numbers Bar with Undo**: Chronological ticker at the bottom showing all called numbers with one-tap undo if a number was misentered.
- **Dual Reset Modes**:
  - **Reset Round (New Game)**: Clears called numbers and marks for the next game while preserving your card configurations.
  - **New Cards / Setup Reset**: Clears card numbers to input fresh cards from scratch with safety confirmations.
- **Zero Cost & Privacy Focused**: No ads, no logins, no tracking, and no paid Apple Developer subscriptions.

---

## 🛠 Tech Stack

| Layer | Technology | Rationale |
| :--- | :--- | :--- |
| **Framework** | **Vite + React (TypeScript)** | Blazing fast build and dev speeds, type safety, optimal bundle size. |
| **Styling** | **Tailwind CSS + Lucide Icons** | Modern mobile-first UI with smooth touch targets and animations. |
| **PWA & Offline** | **`vite-plugin-pwa` (Workbox)** | Automatic Service Worker generation, offline asset caching, and web app manifest. |
| **State & Storage** | **Zustand + `localStorage`** | Lightweight state management with auto-saving so card layouts survive page refreshes. |
| **Animations** | **`canvas-confetti` + Framer Motion** | Lightweight, smooth celebration animations for winning moments. |
| **Hosting** | **Vercel** | Free, zero-configuration global CDN hosting with automatic continuous deployment from Git. |

---

## 📱 How Friends Install on iPhone (Safari)

1. Open the Vercel app link (e.g., `https://bass-bingo.vercel.app` or custom domain) in **Safari**.
2. Tap the **Share** button (box with an arrow pointing up at the bottom).
3. Scroll down and tap **"Add to Home Screen"**.
4. Tap **"Add"** in the top right corner.
5. The **Bass Bingo** icon now sits on your phone's home screen. Once the app and scanner assets have finished caching, it can also work offline.

---

## 🚀 Local Development Quickstart

### Prerequisites
- **Node.js** (v18 or higher)
- **npm** or **pnpm**

### Steps
```bash
# 1. Install dependencies
npm install

# 2. Run local dev server (works with mobile testing over local network)
npm run dev -- --host

# 3. Build and test offline PWA locally
npm run build
npm run preview
```

---

## 🚢 Deploying to Vercel

```bash
# 1. Install Vercel CLI (optional) or push to GitHub
npm install -g vercel

# 2. Deploy directly
vercel --prod
```
Or simply connect your GitHub repository to your Vercel dashboard for automatic deployments on every commit!
