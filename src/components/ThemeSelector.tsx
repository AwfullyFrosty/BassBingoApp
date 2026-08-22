import React, { useState, useRef, useEffect } from 'react';
import { useBingoStore } from '../store/useBingoStore';
import { EDM_THEMES, ThemeId } from '../types/themes';
import { Palette, Check } from 'lucide-react';

export const ThemeSelector: React.FC = () => {
  const { currentThemeId, setTheme } = useBingoStore();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const currentTheme = EDM_THEMES[currentThemeId] || EDM_THEMES['bass-drop'];

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-900/90 border border-slate-700/80 hover:border-slate-500 text-xs font-bold text-slate-200 transition shadow-sm active:scale-95"
        title="Change EDM Color Theme"
      >
        <span className="text-sm">{currentTheme.emoji}</span>
        <Palette className="w-3.5 h-3.5 text-slate-400" />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-1.5 w-48 rounded-2xl bg-slate-900/95 backdrop-blur-md border border-slate-700/80 shadow-2xl py-1 z-[9999] animate-in fade-in zoom-in-95 duration-150">
          <div className="px-3 py-1.5 border-b border-slate-800 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            Select a coool color theme!
          </div>
          {Object.values(EDM_THEMES).map((theme) => {
            const isSelected = theme.id === currentThemeId;
            return (
              <button
                key={theme.id}
                onClick={() => {
                  setTheme(theme.id as ThemeId);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2 text-xs font-semibold text-left transition ${
                  isSelected
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-sm">{theme.emoji}</span>
                  <span className="truncate">{theme.name.split('/')[0].trim()}</span>
                </div>
                {isSelected && <Check className="w-3.5 h-3.5 text-pink-400" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
