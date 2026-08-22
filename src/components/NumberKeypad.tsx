import React, { useState } from 'react';
import { useBingoStore } from '../store/useBingoStore';
import { getLetterForNumber } from '../utils/bingoEngine';
import { COLUMNS } from '../types/bingo';
import { Delete, Check, Grid } from 'lucide-react';

export const NumberKeypad: React.FC = () => {
  const { callNumber, calledNumbers, getTheme } = useBingoStore();
  const theme = getTheme();
  const [typedInput, setTypedInput] = useState<string>('');
  const [showQuickGrid, setShowQuickGrid] = useState<boolean>(false);
  const [activeQuickCol, setActiveQuickCol] = useState<'ALL' | 'B' | 'I' | 'N' | 'G' | 'O'>('ALL');

  const handleDigit = (digit: string) => {
    if (typedInput.length < 2) {
      const next = typedInput + digit;
      setTypedInput(next);
    }
  };

  const handleBackspace = () => {
    setTypedInput((prev) => prev.slice(0, -1));
  };

  const handleClear = () => {
    setTypedInput('');
  };

  const handleSubmit = () => {
    const num = Number(typedInput);
    if (num >= 1 && num <= 75) {
      callNumber(num);
      setTypedInput('');
    }
  };

  const parsedNum = Number(typedInput);
  const letter = parsedNum ? getLetterForNumber(parsedNum) : null;
  const isAlreadyCalled = parsedNum ? calledNumbers.includes(parsedNum) : false;
  const isValidNumber = parsedNum >= 1 && parsedNum <= 75;

  return (
    <div className={`w-full max-w-sm mx-auto ${theme.panelBackground} border rounded-xl p-1.5 shadow-xl transition-colors duration-300`}>
      {/* Input Display Bar */}
      <div className="flex items-center justify-between bg-slate-950/90 border border-slate-800 rounded-lg px-2 py-1 mb-1">
        <div className="flex items-center gap-1.5">
          {letter && (
            <span
              className={`px-1.5 py-0.2 rounded text-white font-black text-[11px] ${
                theme.columns[letter] || 'bg-slate-800'
              }`}
            >
              {letter}
            </span>
          )}
          <span className="text-base font-mono font-bold tracking-wider text-white min-w-[2.5ch]">
            {typedInput || <span className="text-slate-600 font-sans text-xs font-normal">Enter #</span>}
          </span>
          {isAlreadyCalled && (
            <span className="text-[9px] text-amber-400 font-medium">Called!</span>
          )}
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => setShowQuickGrid(!showQuickGrid)}
            className="p-1 rounded-md bg-slate-800 text-slate-300 hover:text-white transition"
            title="Toggle Full 1-75 Grid"
          >
            <Grid className="w-3 h-3" />
          </button>
          {typedInput.length > 0 && (
            <button
              onClick={handleBackspace}
              className="p-1 rounded-md bg-slate-800 text-slate-300 hover:text-rose-400 transition"
            >
              <Delete className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* Quick Grid Modal or Direct 1-75 Drawer */}
      {showQuickGrid ? (
        <div className="bg-slate-950 rounded-lg p-1 border border-slate-800 max-h-36 overflow-y-auto">
          <div className="flex gap-0.5 mb-1">
            <button
              onClick={() => setActiveQuickCol('ALL')}
              className={`flex-1 py-0.5 text-[9px] font-bold rounded ${
                activeQuickCol === 'ALL' ? 'bg-fuchsia-600 text-white' : 'bg-slate-800 text-slate-400'
              }`}
            >
              ALL
            </button>
            {COLUMNS.map((col) => (
              <button
                key={col}
                onClick={() => setActiveQuickCol(col)}
                className={`flex-1 py-0.5 text-[9px] font-bold rounded ${
                  activeQuickCol === col ? theme.columns[col] + ' text-white' : 'bg-slate-800 text-slate-400'
                }`}
              >
                {col}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-5 gap-0.5 text-center">
            {Array.from({ length: 75 }, (_, i) => i + 1)
              .filter((n) => {
                if (activeQuickCol === 'ALL') return true;
                return getLetterForNumber(n) === activeQuickCol;
              })
              .map((n) => {
                const called = calledNumbers.includes(n);
                return (
                  <button
                    key={n}
                    disabled={called}
                    onClick={() => {
                      callNumber(n);
                    }}
                    className={`py-0.5 text-[10px] font-bold rounded transition ${
                      called
                        ? 'bg-slate-900 text-slate-600 cursor-not-allowed line-through'
                        : 'bg-slate-800 text-slate-200 hover:bg-pink-600 hover:text-white active:scale-95'
                    }`}
                  >
                    {n}
                  </button>
                );
              })}
          </div>
        </div>
      ) : (
        /* Standard Ultra-Compact 1-9 Number Keypad */
        <div className="grid grid-cols-3 gap-0.5">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
            <button
              key={digit}
              onClick={() => handleDigit(digit)}
              className="py-1 bg-slate-950 hover:bg-slate-800 active:bg-pink-600 border border-slate-800/80 rounded-md text-sm font-bold text-white transition active:scale-95"
            >
              {digit}
            </button>
          ))}
          <button
            onClick={handleClear}
            className="py-1 bg-slate-950/80 hover:bg-rose-950/40 border border-slate-800/80 rounded-md text-[10px] font-bold text-slate-400 hover:text-rose-400 transition"
          >
            CLR
          </button>
          <button
            onClick={() => handleDigit('0')}
            className="py-1 bg-slate-950 hover:bg-slate-800 active:bg-pink-600 border border-slate-800/80 rounded-md text-sm font-bold text-white transition active:scale-95"
          >
            0
          </button>
          <button
            disabled={!isValidNumber || isAlreadyCalled}
            onClick={handleSubmit}
            className={`py-1 flex items-center justify-center rounded-md text-xs font-black transition ${
              isValidNumber && !isAlreadyCalled
                ? `${theme.accentButton} shadow-md active:scale-95`
                : 'bg-slate-800/50 text-slate-600 cursor-not-allowed border border-slate-800'
            }`}
          >
            <Check className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};
