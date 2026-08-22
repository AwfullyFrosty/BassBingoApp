import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { useBingoStore } from '../store/useBingoStore';
import { Trophy, X, PartyPopper } from 'lucide-react';

export const WinCelebrationModal: React.FC = () => {
  const { showWinModal, newWinningCards, closeWinModal } = useBingoStore();

  useEffect(() => {
    if (showWinModal) {
      // Trigger festive multi-burst confetti
      const count = 200;
      const defaults = {
        origin: { y: 0.6 },
      };

      const fire = (particleRatio: number, opts: confetti.Options) => {
        confetti({
          ...defaults,
          ...opts,
          particleCount: Math.floor(count * particleRatio),
        });
      };

      fire(0.25, {
        spread: 26,
        startVelocity: 55,
      });
      fire(0.2, {
        spread: 60,
      });
      fire(0.35, {
        spread: 100,
        decay: 0.91,
        scalar: 0.8,
      });
      fire(0.1, {
        spread: 120,
        startVelocity: 25,
        decay: 0.92,
        scalar: 1.2,
      });
      fire(0.1, {
        spread: 120,
        startVelocity: 45,
      });
    }
  }, [showWinModal]);

  if (!showWinModal) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-sm bg-gradient-to-b from-slate-900 to-slate-950 border-2 border-amber-400 rounded-3xl p-6 text-center shadow-2xl relative shadow-amber-500/20">
        <button
          onClick={closeWinModal}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-full bg-slate-800/60"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="w-16 h-16 bg-amber-400/20 border-2 border-amber-400 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
          <Trophy className="w-8 h-8 text-amber-400" />
        </div>

        <h2 className="text-3xl font-black text-white tracking-wider mb-1 flex items-center justify-center gap-2">
          <span>BINGO!</span>
          <PartyPopper className="w-6 h-6 text-amber-400" />
        </h2>

        <p className="text-slate-300 text-sm mb-4">
          Congratulations! You just completed a winning line!
        </p>

        <div className="space-y-2 mb-6 text-left">
          {newWinningCards.map((card) => (
            <div
              key={card.id}
              className="bg-slate-950 border border-amber-400/50 rounded-xl p-3"
            >
              <div className="flex items-center justify-between font-bold text-amber-300 text-sm mb-1">
                <span>{card.name}</span>
                <span className="text-xs bg-amber-400 text-slate-950 px-2 py-0.5 rounded-md font-black">
                  WINNER
                </span>
              </div>
              <div className="text-xs text-slate-400">
                Pattern: {card.winningPatterns.join(', ')}
              </div>
            </div>
          ))}
        </div>

        <button
          onClick={closeWinModal}
          className="w-full py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black rounded-xl text-base shadow-lg shadow-amber-500/20 transition active:scale-95"
        >
          Keep Playing
        </button>
      </div>
    </div>
  );
};
