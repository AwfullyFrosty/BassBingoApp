import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ResetConfirmModalProps {
  isOpen: boolean;
  type: 'ROUND' | 'ALL';
  onConfirm: () => void;
  onCancel: () => void;
}

export const ResetConfirmModal: React.FC<ResetConfirmModalProps> = ({
  isOpen,
  type,
  onConfirm,
  onCancel,
}) => {
  if (!isOpen) return null;

  const isRound = type === 'ROUND';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-2xl relative">
        <button
          onClick={onCancel}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-full bg-slate-800/60"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="w-12 h-12 bg-rose-500/10 border border-rose-500/30 rounded-2xl flex items-center justify-center mx-auto mb-3">
          <AlertTriangle className="w-6 h-6 text-rose-400" />
        </div>

        <h3 className="text-xl font-bold text-white text-center mb-1">
          {isRound ? 'Reset Current Round?' : 'Clear All 3 Cards?'}
        </h3>

        <p className="text-slate-400 text-xs text-center mb-5 leading-relaxed">
          {isRound
            ? 'This will clear all marked numbers and called history to start a new game, but keeps your 3 card layouts intact.'
            : 'This will completely erase all numbers on your 3 cards and return you to the card setup screen.'}
        </p>

        <div className="flex gap-2">
          <button
            onClick={onCancel}
            className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-xl text-sm transition"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className={`flex-1 py-2.5 font-bold rounded-xl text-sm transition text-white ${
              isRound
                ? 'bg-blue-600 hover:bg-blue-500 shadow-md shadow-blue-600/20'
                : 'bg-rose-600 hover:bg-rose-500 shadow-md shadow-rose-600/20'
            }`}
          >
            {isRound ? 'Reset Round' : 'Clear Everything'}
          </button>
        </div>
      </div>
    </div>
  );
};
