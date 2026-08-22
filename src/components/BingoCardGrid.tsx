import React from 'react';
import { BingoCard, COLUMNS } from '../types/bingo';
import { useBingoStore } from '../store/useBingoStore';
import { Sparkles } from 'lucide-react';

interface BingoCardGridProps {
  card: BingoCard;
  isEditable?: boolean;
  selectedCell?: { row: number; col: number } | null;
  shakingCell?: { row: number; col: number } | null;
  unfilledCells?: Set<string>;
  onSelectCell?: (row: number, col: number) => void;
  onCellChange?: (row: number, col: number, value: string) => void;
}

export const BingoCardGrid: React.FC<BingoCardGridProps> = ({
  card,
  isEditable = false,
  selectedCell,
  shakingCell,
  unfilledCells,
  onSelectCell,
  onCellChange,
}) => {
  const { getTheme } = useBingoStore();
  const theme = getTheme();

  return (
    <div className={`w-full max-w-sm mx-auto ${theme.cardBackground} backdrop-blur-sm rounded-2xl p-2 shadow-2xl transition-colors duration-300`}>
      {/* Card Header & Title */}
      <div className="flex items-center justify-between px-1.5 pb-1.5">
        <div className="flex items-center gap-1.5">
          <span className="font-black text-slate-100 text-sm">{card.name}</span>
          {card.isBingo && (
            <span className="text-[10px] font-black uppercase tracking-wider bg-amber-400 text-slate-950 px-2 py-0.5 rounded-full animate-bounce">
              BINGO!
            </span>
          )}
        </div>

        {card.bestDistanceToWin === 1 && !card.isBingo && (
          <div className="text-[11px] font-bold text-rose-400 flex items-center gap-1">
            <Sparkles className="w-3 h-3" />
            <span>Needs: {card.targetNumbersForWin.map((n) => `${COLUMNS[Math.floor((n - 1) / 15)] || ''}${n}`).join(', ')}</span>
          </div>
        )}
      </div>

      {/* B-I-N-G-O Columns Header */}
      <div className="grid grid-cols-5 gap-1 mb-1">
        {COLUMNS.map((col) => {
          const colBg = theme.columns[col] || 'bg-slate-700';
          return (
            <div
              key={col}
              className={`${colBg} text-white font-black text-center text-sm py-0.5 rounded-lg shadow-sm tracking-wider`}
            >
              {col}
            </div>
          );
        })}
      </div>

      {/* 5x5 Grid */}
      <div className="grid grid-cols-5 gap-1">
        {card.grid.map((row, r) =>
          row.map((cell, c) => {
            const isCenter = r === 2 && c === 2;
            const isWinning = cell.isWinningCell;
            const isMarked = cell.isMarked;

            if (isEditable) {
              if (isCenter) {
                return (
                  <div
                    key={cell.id}
                    className="aspect-square flex items-center justify-center bg-emerald-950/60 border border-emerald-500/40 rounded-lg text-emerald-400 font-black text-[10px]"
                  >
                    FREE
                  </div>
                );
              }

              const isFocused = selectedCell?.row === r && selectedCell?.col === c;
              const isShaking = shakingCell?.row === r && shakingCell?.col === c;
              const isUnfilledHighlighted = unfilledCells?.has(`${r}-${c}`);

              return (
                <input
                  key={cell.id}
                  id={`cell-input-${r}-${c}`}
                  type="tel"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={2}
                  value={cell.value === '' ? '' : cell.value}
                  placeholder="--"
                  onFocus={() => onSelectCell?.(r, c)}
                  onClick={() => onSelectCell?.(r, c)}
                  onChange={(e) => onCellChange?.(r, c, e.target.value)}
                  className={`aspect-square text-center font-black text-base bg-slate-950 border rounded-lg text-white placeholder:text-slate-700 transition-all ${
                    isShaking
                      ? 'border-rose-500 ring-2 ring-rose-500/80 bg-rose-950/50 animate-shake z-20'
                      : isUnfilledHighlighted
                      ? 'border-rose-500/90 ring-2 ring-rose-500/50 bg-rose-950/30 placeholder:text-rose-400/50 animate-pulse z-10'
                      : isFocused
                      ? 'border-pink-400 ring-2 ring-pink-500/50 bg-slate-900 scale-105 z-10'
                      : 'border-slate-800 hover:border-slate-600'
                  }`}
                />
              );
            }

            // Display Mode in Game View
            return (
              <div
                key={cell.id}
                className={`relative aspect-square flex flex-col items-center justify-center rounded-lg font-black text-base transition-all duration-300 select-none ${
                  isWinning
                    ? `${theme.winningCell} scale-[1.03] z-10`
                    : isMarked
                    ? `${theme.markedCell} border`
                    : 'bg-slate-950/90 text-slate-200 border border-slate-800/90'
                }`}
              >
                {isCenter ? (
                  <span className={`text-[10px] font-black tracking-wider ${isWinning ? 'text-slate-950' : 'text-emerald-300'}`}>
                    FREE
                  </span>
                ) : (
                  <span>{cell.value || '--'}</span>
                )}

                {/* Daub dot indicator */}
                {isMarked && !isWinning && !isCenter && (
                  <span className="absolute w-1.5 h-1.5 rounded-full bg-white/80 top-1 right-1 opacity-90" />
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
