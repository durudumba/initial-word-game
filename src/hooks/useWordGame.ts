import { useState, useCallback } from 'react';

export interface Player {
  id: number;
  name: string;
}

export type GamePhase = 'setup' | 'playing' | 'gameover';

interface State {
  phase: GamePhase;
  players: Player[];
  eliminatedIds: number[];
  currentIndex: number;
  targetChosung: string;
  usedWords: string[];
  winner: Player | null;
}

const initial: State = {
  phase: 'setup',
  players: [],
  eliminatedIds: [],
  currentIndex: 0,
  targetChosung: '',
  usedWords: [],
  winner: null,
};

function nextActiveIndex(players: Player[], eliminated: number[], from: number): number {
  let i = (from + 1) % players.length;
  while (eliminated.includes(players[i].id)) {
    i = (i + 1) % players.length;
  }
  return i;
}

export function useWordGame() {
  const [state, setState] = useState<State>(initial);

  const startGame = useCallback((players: Player[], chosung: string) => {
    setState({ ...initial, phase: 'playing', players, targetChosung: chosung });
  }, []);

  const advanceTurn = useCallback((word: string) => {
    setState(prev => ({
      ...prev,
      usedWords: [...prev.usedWords, word],
      currentIndex: nextActiveIndex(prev.players, prev.eliminatedIds, prev.currentIndex),
    }));
  }, []);

  const eliminateAndAdvance = useCallback(() => {
    setState(prev => {
      const { players, eliminatedIds, currentIndex } = prev;
      const newEliminated = [...eliminatedIds, players[currentIndex].id];
      const remaining = players.filter(p => !newEliminated.includes(p.id));

      if (remaining.length <= 1) {
        return {
          ...prev,
          eliminatedIds: newEliminated,
          phase: 'gameover',
          winner: remaining[0] ?? null,
        };
      }

      return {
        ...prev,
        eliminatedIds: newEliminated,
        currentIndex: nextActiveIndex(players, newEliminated, currentIndex),
      };
    });
  }, []);

  const resetGame = useCallback(() => setState(initial), []);

  return {
    ...state,
    activePlayers: state.players.filter(p => !state.eliminatedIds.includes(p.id)),
    currentPlayer: state.players[state.currentIndex] ?? null,
    startGame,
    advanceTurn,
    eliminateAndAdvance,
    resetGame,
  };
}
