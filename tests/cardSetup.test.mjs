import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

let server;
let store;

before(async () => {
  const data = new Map();
  const localStorage = {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
    removeItem: (key) => data.delete(key),
  };
  globalThis.window = { localStorage };
  server = await createServer({ server: { middlewareMode: true }, logLevel: 'silent' });
  ({ useBingoStore: store } = await server.ssrLoadModule('/src/store/useBingoStore.ts'));
});

after(async () => {
  await server?.close();
});

test('card count is chosen explicitly and bounded to 1–20', () => {
  store.getState().resetAllCards();
  assert.equal(store.getState().cards.length, 0);
  assert.equal(store.getState().startGame().success, false);
  for (const invalid of [0, 21, 1.5]) {
    assert.throws(() => store.getState().setCardCount(invalid));
  }
  for (const count of [1, 20]) {
    store.getState().setCardCount(count);
    assert.equal(store.getState().cards.length, count);
    assert.equal(store.getState().cards[count - 1].name, `Card ${count}`);
  }
});

test('scanned cards must be reviewed and valid before starting', () => {
  store.getState().setCardCount(1);
  const values = Array.from({ length: 5 }, (_, row) =>
    Array.from({ length: 5 }, (_, col) => col * 15 + row + 1)
  );
  values[0][0] = '';
  store.getState().applyScannedNumbers(0, values);
  assert.equal(store.getState().cards[0].grid[2][2].value, 'FREE');
  assert.equal(store.getState().startGame().success, false);
  store.getState().confirmCardReview('card-1');
  assert.equal(store.getState().startGame().success, false);
  values[0][0] = 1;
  store.getState().applyScannedNumbers(0, values);
  assert.equal(store.getState().startGame().success, false);
  store.getState().confirmCardReview('card-1');
  assert.equal(store.getState().startGame().success, true);
  store.getState().callNumber(1);
  assert.equal(store.getState().cards[0].grid[0][0].isMarked, true);
  store.getState().resetRound();
  assert.equal(store.getState().cards[0].grid[0][0].value, 1);
  assert.equal(store.getState().cards[0].grid[0][0].isMarked, false);
  store.getState().resetAllCards();
  assert.equal(store.getState().cards.length, 0);
  assert.equal(store.getState().cardsNeedingReview.length, 0);
});
