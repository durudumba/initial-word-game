import { useWordGame } from './hooks/useWordGame';
import { GameSetup } from './components/GameSetup';
import { GamePlay } from './components/GamePlay';
import { GameOver } from './components/GameOver';
import { SpeechTest } from './components/SpeechTest';

const IS_TEST = new URLSearchParams(window.location.search).has('test');

export default function App() {
  const game = useWordGame();

  if (IS_TEST) return <SpeechTest />;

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
