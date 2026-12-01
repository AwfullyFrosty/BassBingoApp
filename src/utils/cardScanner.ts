import workerPath from 'tesseract.js/dist/worker.min.js?url';
import corePath from 'tesseract.js-core/tesseract-core-lstm.wasm.js?url';
import languagePath from '@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz?url';
import { COLUMNS, COLUMN_RANGES } from '../types/bingo';

interface Bounds {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export async function scanCard(photo: string, bounds: Bounds, onProgress: (message: string) => void): Promise<(number | '')[][]> {
  const image = new Image();
  image.src = photo;
  await image.decode();

  const { createWorker, OEM, PSM } = await import('tesseract.js');
  onProgress('Loading scanner…');
  let rejectInitialization: (reason: Error) => void = () => {};
  const initializationFailure = new Promise<never>((_, reject) => {
    rejectInitialization = reject;
  });
  let abandoned = false;
  const workerPromise = createWorker('eng', OEM.LSTM_ONLY, {
    workerPath,
    corePath,
    langPath: languagePath.slice(0, languagePath.lastIndexOf('/')),
    errorHandler: (error) => rejectInitialization(new Error(String(error))),
  }).then(async (worker) => {
    if (abandoned) await worker.terminate();
    return worker;
  });
  const timeout = window.setTimeout(() => rejectInitialization(new Error('Scanner initialization timed out')), 30000);
  let worker;
  try {
    worker = await Promise.race([workerPromise, initializationFailure]);
  } catch (error) {
    abandoned = true;
    throw error;
  } finally {
    window.clearTimeout(timeout);
  }
  try {
    await worker.setParameters({ tessedit_pageseg_mode: PSM.SINGLE_LINE, tessedit_char_whitelist: '0123456789', user_defined_dpi: '300' });
    const canvas = document.createElement('canvas');
    canvas.width = 200;
    canvas.height = 200;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Image processing is unavailable');
    const left = image.naturalWidth * bounds.left / 100;
    const top = image.naturalHeight * bounds.top / 100;
    const cellWidth = image.naturalWidth * (bounds.right - bounds.left) / 500;
    const cellHeight = image.naturalHeight * (bounds.bottom - bounds.top) / 500;
    const values: (number | '')[][] = Array.from({ length: 5 }, () => Array<number | ''>(5).fill(''));
    const seen = new Set<number>();
    let completed = 0;
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < 5; col++) {
        if (row === 2 && col === 2) continue;
        onProgress(`Scanning box ${++completed} of 24…`);
        context.fillStyle = 'white';
        context.fillRect(0, 0, 200, 200);
        context.drawImage(image, left + cellWidth * (col + 0.1), top + cellHeight * (row + 0.1), cellWidth * 0.8, cellHeight * 0.8, 10, 10, 180, 180);
        const result = await worker.recognize(canvas);
        const text = result.data.text.trim();
        const number = Number(text);
        const range = COLUMN_RANGES[COLUMNS[col]];
        if (/^\d{1,2}$/.test(text) && result.data.confidence >= 45 && number >= range.min && number <= range.max && !seen.has(number)) {
          values[row][col] = number;
          seen.add(number);
        }
      }
    }
    return values;
  } finally {
    await worker.terminate();
  }
}
