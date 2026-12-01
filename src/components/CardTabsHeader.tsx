import React, { useEffect, useRef } from 'react';
import { useBingoStore } from '../store/useBingoStore';
import { Trophy, Sparkles } from 'lucide-react';

export const CardTabsHeader: React.FC = () => {
  const { cards, activeCardIndex, setActiveCardIndex, getTheme } = useBingoStore();
  const theme = getTheme();
  const activeTabRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    activeTabRef.current?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [activeCardIndex]);

  return (
    <div className={`flex overflow-x-auto gap-1.5 px-2.5 py-1.5 ${theme.panelBackground} backdrop-blur border-b border-slate-800`}>
      {cards.map((card, idx) => {
        const isActive = activeCardIndex === idx;
        const isBingo = card.isBingo;
        const isOneAway = card.bestDistanceToWin === 1 && !isBingo;

        return (
          <button
            key={card.id}
            ref={isActive ? activeTabRef : undefined}
            onClick={() => setActiveCardIndex(idx)}
            className={`flex-1 min-w-[90px] flex flex-col items-center justify-center py-1.5 px-1 rounded-xl transition-all duration-200 border text-center ${
              isActive
                ? isBingo
                  ? 'bg-amber-500/20 border-amber-400 text-amber-200 shadow-lg shadow-amber-500/10'
                  : `${theme.activeTab} shadow-md`
                : 'bg-slate-950/60 border-slate-800/80 text-slate-400 hover:bg-slate-800/50'
            }`}
          >
            <div className="flex items-center gap-1 font-black text-xs">
              {isBingo && <Trophy className="w-3 h-3 text-amber-400 animate-bounce" />}
              <span>{card.name}</span>
            </div>

            {/* Closeness status badge */}
            <div className="mt-0.5">
              {isBingo ? (
                <span className="inline-flex items-center gap-0.5 text-[9px] font-black uppercase tracking-wider px-1.5 py-0.2 rounded-full bg-amber-500 text-slate-950">
                  <Sparkles className="w-2 h-2" /> BINGO!
                </span>
              ) : isOneAway ? (
                <span className="text-[9px] font-black uppercase tracking-wider px-1.5 py-0.2 rounded-full bg-rose-500/30 border border-rose-500/50 text-rose-300 animate-pulse">
                  1 AWAY! 🔥
                </span>
              ) : (
                <span className="text-[9px] font-medium text-slate-400">
                  {card.bestDistanceToWin} to win
                </span>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
};
