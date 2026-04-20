import { useState } from 'react';
import { Player } from '../hooks/useWordGame';
import { CHOSUNG_LIST } from '../utils/korean';

interface Props {
  onStart: (players: Player[], chosung: string) => void;
}

export function GameSetup({ onStart }: Props) {
  const [playerCount, setPlayerCount] = useState(2);
  const [names, setNames] = useState(['플레이어 1', '플레이어 2', '', '', '', '']);
  const [chosung, setChosung] = useState('');

  const updateName = (i: number, value: string) => {
    const next = [...names];
    next[i] = value;
    setNames(next);
  };

  const handleStart = () => {
    if (!chosung) return;
    const players: Player[] = Array.from({ length: playerCount }, (_, i) => ({
      id: i + 1,
      name: names[i].trim() || `플레이어 ${i + 1}`,
    }));
    onStart(players, chosung);
  };

  return (
    <div className="setup">
      <h1 className="game-title">초성 게임</h1>

      <section className="setup-section">
        <h2>플레이어 수</h2>
        <div className="player-count-control">
          <button
            className="count-btn"
            onClick={() => setPlayerCount(c => Math.max(1, c - 1))}
          >−</button>
          <span className="count-display">{playerCount}명</span>
          <button
            className="count-btn"
            onClick={() => setPlayerCount(c => Math.min(6, c + 1))}
          >+</button>
        </div>
      </section>

      <section className="setup-section">
        <h2>이름 설정</h2>
        <div className="name-inputs">
          {Array.from({ length: playerCount }, (_, i) => (
            <input
              key={i}
              className="name-input"
              value={names[i]}
              onChange={e => updateName(i, e.target.value)}
              placeholder={`플레이어 ${i + 1}`}
            />
          ))}
        </div>
      </section>

      <section className="setup-section">
        <h2>초성 선택</h2>
        <div className="chosung-grid">
          {CHOSUNG_LIST.map(c => (
            <button
              key={c}
              className={`chosung-btn${chosung === c ? ' selected' : ''}`}
              onClick={() => setChosung(c)}
            >
              {c}
            </button>
          ))}
        </div>
      </section>

      <button
        className="start-btn"
        onClick={handleStart}
        disabled={!chosung}
      >
        게임 시작
      </button>
    </div>
  );
}
