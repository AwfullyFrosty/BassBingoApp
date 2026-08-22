export type ThemeId = 'cyber-pink' | 'bass-drop' | 'electric-forest' | 'laser-beam' | 'midnight-rave';

export interface ThemeColors {
  id: ThemeId;
  name: string;
  emoji: string;
  background: string;         // Main app background
  cardBackground: string;     // Grid and card panel
  panelBackground: string;    // Containers/drawers
  activeTab: string;          // Active tab background and border
  markedCell: string;         // Daubed cell background and border
  winningCell: string;        // Winning line highlight
  accentButton: string;       // Primary buttons (e.g. Lock Cards, Submit)
  textAccent: string;         // Accent text / icons
  columns: {
    B: string;
    I: string;
    N: string;
    G: string;
    O: string;
  };
}

export const EDM_THEMES: Record<ThemeId, ThemeColors> = {
  'cyber-pink': {
    id: 'cyber-pink',
    name: 'Cyber Pink / Neon Barbie',
    emoji: '🌸',
    background: 'bg-slate-950',
    cardBackground: 'bg-pink-950/40 border-pink-500/30',
    panelBackground: 'bg-pink-950/30 border-pink-500/20',
    activeTab: 'bg-fuchsia-600 border-fuchsia-400 text-white shadow-fuchsia-500/30',
    markedCell: 'bg-fuchsia-600 border-pink-400 text-white shadow-fuchsia-600/30',
    winningCell: 'bg-yellow-300 text-slate-950 border-yellow-200 shadow-yellow-300/50',
    accentButton: 'bg-gradient-to-r from-pink-600 to-fuchsia-600 hover:from-pink-500 hover:to-fuchsia-500 text-white shadow-pink-600/30',
    textAccent: 'text-pink-400',
    columns: {
      B: 'bg-pink-600',
      I: 'bg-fuchsia-600',
      N: 'bg-purple-600',
      G: 'bg-rose-600',
      O: 'bg-pink-500',
    },
  },
  'bass-drop': {
    id: 'bass-drop',
    name: 'Dubstep / Bass Drop',
    emoji: '🔊',
    background: 'bg-slate-950',
    cardBackground: 'bg-slate-900 border-slate-800',
    panelBackground: 'bg-slate-900/60 border-slate-800/60',
    activeTab: 'bg-blue-600 border-blue-400 text-white shadow-blue-500/30',
    markedCell: 'bg-blue-600 border-blue-400 text-white shadow-blue-600/30',
    winningCell: 'bg-amber-400 text-slate-950 border-amber-300 shadow-amber-400/40',
    accentButton: 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-600/30',
    textAccent: 'text-blue-400',
    columns: {
      B: 'bg-blue-600',
      I: 'bg-red-600',
      N: 'bg-emerald-600',
      G: 'bg-amber-600',
      O: 'bg-purple-600',
    },
  },
  'electric-forest': {
    id: 'electric-forest',
    name: 'Electric Forest',
    emoji: '🌲',
    background: 'bg-stone-950',
    cardBackground: 'bg-emerald-950/40 border-emerald-500/30',
    panelBackground: 'bg-emerald-950/20 border-emerald-500/20',
    activeTab: 'bg-emerald-600 border-emerald-400 text-white shadow-emerald-500/30',
    markedCell: 'bg-emerald-600 border-emerald-400 text-white shadow-emerald-600/30',
    winningCell: 'bg-lime-400 text-slate-950 border-lime-300 shadow-lime-400/50',
    accentButton: 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-emerald-600/30',
    textAccent: 'text-emerald-400',
    columns: {
      B: 'bg-teal-600',
      I: 'bg-emerald-600',
      N: 'bg-green-600',
      G: 'bg-lime-600',
      O: 'bg-cyan-600',
    },
  },
  'laser-beam': {
    id: 'laser-beam',
    name: 'Laser Beam / High Voltage',
    emoji: '⚡',
    background: 'bg-neutral-950',
    cardBackground: 'bg-amber-950/30 border-amber-500/30',
    panelBackground: 'bg-amber-950/20 border-amber-500/20',
    activeTab: 'bg-amber-500 border-amber-300 text-slate-950 font-black shadow-amber-500/30',
    markedCell: 'bg-amber-500 border-amber-300 text-slate-950 font-black shadow-amber-500/30',
    winningCell: 'bg-cyan-400 text-slate-950 border-cyan-300 shadow-cyan-400/50',
    accentButton: 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black shadow-amber-500/30',
    textAccent: 'text-amber-400',
    columns: {
      B: 'bg-orange-600',
      I: 'bg-amber-600',
      N: 'bg-yellow-500 text-slate-950',
      G: 'bg-red-600',
      O: 'bg-violet-600',
    },
  },
  'midnight-rave': {
    id: 'midnight-rave',
    name: 'Midnight Rave / UV Glow',
    emoji: '🌌',
    background: 'bg-slate-950',
    cardBackground: 'bg-purple-950/40 border-purple-500/30',
    panelBackground: 'bg-purple-950/20 border-purple-500/20',
    activeTab: 'bg-purple-600 border-purple-400 text-white shadow-purple-500/30',
    markedCell: 'bg-purple-600 border-violet-400 text-white shadow-purple-600/30',
    winningCell: 'bg-cyan-300 text-slate-950 border-cyan-200 shadow-cyan-300/50',
    accentButton: 'bg-purple-600 hover:bg-purple-500 text-white shadow-purple-600/30',
    textAccent: 'text-purple-400',
    columns: {
      B: 'bg-purple-600',
      I: 'bg-indigo-600',
      N: 'bg-violet-600',
      G: 'bg-fuchsia-600',
      O: 'bg-cyan-600',
    },
  },
};
