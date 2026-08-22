import React from 'react';
import { useBingoStore } from './store/useBingoStore';
import { CardSetupView } from './components/CardSetupView';
import { GameView } from './components/GameView';

export const App: React.FC = () => {
  const { isGameActive } = useBingoStore();

  return (
    <div className="min-h-screen min-h-[100dvh] bg-slate-950 text-slate-100">
      {isGameActive ? <GameView /> : <CardSetupView />}
    </div>
  );
};

export default App;
