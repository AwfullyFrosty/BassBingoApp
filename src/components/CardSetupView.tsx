import React, { useEffect, useRef, useState } from 'react';
import { useBingoStore } from '../store/useBingoStore';
import { BingoCardGrid } from './BingoCardGrid';
import { ThemeSelector } from './ThemeSelector';
import { ResetConfirmModal } from './ResetConfirmModal';
import { CardScanner } from './CardScanner';
import { COLUMNS, COLUMN_RANGES, BingoColumn, BingoCard } from '../types/bingo';
import { validateCard } from '../utils/bingoEngine';
import { Play, ArrowRight, CheckCircle2, RotateCcw, Camera } from 'lucide-react';

export const CardSetupView: React.FC = () => {
  const {
    cards,
    activeCardIndex,
    setActiveCardIndex,
    updateCellNumber,
    startGame,
    resetAllCards,
    cardsNeedingReview,
    confirmCardReview,
    getTheme,
  } = useBingoStore();

  const theme = getTheme();
  const [selectedCell, setSelectedCell] = useState<{ row: number; col: number }>({ row: 0, col: 0 });
  const [shakingCell, setShakingCell] = useState<{ row: number; col: number } | null>(null);
  const [unfilledCells, setUnfilledCells] = useState<Set<string>>(new Set());
  const [showResetModal, setShowResetModal] = useState<boolean>(false);
  const [showScanner, setShowScanner] = useState(false);
  const [setupError, setSetupError] = useState('');
  const activeTabRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    activeTabRef.current?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [activeCardIndex]);

  const activeCard = cards[activeCardIndex] || cards[0];
  const activeColLetter: BingoColumn = COLUMNS[selectedCell.col];
  const activeRange = COLUMN_RANGES[activeColLetter];
  const activeColBg = theme.columns[activeColLetter] || 'bg-slate-700';

  const triggerShake = (r: number, c: number) => {
    setShakingCell({ row: r, col: c });
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate([40, 30, 40]);
    }
    setTimeout(() => {
      setShakingCell(null);
    }, 400);
  };

  // Helper to check for missing/unfilled cells on a card
  const getMissingCellsForCard = (card: BingoCard): { row: number; col: number }[] => {
    const missing: { row: number; col: number }[] = [];
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        if (r === 2 && c === 2) continue; // Free cell
        const val = card.grid[r][c].value;
        if (val === '' || typeof val !== 'number') {
          missing.push({ row: r, col: c });
        }
      }
    }
    return missing;
  };

  const isCardComplete = (card: BingoCard): boolean => {
    return validateCard(card).isValid;
  };

  const allCardsComplete = cards.every((c) => isCardComplete(c));

  // Helper to advance to the next empty/next cell in order
  const advanceToNextCell = (r: number, c: number, shouldFocusInput = false) => {
    let nextR = r;
    let nextC = c + 1;
    if (nextC > 4) {
      nextC = 0;
      nextR = r + 1;
    }
    if (nextR === 2 && nextC === 2) {
      nextC = 3; // Skip center FREE cell
    }
    if (nextR <= 4) {
      setSelectedCell({ row: nextR, col: nextC });
      if (shouldFocusInput) {
        const nextElem = document.getElementById(`cell-input-${nextR}-${nextC}`);
        if (nextElem) {
          nextElem.focus();
        }
      }
    }
  };

  // Collect numbers currently used in this column on the active card (excluding the cell currently selected)
  const isDuplicateNumberInCard = (num: number, targetRow: number, targetCol: number): boolean => {
    return activeCard.grid.some((row, r) =>
      row.some((cell, c) => {
        if (r === targetRow && c === targetCol) return false;
        return cell.value === num;
      })
    );
  };

  const handleCellChange = (r: number, c: number, val: string) => {
    if (unfilledCells.size > 0) {
      const nextSet = new Set(unfilledCells);
      nextSet.delete(`${r}-${c}`);
      setUnfilledCells(nextSet);
    }

    const cleanVal = val.replace(/\D/g, '');

    if (cleanVal === '') {
      updateCellNumber(activeCardIndex, r, c, '');
      return;
    }

    const num = parseInt(cleanVal, 10);
    const colLetter = COLUMNS[c];
    const range = COLUMN_RANGES[colLetter];

    if (cleanVal.length === 1) {
      if (num > range.max) {
        triggerShake(r, c);
        return;
      }
      if (num >= range.min && num <= range.max && isDuplicateNumberInCard(num, r, c)) {
        triggerShake(r, c);
        return;
      }

      updateCellNumber(activeCardIndex, r, c, num);
      if (num > Math.floor(range.max / 10) && num >= range.min && num <= range.max) {
        advanceToNextCell(r, c, true);
      }
    } else if (cleanVal.length === 2) {
      if (num < range.min || num > range.max) {
        triggerShake(r, c);
        return;
      }
      if (isDuplicateNumberInCard(num, r, c)) {
        triggerShake(r, c);
        return;
      }

      updateCellNumber(activeCardIndex, r, c, num);
      advanceToNextCell(r, c, true);
    }
  };

  // Quick select a number from the bottom drawer
  const handleQuickSelectNumber = (num: number) => {
    const { row, col } = selectedCell;
    const currentVal = activeCard.grid[row]?.[col]?.value;

    if (unfilledCells.size > 0) {
      const nextSet = new Set(unfilledCells);
      nextSet.delete(`${row}-${col}`);
      setUnfilledCells(nextSet);
    }

    if (currentVal === num) {
      updateCellNumber(activeCardIndex, row, col, '');
      return;
    }

    if (isDuplicateNumberInCard(num, row, col)) {
      triggerShake(row, col);
      return;
    }

    updateCellNumber(activeCardIndex, row, col, num);
    // Don't focus the native input so iOS keypad doesn't pop up while using tap-to-fill
    advanceToNextCell(row, col, false);
  };

  // Switch card with incomplete checking & shake
  const handleSelectCardTab = (targetIndex: number) => {
    if (targetIndex === activeCardIndex) return;

    // Check if the card being navigated away from or clicked has unfilled cells
    const currentMissing = getMissingCellsForCard(activeCard);
    if (currentMissing.length > 0 && targetIndex > activeCardIndex) {
      const missingSet = new Set(currentMissing.map((m) => `${m.row}-${m.col}`));
      setUnfilledCells(missingSet);
      triggerShake(currentMissing[0].row, currentMissing[0].col);
      setSelectedCell({ row: currentMissing[0].row, col: currentMissing[0].col });
      return;
    }
    if (targetIndex > activeCardIndex && !isCardComplete(activeCard)) {
      setSetupError(validateCard(activeCard).errors[0]);
      return;
    }
    if (targetIndex > activeCardIndex && cardsNeedingReview.includes(activeCard.id)) {
      setSetupError('Review and confirm this scanned card before continuing.');
      return;
    }

    setSetupError('');
    setUnfilledCells(new Set());
    setActiveCardIndex(targetIndex);
    setSelectedCell({ row: 0, col: 0 });
  };

  const handleBottomAction = () => {
    setSetupError('');
    if (cardsNeedingReview.includes(activeCard.id)) {
      setSetupError('Review and confirm this scanned card before continuing.');
      return;
    }
    if (activeCardIndex < cards.length - 1) {
      const missing = getMissingCellsForCard(activeCard);
      if (missing.length > 0) {
        const missingSet = new Set(missing.map((m) => `${m.row}-${m.col}`));
        setUnfilledCells(missingSet);
        triggerShake(missing[0].row, missing[0].col);
        setSelectedCell({ row: missing[0].row, col: missing[0].col });
        return;
      }

      const validation = validateCard(activeCard);
      if (!validation.isValid) {
        setSetupError(validation.errors[0]);
        return;
      }

      // Card is complete, proceed to next card
      setUnfilledCells(new Set());
      setActiveCardIndex(activeCardIndex + 1);
      setSelectedCell({ row: 0, col: 0 });
      return;
    }

    for (let i = 0; i < cards.length; i++) {
      const missing = getMissingCellsForCard(cards[i]);
      if (missing.length > 0) {
        setActiveCardIndex(i);
        const missingSet = new Set(missing.map((m) => `${m.row}-${m.col}`));
        setUnfilledCells(missingSet);
        triggerShake(missing[0].row, missing[0].col);
        setSelectedCell({ row: missing[0].row, col: missing[0].col });
        return;
      }
      const validation = validateCard(cards[i]);
      if (!validation.isValid) {
        setActiveCardIndex(i);
        setSetupError(validation.errors[0]);
        return;
      }
      if (cardsNeedingReview.includes(cards[i].id)) {
        setActiveCardIndex(i);
        setSetupError('Review and confirm this scanned card before continuing.');
        return;
      }
    }

    const result = startGame();
    if (!result.success) setSetupError(result.errors.join(' '));
  };

  const numbersInCurrentColumn = new Set(
    activeCard.grid
      .map((row) => row[selectedCell.col]?.value)
      .filter((v): v is number => typeof v === 'number')
  );

  return (
    <div className={`flex flex-col min-h-screen ${theme.background} text-slate-100 max-w-md mx-auto justify-between overflow-y-auto pb-6 safe-bottom`}>
      {/* Top App Header with Reset Button and EDM Theme Dropdown */}
      <header className="px-3 safe-top pb-2 flex items-center justify-between border-b border-slate-900 bg-slate-950/80 backdrop-blur sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <h1 className="text-lg font-black tracking-tight text-white">BASS BINGO</h1>
          <span className="text-[10px] font-bold uppercase tracking-wider bg-fuchsia-600/25 text-pink-300 border border-pink-500/30 px-2 py-0.5 rounded-full">
            Setup
          </span>
        </div>

        {/* Right Header Actions: Reset Button + Theme Dropdown */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowResetModal(true)}
            className="flex items-center gap-1 px-2.5 py-1 bg-slate-900/90 hover:bg-rose-950/50 border border-slate-700/80 hover:border-rose-500/50 text-slate-300 hover:text-rose-300 rounded-xl text-xs font-bold transition shadow-sm active:scale-95"
            title="Clear all cards"
          >
            <RotateCcw className="w-3.5 h-3.5 text-rose-400" />
            <span>Reset</span>
          </button>

          <ThemeSelector />
        </div>
      </header>

      {/* Card Tab Switcher */}
      <div className="flex gap-1.5 px-3 py-1.5 bg-slate-900/40 border-b border-slate-900 overflow-x-auto">
        {cards.map((card, idx) => {
          const isActive = activeCardIndex === idx;
          const complete = isCardComplete(card);
          return (
            <button
              key={card.id}
              ref={isActive ? activeTabRef : undefined}
              onClick={() => handleSelectCardTab(idx)}
              className={`flex-1 min-w-[72px] py-1 rounded-xl font-black text-xs transition-all border flex items-center justify-center gap-1 ${
                isActive
                  ? `${theme.activeTab} shadow-md`
                  : 'bg-slate-950/80 border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              <span>{card.name}</span>
              {complete && (
                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
              )}
            </button>
          );
        })}
      </div>

      <div className="px-3 pt-2">
        <button type="button" onClick={() => setShowScanner(true)} className="w-full py-2 rounded-xl border border-pink-500/50 bg-pink-950/30 font-bold text-sm flex items-center justify-center gap-2">
          <Camera className="w-4 h-4" /> Scan {activeCard.name}
        </button>
      </div>

      {/* 5x5 Card Grid Area */}
      <div className="px-3 py-1">
        <BingoCardGrid
          card={activeCard}
          isEditable={true}
          selectedCell={selectedCell}
          shakingCell={shakingCell}
          unfilledCells={unfilledCells}
          onSelectCell={(row, col) => {
            setSelectedCell({ row, col });
            if (unfilledCells.has(`${row}-${col}`)) {
              const nextSet = new Set(unfilledCells);
              nextSet.delete(`${row}-${col}`);
              setUnfilledCells(nextSet);
            }
          }}
          onCellChange={handleCellChange}
        />
      </div>

      {cardsNeedingReview.includes(activeCard.id) && (
        <div className="mx-3 my-2 p-3 rounded-xl border border-amber-500/50 bg-amber-950/30">
          <p className="text-sm text-amber-200">Check every number against your physical card and fill in any empty boxes. Scans can make mistakes.</p>
          <button type="button" onClick={() => { confirmCardReview(activeCard.id); setSetupError(''); }} className="mt-2 px-3 py-2 rounded-lg bg-amber-500 text-slate-950 text-sm font-bold">
            I have checked this card
          </button>
        </div>
      )}

      {/* Quick Select Section for Selected Column */}
      <div className={`mx-3 my-1 ${theme.panelBackground} border rounded-2xl p-2 shadow-lg`}>
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-300">
            <span className={`px-2 py-0.2 rounded text-white font-black text-xs ${activeColBg}`}>
              {activeColLetter}
            </span>
            <span className="text-[11px]">Allowed ({activeRange.min} – {activeRange.max})</span>
          </div>
          <span className="text-[9px] text-slate-400">Tap to fill box</span>
        </div>

        {/* 15 allowed numbers buttons */}
        <div className="grid grid-cols-5 gap-1">
          {Array.from({ length: activeRange.max - activeRange.min + 1 }, (_, i) => activeRange.min + i).map((num) => {
            const isUsed = numbersInCurrentColumn.has(num);
            const isCurrentlySelectedCellVal = activeCard.grid[selectedCell.row]?.[selectedCell.col]?.value === num;

            return (
              <button
                key={num}
                onClick={() => handleQuickSelectNumber(num)}
                className={`py-1.5 text-[11px] font-black rounded-lg transition flex items-center justify-center relative ${
                  isCurrentlySelectedCellVal
                    ? `${theme.activeTab} ring-2 ring-pink-400 shadow scale-105 z-10`
                    : isUsed
                    ? 'bg-slate-950/60 text-slate-600 border border-slate-800'
                    : 'bg-slate-950 text-slate-200 hover:bg-slate-800 hover:text-white border border-slate-800/80 active:scale-95'
                }`}
              >
                <span>{num}</span>
                {isUsed && !isCurrentlySelectedCellVal && (
                  <CheckCircle2 className="w-2.5 h-2.5 text-slate-600 absolute top-0.5 right-0.5" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Dynamic Action Button */}
      <div className="px-3 pb-3 pt-1">
        {setupError && <p role="alert" className="text-rose-300 text-sm mb-2">{setupError}</p>}
        {activeCardIndex < cards.length - 1 ? (
          <button
            onClick={handleBottomAction}
            className={`w-full py-3 ${theme.accentButton} text-white font-black rounded-xl text-sm shadow-lg flex items-center justify-center gap-2 transition active:scale-95`}
          >
            <span>Next Card (Card {activeCardIndex + 2})</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            onClick={handleBottomAction}
            className={`w-full py-3 font-black rounded-xl text-sm shadow-lg flex items-center justify-center gap-2 transition ${
              allCardsComplete
                ? `${theme.accentButton} text-white active:scale-95`
                : 'bg-slate-800/60 border border-slate-700/60 text-slate-500 cursor-not-allowed'
            }`}
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Lock Cards & Start Game</span>
          </button>
        )}
      </div>

      {showScanner && <CardScanner cardIndex={activeCardIndex} onClose={() => {
        setShowScanner(false);
        setUnfilledCells(new Set());
        setSetupError('');
      }} />}

      {/* Reset Confirmation Modal */}
      <ResetConfirmModal
        isOpen={showResetModal}
        type="ALL"
        onConfirm={() => {
          resetAllCards();
          setShowResetModal(false);
          setUnfilledCells(new Set());
          setSelectedCell({ row: 0, col: 0 });
        }}
        onCancel={() => setShowResetModal(false)}
      />
    </div>
  );
};

