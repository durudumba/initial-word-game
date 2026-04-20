import { useWordGame } from './hooks/useWordGame';
import { GameSetup } from './components/GameSetup';
import { GamePlay } from './components/GamePlay';
import { GameOver } from './components/GameOver';

export default function App() {
  const game = useWordGame();

  if (game.phase === 'setup') {
    return <GameSetup onStart={game.startGame} />;
  }

  if (game.phase === 'gameover') {
    return <GameOver winner={game.winner} onRestart={game.resetGame} />;
  }

  return (
    <GamePlay
      currentPlayer={game.currentPlayer!}
      players={game.players}
      eliminatedIds={game.eliminatedIds}
      targetChosung={game.targetChosung}
      usedWords={game.usedWords}
      onValidWord={game.advanceTurn}
      onInvalidWord={game.eliminateAndAdvance}
    />
  );
}
