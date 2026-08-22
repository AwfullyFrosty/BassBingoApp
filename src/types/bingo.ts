export type BingoColumn = 'B' | 'I' | 'N' | 'G' | 'O';

export interface BingoCell {
  id: string;             // unique identifier e.g. "c0-r2-c3"
  row: number;            // 0 to 4
  col: number;            // 0 to 4
  letter: BingoColumn;    // 'B' | 'I' | 'N' | 'G' | 'O'
  value: number | 'FREE' | '';
  isMarked: boolean;
  isWinningCell?: boolean;
}

export type BingoGrid = BingoCell[][]; // 5x5 grid: grid[row][col]

export interface WinningPatternDetail {
  patternName: string;
  cells: [number, number][]; // [row, col] coordinates
  unmarkedCount: number;
  neededNumbers: number[];
}

export interface BingoCard {
  id: string;                  // "card-1", "card-2", "card-3"
  name: string;                // "Card 1", "Card 2", "Card 3"
  grid: BingoGrid;
  isBingo: boolean;
  winningPatterns: string[];
  bestDistanceToWin: number;   // 0 = Bingo, 1 = 1-Away, etc.
  targetNumbersForWin: number[];
}

export interface ColumnRange {
  min: number;
  max: number;
}

export const COLUMNS: BingoColumn[] = ['B', 'I', 'N', 'G', 'O'];

export const COLUMN_RANGES: Record<BingoColumn, ColumnRange> = {
  B: { min: 1, max: 15 },
  I: { min: 16, max: 30 },
  N: { min: 31, max: 45 },
  G: { min: 46, max: 60 },
  O: { min: 61, max: 75 },
};

export const COLUMN_COLORS: Record<BingoColumn, { bg: string; text: string; badge: string; border: string }> = {
  B: { bg: 'bg-blue-600', text: 'text-blue-400', badge: 'bg-blue-500/20 text-blue-300 border-blue-500/40', border: 'border-blue-500' },
  I: { bg: 'bg-red-600', text: 'text-red-400', badge: 'bg-red-500/20 text-red-300 border-red-500/40', border: 'border-red-500' },
  N: { bg: 'bg-emerald-600', text: 'text-emerald-400', badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40', border: 'border-emerald-500' },
  G: { bg: 'bg-amber-600', text: 'text-amber-400', badge: 'bg-amber-500/20 text-amber-300 border-amber-500/40', border: 'border-amber-500' },
  O: { bg: 'bg-purple-600', text: 'text-purple-400', badge: 'bg-purple-500/20 text-purple-300 border-purple-500/40', border: 'border-purple-500' },
};
