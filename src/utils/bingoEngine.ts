import { BingoCard, BingoCell, BingoColumn, BingoGrid, COLUMNS, COLUMN_RANGES, WinningPatternDetail } from '../types/bingo';

/**
 * Returns letter (B, I, N, G, O) for a given bingo number (1-75)
 */
export function getLetterForNumber(num: number): BingoColumn | null {
  for (const col of COLUMNS) {
    const range = COLUMN_RANGES[col];
    if (num >= range.min && num <= range.max) {
      return col;
    }
  }
  return null;
}

/**
 * Creates an empty 5x5 Bingo Card grid
 */
export function createEmptyGrid(cardId: string): BingoGrid {
  const grid: BingoGrid = [];
  for (let r = 0; r < 5; r++) {
    const row: BingoCell[] = [];
    for (let c = 0; c < 5; c++) {
      const isCenter = r === 2 && c === 2;
      row.push({
        id: `${cardId}-r${r}-c${c}`,
        row: r,
        col: c,
        letter: COLUMNS[c],
        value: isCenter ? 'FREE' : ('' as unknown as number),
        isMarked: isCenter,
      });
    }
    grid.push(row);
  }
  return grid;
}

/**
 * Creates initial 3 empty bingo cards
 */
export function createInitialCards(): BingoCard[] {
  return [
    {
      id: 'card-1',
      name: 'Card 1',
      grid: createEmptyGrid('card-1'),
      isBingo: false,
      winningPatterns: [],
      bestDistanceToWin: 4,
      targetNumbersForWin: [],
    },
    {
      id: 'card-2',
      name: 'Card 2',
      grid: createEmptyGrid('card-2'),
      isBingo: false,
      winningPatterns: [],
      bestDistanceToWin: 4,
      targetNumbersForWin: [],
    },
    {
      id: 'card-3',
      name: 'Card 3',
      grid: createEmptyGrid('card-3'),
      isBingo: false,
      winningPatterns: [],
      bestDistanceToWin: 4,
      targetNumbersForWin: [],
    },
  ];
}

/**
 * Generates a random valid 5x5 bingo card for quick sample testing
 */
export function generateRandomCard(cardId: string, name: string): BingoCard {
  const grid: BingoGrid = [];

  // Pick 5 random unique numbers for each column
  const colNumbers: Record<BingoColumn, number[]> = {
    B: getRandomUniqueNumbers(COLUMN_RANGES.B.min, COLUMN_RANGES.B.max, 5),
    I: getRandomUniqueNumbers(COLUMN_RANGES.I.min, COLUMN_RANGES.I.max, 5),
    N: getRandomUniqueNumbers(COLUMN_RANGES.N.min, COLUMN_RANGES.N.max, 5),
    G: getRandomUniqueNumbers(COLUMN_RANGES.G.min, COLUMN_RANGES.G.max, 5),
    O: getRandomUniqueNumbers(COLUMN_RANGES.O.min, COLUMN_RANGES.O.max, 5),
  };

  for (let r = 0; r < 5; r++) {
    const row: BingoCell[] = [];
    for (let c = 0; c < 5; c++) {
      const colLetter = COLUMNS[c];
      const isCenter = r === 2 && c === 2;
      row.push({
        id: `${cardId}-r${r}-c${c}`,
        row: r,
        col: c,
        letter: colLetter,
        value: isCenter ? 'FREE' : colNumbers[colLetter][r],
        isMarked: isCenter,
      });
    }
    grid.push(row);
  }

  const card: BingoCard = {
    id: cardId,
    name,
    grid,
    isBingo: false,
    winningPatterns: [],
    bestDistanceToWin: 4,
    targetNumbersForWin: [],
  };

  return recalculateCardStatus(card, []);
}

function getRandomUniqueNumbers(min: number, max: number, count: number): number[] {
  const pool: number[] = [];
  for (let i = min; i <= max; i++) pool.push(i);
  const result: number[] = [];
  while (result.length < count && pool.length > 0) {
    const idx = Math.floor(Math.random() * pool.length);
    result.push(pool.splice(idx, 1)[0]);
  }
  return result;
}

/**
 * All 14 standard bingo patterns:
 * - 5 Horizontal Rows
 * - 5 Vertical Columns
 * - 2 Diagonals
 * - 4 Corners + Free Space
 */
export function getAllPatterns(): { name: string; coordinates: [number, number][] }[] {
  const patterns: { name: string; coordinates: [number, number][] }[] = [];

  // 5 Rows
  for (let r = 0; r < 5; r++) {
    patterns.push({
      name: `Row ${r + 1}`,
      coordinates: [
        [r, 0],
        [r, 1],
        [r, 2],
        [r, 3],
        [r, 4],
      ],
    });
  }

  // 5 Columns
  for (let c = 0; c < 5; c++) {
    patterns.push({
      name: `Column ${COLUMNS[c]}`,
      coordinates: [
        [0, c],
        [1, c],
        [2, c],
        [3, c],
        [4, c],
      ],
    });
  }

  // 2 Diagonals
  patterns.push({
    name: 'Main Diagonal',
    coordinates: [
      [0, 0],
      [1, 1],
      [2, 2],
      [3, 3],
      [4, 4],
    ],
  });

  patterns.push({
    name: 'Anti Diagonal',
    coordinates: [
      [0, 4],
      [1, 3],
      [2, 2],
      [3, 1],
      [4, 0],
    ],
  });

  // 4 Corners + Center Free space
  patterns.push({
    name: '4 Corners + Free',
    coordinates: [
      [0, 0],
      [0, 4],
      [2, 2],
      [4, 0],
      [4, 4],
    ],
  });

  return patterns;
}

/**
 * Calculates win status, closest distance to win, winning cells and target numbers for a card
 */
export function recalculateCardStatus(card: BingoCard, calledNumbers: number[]): BingoCard {
  const calledSet = new Set(calledNumbers);
  const patterns = getAllPatterns();

  // 1. Mark cells in grid based on called numbers and FREE space
  const updatedGrid: BingoGrid = card.grid.map((row, r) =>
    row.map((cell, c) => {
      const isCenter = r === 2 && c === 2;
      const isMarked = isCenter || (typeof cell.value === 'number' && calledSet.has(cell.value));
      return {
        ...cell,
        isMarked,
        isWinningCell: false,
      };
    })
  );

  let minUnmarked = 5;
  const targetNumbersSet = new Set<number>();
  const winningPatterns: string[] = [];
  const winningCellsCoords = new Set<string>();

  const patternEvaluations: WinningPatternDetail[] = [];

  for (const pattern of patterns) {
    let unmarkedCount = 0;
    const needed: number[] = [];

    for (const [r, c] of pattern.coordinates) {
      const cell = updatedGrid[r][c];
      if (!cell.isMarked) {
        unmarkedCount++;
        if (typeof cell.value === 'number') {
          needed.push(cell.value);
        }
      }
    }

    patternEvaluations.push({
      patternName: pattern.name,
      cells: pattern.coordinates,
      unmarkedCount,
      neededNumbers: needed,
    });

    if (unmarkedCount === 0) {
      winningPatterns.push(pattern.name);
      for (const [r, c] of pattern.coordinates) {
        winningCellsCoords.add(`${r}-${c}`);
      }
    }

    if (unmarkedCount < minUnmarked) {
      minUnmarked = unmarkedCount;
    }
  }

  // Collect target numbers for patterns that are tied for best distance
  for (const evalResult of patternEvaluations) {
    if (evalResult.unmarkedCount === minUnmarked && minUnmarked > 0) {
      for (const num of evalResult.neededNumbers) {
        targetNumbersSet.add(num);
      }
    }
  }

  // Flag winning cells in grid
  const finalizedGrid = updatedGrid.map((row, r) =>
    row.map((cell, c) => ({
      ...cell,
      isWinningCell: winningCellsCoords.has(`${r}-${c}`),
    }))
  );

  return {
    ...card,
    grid: finalizedGrid,
    isBingo: winningPatterns.length > 0,
    winningPatterns,
    bestDistanceToWin: winningPatterns.length > 0 ? 0 : minUnmarked,
    targetNumbersForWin: Array.from(targetNumbersSet).sort((a, b) => a - b),
  };
}

/**
 * Validates a card to ensure all 24 numbers are filled and fit column boundaries with no duplicates
 */
export function validateCard(card: BingoCard): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];
  const seenNumbers = new Set<number>();

  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      if (r === 2 && c === 2) continue; // Free space

      const cell = card.grid[r][c];
      const val = Number(cell.value);
      const col = COLUMNS[c];
      const range = COLUMN_RANGES[col];

      if (!val || isNaN(val)) {
        errors.push(`${card.name}: Missing number at row ${r + 1}, column ${col}`);
        continue;
      }

      if (val < range.min || val > range.max) {
        errors.push(`${card.name}: ${col} numbers must be between ${range.min} and ${range.max} (got ${val})`);
      }

      if (seenNumbers.has(val)) {
        errors.push(`${card.name}: Duplicate number ${val} in column ${col}`);
      } else {
        seenNumbers.add(val);
      }
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}
