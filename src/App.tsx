import React from 'react';
import { useBingoStore } from './store/useBingoStore';
import { CardSetupView } from './components/CardSetupView';
import { GameView } from './components/GameView';
import { CardCountView } from './components/CardCountView';

export const App: React.FC = () => {
  const { isGameActive, cards } = useBingoStore();

  return (
    <div className="min-h-screen min-h-[100dvh] bg-slate-950 text-slate-100">
      {cards.length === 0 ? <CardCountView /> : isGameActive ? <GameView /> : <CardSetupView />}
    </div>
  );
};

export default App;
