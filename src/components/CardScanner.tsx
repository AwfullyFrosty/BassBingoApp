import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useBingoStore } from '../store/useBingoStore';
import { scanCard } from '../utils/cardScanner';

interface CardScannerProps {
  cardIndex: number;
  onClose: () => void;
}

export const CardScanner: React.FC<CardScannerProps> = ({ cardIndex, onClose }) => {
  const [photo, setPhoto] = useState<string | null>(null);
  const [bounds, setBounds] = useState({ left: 0, top: 0, right: 100, bottom: 100 });
  const [progress, setProgress] = useState('');
  const [error, setError] = useState('');
  const [scanning, setScanning] = useState(false);
  const applyScannedNumbers = useBingoStore((state) => state.applyScannedNumbers);

  useEffect(() => () => {
    if (photo) URL.revokeObjectURL(photo);
  }, [photo]);

  const scan = async () => {
    if (!photo) return;
    setScanning(true);
    setError('');
    try {
      const values = await scanCard(photo, bounds, setProgress);
      applyScannedNumbers(cardIndex, values);
      onClose();
    } catch (reason) {
      setError(`Could not scan this photo: ${reason instanceof Error ? reason.message : String(reason)}. Try another photo or enter the numbers manually.`);
    } finally {
      setScanning(false);
    }
  };

  const controls = [
    { key: 'left' as const, label: 'Left edge', min: 0, max: bounds.right - 10 },
    { key: 'right' as const, label: 'Right edge', min: bounds.left + 10, max: 100 },
    { key: 'top' as const, label: 'Top edge', min: 0, max: bounds.bottom - 10 },
    { key: 'bottom' as const, label: 'Bottom edge', min: bounds.top + 10, max: 100 },
  ];

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="scan-title" className="fixed inset-0 z-[60] bg-slate-950/95 overflow-y-auto p-4 safe-top safe-bottom">
      <div className="max-w-md mx-auto">
        <div className="flex items-center justify-between">
          <h2 id="scan-title" className="text-xl font-black">Scan Card {cardIndex + 1}</h2>
          <button type="button" aria-label="Close scanner" disabled={scanning} onClick={onClose} className="p-2 rounded-lg bg-slate-800"><X /></button>
        </div>
        <p className="text-sm text-slate-300 mt-3">Photograph one card straight on in good light. Align the green grid with the outside edges of the 5 × 5 number boxes, excluding the BINGO heading.</p>
        <label className="block mt-4 font-bold text-sm" htmlFor="card-photo">Take or choose a photo</label>
        <input id="card-photo" type="file" accept="image/*" capture="environment" disabled={scanning} className="block w-full text-sm mt-2" onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) {
            setPhoto(URL.createObjectURL(file));
            setBounds({ left: 0, top: 0, right: 100, bottom: 100 });
            setError('');
          }
        }} />
        {photo && <>
          <div className="relative mt-4 leading-none">
            <img src={photo} alt="Card photo to align" className="w-full h-auto" />
            <div className="absolute border-2 border-emerald-400 pointer-events-none grid grid-cols-5 grid-rows-5" style={{ left: `${bounds.left}%`, top: `${bounds.top}%`, width: `${bounds.right - bounds.left}%`, height: `${bounds.bottom - bounds.top}%` }}>
              {Array.from({ length: 25 }, (_, index) => <div key={index} className="border border-emerald-400/70" />)}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-2 mt-4">
            {controls.map(({ key, label, min, max }) => <label key={key} className="text-xs font-bold">{label}
              <input type="range" min={min} max={max} value={bounds[key]} disabled={scanning} onChange={(event) => setBounds({ ...bounds, [key]: Number(event.target.value) })} className="block w-full mt-1" />
            </label>)}
          </div>
          <p className="text-xs text-slate-400 mt-3">Scanning replaces the current card. Check every number against your physical card; unreadable or invalid boxes will be left empty.</p>
          <button type="button" disabled={scanning} onClick={scan} className="w-full mt-4 py-3 bg-pink-600 disabled:bg-slate-700 rounded-xl font-black">
            {scanning ? progress || 'Preparing scanner…' : 'Scan and review card'}
          </button>
        </>}
        {error && <p role="alert" className="text-rose-300 text-sm mt-3">{error}</p>}
      </div>
    </div>
  );
};
