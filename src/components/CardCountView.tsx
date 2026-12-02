import React, { useState } from 'react';
import { useBingoStore } from '../store/useBingoStore';
import { ThemeSelector } from './ThemeSelector';

export const CardCountView: React.FC = () => {
  const [count, setCount] = useState('');
  const { setCardCount, getTheme } = useBingoStore();
  const number = Number(count);
  const valid = /^\d+$/.test(count) && Number.isInteger(number) && number >= 1 && number <= 20;

  return (
    <div className={`min-h-[100dvh] max-w-md mx-auto ${getTheme().background} text-slate-100`}>
      <header className="px-4 safe-top pb-3 flex justify-between items-center border-b border-slate-800">
        <h1 className="text-lg font-black text-white">BASS BINGO</h1>
        <ThemeSelector />
      </header>
      <form className="px-5 py-12" onSubmit={(event) => {
        event.preventDefault();
        if (valid) setCardCount(number);
      }}>
        <h2 className="text-2xl font-black text-white">How many cards are you playing?</h2>
        <p className="text-sm text-slate-400 mt-2">Enter a number from 1 to 20.</p>
        <label htmlFor="card-count" className="block text-sm font-bold mt-6 mb-2">Number of cards</label>
        <input
          id="card-count"
          type="number"
          inputMode="numeric"
          min="1"
          max="20"
          step="1"
          required
          value={count}
          onChange={(event) => setCount(event.target.value)}
          className="w-full rounded-xl bg-slate-950 border border-slate-700 p-3 text-white text-lg"
        />
        <button type="submit" disabled={!valid} className={`w-full mt-5 py-3 rounded-xl font-black ${valid ? getTheme().accentButton : 'bg-slate-800 text-slate-500'}`}>
          Set up cards
        </button>
      </form>
    </div>
  );
};
