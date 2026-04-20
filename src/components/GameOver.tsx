import { Player } from '../hooks/useWordGame';

interface Props {
  winner: Player | null;
  onRestart: () => void;
}

export function GameOver({ winner, onRestart }: Props) {
  return (
    <div className="gameover">
      <div className="gameover-card">
        <div className="gameover-icon">{winner ? '🏆' : '💀'}</div>
        <h1>게임 종료!</h1>
        {winner ? (
          <>
            <p className="winner-name">{winner.name}</p>
            <p className="winner-label">최후의 승자!</p>
          </>
        ) : (
          <p className="winner-label">모든 플레이어 탈락</p>
        )}
        <button className="restart-btn" onClick={onRestart}>
          다시 하기
        </button>
      </div>
    </div>
  );
}
