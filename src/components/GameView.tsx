import React, { useState } from 'react';
import { useBingoStore } from '../store/useBingoStore';
import { CardTabsHeader } from './CardTabsHeader';
import { BingoCardGrid } from './BingoCardGrid';
import { NumberKeypad } from './NumberKeypad';
import { CalledNumbersBar } from './CalledNumbersBar';
import { WinCelebrationModal } from './WinCelebrationModal';
import { ResetConfirmModal } from './ResetConfirmModal';
import { ThemeSelector } from './ThemeSelector';
import { RotateCcw, PlusCircle } from 'lucide-react';

export const GameView: React.FC = () => {
  const { cards, activeCardIndex, roundNumber, resetRound, resetAllCards, getTheme } =
    useBingoStore();
  const theme = getTheme();

  const [resetModalState, setResetModalState] = useState<{
    isOpen: boolean;
    type: 'ROUND' | 'ALL';
  }>({
    isOpen: false,
    type: 'ROUND',
  });

  const activeCard = cards[activeCardIndex] || cards[0];

  const handleConfirmReset = () => {
    if (resetModalState.type === 'ROUND') {
      resetRound();
    } else {
      resetAllCards();
    }
    setResetModalState({ isOpen: false, type: 'ROUND' });
  };

  return (
    <div className={`flex flex-col min-h-screen ${theme.background} text-slate-100 max-w-md mx-auto justify-between overflow-y-auto pb-4 safe-bottom`}>
      {/* Game Header */}
      <header className="px-3 safe-top pb-2 bg-slate-950/90 border-b border-slate-900 flex items-center justify-between sticky top-0 z-50 backdrop-blur">
        <div className="flex items-center gap-1.5">
          <h1 className="font-black text-base tracking-tight text-white">BASS BINGO</h1>
          <span className="text-[9px] font-bold uppercase bg-slate-900 border border-slate-800 text-slate-300 px-1.5 py-0.2 rounded-full">
            R{roundNumber}
          </span>
        </div>

        {/* Header Action Buttons & Theme Selector */}
        <div className="flex items-center gap-1.5">
          <ThemeSelector />

          <button
            onClick={() => setResetModalState({ isOpen: true, type: 'ROUND' })}
            className="flex items-center gap-1 px-2 py-1 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 rounded-lg text-xs font-bold transition"
            title="Clear marks for next game (keeps your 3 cards)"
          >
            <RotateCcw className="w-3 h-3 text-blue-400" />
            <span>Reset</span>
          </button>

          <button
            onClick={() => setResetModalState({ isOpen: true, type: 'ALL' })}
            className="flex items-center gap-1 px-2 py-1 bg-slate-900 hover:bg-rose-950/50 border border-slate-800 text-slate-300 hover:text-rose-300 rounded-lg text-xs font-bold transition"
            title="Erase all 3 cards and start over"
          >
            <PlusCircle className="w-3 h-3 text-rose-400" />
            <span>New</span>
          </button>
        </div>
      </header>

      {/* Top 3-Card Status Badges and Tab Switcher */}
      <CardTabsHeader />

      {/* Main Active Card Area */}
      <main className="px-3 py-1 flex flex-col justify-center">
        <BingoCardGrid card={activeCard} isEditable={false} />
      </main>

      {/* Number Keypad Section */}
      <div className="px-3 py-0.5">
        <NumberKeypad />
      </div>

      {/* Called Numbers Ticker at the bottom */}
      <CalledNumbersBar />

      {/* Modals */}
      <WinCelebrationModal />
      <ResetConfirmModal
        isOpen={resetModalState.isOpen}
        type={resetModalState.type}
        onConfirm={handleConfirmReset}
        onCancel={() => setResetModalState({ isOpen: false, type: 'ROUND' })}
      />
    </div>
  );
};
