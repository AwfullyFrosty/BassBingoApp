import React from 'react';
import { useBingoStore } from './store/useBingoStore';
import { CardSetupView } from './components/CardSetupView';
import { GameView } from './components/GameView';

export const App: React.FC = () => {
  const { isGameActive } = useBingoStore();

  return (
    <div className="min-h-screen bg-slate-950">
      {isGameActive ? <GameView /> : <CardSetupView />}
    </div>
  );
};

export default App;
