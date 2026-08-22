import React, { useRef, useEffect } from 'react';
import { useBingoStore } from '../store/useBingoStore';
import { getLetterForNumber } from '../utils/bingoEngine';
import { COLUMN_COLORS } from '../types/bingo';
import { RotateCcw, Hash } from 'lucide-react';

export const CalledNumbersBar: React.FC = () => {
  const { calledNumbers, undoCalledNumber } = useBingoStore();
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to the newest called number on update
  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollLeft = scrollContainerRef.current.scrollWidth;
    }
  }, [calledNumbers.length]);

  return (
    <div className="w-full bg-slate-900 border-t border-slate-800 px-3 py-2">
      <div className="max-w-md mx-auto flex items-center justify-between gap-2 mb-1.5">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-400">
          <Hash className="w-3.5 h-3.5 text-blue-400" />
          <span>Called Numbers ({calledNumbers.length}/75)</span>
        </div>
        {calledNumbers.length > 0 && (
          <span className="text-[10px] text-slate-500">Tap number to undo</span>
        )}
      </div>

      <div
        ref={scrollContainerRef}
        className="max-w-md mx-auto flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar"
      >
        {calledNumbers.length === 0 ? (
          <div className="text-xs text-slate-600 italic py-1">
            No numbers called yet this round.
          </div>
        ) : (
          calledNumbers.map((num, idx) => {
            const letter = getLetterForNumber(num);
            const isLast = idx === calledNumbers.length - 1;

            return (
              <button
                key={`${num}-${idx}`}
                onClick={() => {
                  if (window.confirm(`Undo calling ${letter}-${num}?`)) {
                    undoCalledNumber(num);
                  }
                }}
                className={`flex-shrink-0 flex items-center gap-1 px-2 py-1 rounded-lg border text-xs font-bold transition group ${
                  isLast
                    ? 'bg-blue-600 text-white border-blue-400 shadow-md shadow-blue-600/30 ring-2 ring-blue-400/50'
                    : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-rose-500 hover:text-rose-400'
                }`}
              >
                <span className={`text-[10px] ${letter ? COLUMN_COLORS[letter]?.text : ''}`}>
                  {letter}
                </span>
                <span>{num}</span>
                <RotateCcw className="w-2.5 h-2.5 opacity-0 group-hover:opacity-100 text-rose-400 transition" />
              </button>
            );
          })
        )}
      </div>
    </div>
  );
};
