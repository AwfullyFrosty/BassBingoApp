import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { BingoCard } from '../types/bingo';
import { ThemeId, EDM_THEMES, ThemeColors } from '../types/themes';
import {
  createInitialCards,
  generateRandomCard,
  recalculateCardStatus,
  validateCard,
} from '../utils/bingoEngine';

interface BingoStore {
  cards: BingoCard[];
  calledNumbers: number[];
  activeCardIndex: number;
  isGameActive: boolean;
  roundNumber: number;
  newWinningCards: BingoCard[];
  showWinModal: boolean;
  currentThemeId: ThemeId;
  cardsNeedingReview: string[];

  // Actions
  setTheme: (themeId: ThemeId) => void;
  getTheme: () => ThemeColors;
  setActiveCardIndex: (index: number) => void;
  setCardCount: (count: number) => void;
  updateCellNumber: (cardIndex: number, row: number, col: number, value: number | '') => void;
  applyScannedNumbers: (cardIndex: number, values: (number | '')[][]) => void;
  confirmCardReview: (cardId: string) => void;
  callNumber: (num: number) => void;
  undoCalledNumber: (num: number) => void;
  startGame: () => { success: boolean; errors: string[] };
  resetRound: () => void;
  resetAllCards: () => void;
  generateSampleCards: () => void;
  closeWinModal: () => void;
}

export const useBingoStore = create<BingoStore>()(
  persist(
    (set, get) => ({
      cards: [],
      calledNumbers: [],
      activeCardIndex: 0,
      isGameActive: false,
      roundNumber: 1,
      newWinningCards: [],
      showWinModal: false,
      currentThemeId: 'bass-drop',
      cardsNeedingReview: [],

      setTheme: (themeId: ThemeId) => {
        set({ currentThemeId: themeId });
      },

      getTheme: () => {
        const id = get().currentThemeId || 'bass-drop';
        return EDM_THEMES[id] || EDM_THEMES['bass-drop'];
      },

      setActiveCardIndex: (index: number) => {
        set({ activeCardIndex: index });
      },

      setCardCount: (count: number) => {
        if (!Number.isInteger(count) || count < 1 || count > 20) {
          throw new Error('Card count must be between 1 and 20.');
        }
        set({ cards: createInitialCards(count), activeCardIndex: 0, cardsNeedingReview: [] });
      },

      updateCellNumber: (cardIndex: number, row: number, col: number, value: number | '') => {
        const { cards, calledNumbers } = get();
        const updatedCards = [...cards];
        const targetCard = { ...updatedCards[cardIndex] };
        const updatedGrid = targetCard.grid.map((r) => [...r]);

        updatedGrid[row][col] = {
          ...updatedGrid[row][col],
          value,
        };

        targetCard.grid = updatedGrid;
        updatedCards[cardIndex] = recalculateCardStatus(targetCard, calledNumbers);

        set({ cards: updatedCards });
      },

      applyScannedNumbers: (cardIndex, values) => {
        const { cards, calledNumbers } = get();
        const updatedCards = [...cards];
        const card = updatedCards[cardIndex];
        const grid = card.grid.map((row, r) =>
          row.map((cell, c) => ({
            ...cell,
            value: r === 2 && c === 2 ? 'FREE' as const : values[r][c],
          }))
        );
        updatedCards[cardIndex] = recalculateCardStatus({ ...card, grid }, calledNumbers);
        set({ cards: updatedCards, cardsNeedingReview: [...new Set([...get().cardsNeedingReview, card.id])] });
      },

      confirmCardReview: (cardId) => {
        set({ cardsNeedingReview: get().cardsNeedingReview.filter((id) => id !== cardId) });
      },

      callNumber: (num: number) => {
        const { calledNumbers, cards } = get();
        if (calledNumbers.includes(num)) return; // Already called

        const newCalledNumbers = [...calledNumbers, num];
        const previousWinStates = cards.map((c) => c.isBingo);

        const updatedCards = cards.map((card) =>
          recalculateCardStatus(card, newCalledNumbers)
        );

        // Detect if any card just achieved a new Bingo
        const freshlyWonCards = updatedCards.filter(
          (card, idx) => card.isBingo && !previousWinStates[idx]
        );

        set({
          calledNumbers: newCalledNumbers,
          cards: updatedCards,
          ...(freshlyWonCards.length > 0 && {
            newWinningCards: freshlyWonCards,
            showWinModal: true,
          }),
        });

        // Trigger vibration if supported on mobile
        if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
          if (freshlyWonCards.length > 0) {
            navigator.vibrate([100, 50, 100, 50, 200]);
          } else {
            navigator.vibrate(30);
          }
        }
      },

      undoCalledNumber: (num: number) => {
        const { calledNumbers, cards } = get();
        const newCalledNumbers = calledNumbers.filter((n) => n !== num);
        const updatedCards = cards.map((card) =>
          recalculateCardStatus(card, newCalledNumbers)
        );

        set({
          calledNumbers: newCalledNumbers,
          cards: updatedCards,
        });
      },

      startGame: () => {
        const { cards, cardsNeedingReview } = get();
        const allErrors: string[] = [];

        if (cardsNeedingReview.length > 0) {
          allErrors.push('Review and confirm every scanned card before starting.');
        }
        for (const card of cards) {
          const { isValid, errors } = validateCard(card);
          if (!isValid) {
            allErrors.push(...errors);
          }
        }

        if (cards.length === 0) {
          allErrors.push('Choose how many cards to play first.');
        }
        if (allErrors.length > 0) {
          return { success: false, errors: allErrors };
        }

        // Initialize cards for clean round
        const readyCards = cards.map((c) => recalculateCardStatus(c, []));

        set({
          isGameActive: true,
          calledNumbers: [],
          cards: readyCards,
          showWinModal: false,
          newWinningCards: [],
          cardsNeedingReview: [],
        });

        return { success: true, errors: [] };
      },

      resetRound: () => {
        const { cards, roundNumber } = get();
        // Clear all marks from cards but preserve filled numbers
        const cleanCards = cards.map((c) => recalculateCardStatus(c, []));

        set({
          calledNumbers: [],
          cards: cleanCards,
          roundNumber: roundNumber + 1,
          showWinModal: false,
          newWinningCards: [],
        });
      },

      resetAllCards: () => {
        set({
          cards: [],
          calledNumbers: [],
          isGameActive: false,
          roundNumber: 1,
          activeCardIndex: 0,
          showWinModal: false,
          newWinningCards: [],
          cardsNeedingReview: [],
        });
      },

      generateSampleCards: () => {
        const sampleCards = get().cards.map((card) => generateRandomCard(card.id, card.name));
        set({ cards: sampleCards, cardsNeedingReview: [] });
      },

      closeWinModal: () => {
        set({ showWinModal: false });
      },
    }),
    {
      name: 'bass-bingo-storage-v1',
    }
  )
);
