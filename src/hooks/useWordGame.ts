import { useState, useCallback } from 'react';

export interface Player {
	id: number;
	name: string;
}

export type GamePhase = 'setup' | 'playing' | 'gameover';

export interface PlayerResult {
	player: Player;
	rank: number;
	eliminatedRound: number | null;
	avgAnswerTime: number;
}

export interface GameStats {
	totalRounds: number;
	totalSeconds: number;
	playerResults: PlayerResult[];
}

interface EliminationEntry {
	playerId: number;
	round: number;
}

interface State {
	phase: GamePhase;
	players: Player[];
	eliminatedIds: number[];
	currentIndex: number;
	targetChosung: string;
	usedWords: string[];
	winner: Player | null;
	round: number;
	turnsInRound: number;
	playersAtRoundStart: number;
	gameStartTime: number;
	gameEndTime: number | null;
	eliminationLog: EliminationEntry[];
	playerAnswerTimes: Record<number, number[]>;
}

const initial: State = {
	phase: 'setup',
	players: [],
	eliminatedIds: [],
	currentIndex: 0,
	targetChosung: '',
	usedWords: [],
	winner: null,
	round: 1,
	turnsInRound: 0,
	playersAtRoundStart: 0,
	gameStartTime: 0,
	gameEndTime: null,
	eliminationLog: [],
	playerAnswerTimes: {},
};

const BASE_TURN_TIME = 30;
const MIN_TURN_TIME = 5;

function nextActiveIndex(players: Player[], eliminated: number[], from: number): number {
	let i = (from + 1) % players.length;
	while (eliminated.includes(players[i].id)) {
		i = (i + 1) % players.length;
	}
	return i;
}

function nextRoundState(prev: State, remaining: Player[]) {
	const newTurnsInRound = prev.turnsInRound + 1;
	const roundComplete = newTurnsInRound >= prev.playersAtRoundStart;
	return {
		round: roundComplete ? prev.round + 1 : prev.round,
		turnsInRound: roundComplete ? 0 : newTurnsInRound,
		playersAtRoundStart: roundComplete ? remaining.length : prev.playersAtRoundStart,
	};
}

function appendAnswerTime(prev: State, playerId: number, answerTime: number) {
	const existing = prev.playerAnswerTimes[playerId] ?? [];
	return { ...prev.playerAnswerTimes, [playerId]: [...existing, answerTime] };
}

export function useWordGame() {
	const [state, setState] = useState<State>(initial);

	const startGame = useCallback((players: Player[], chosung: string) => {
		setState({
			...initial,
			phase: 'playing',
			players,
			targetChosung: chosung,
			playersAtRoundStart: players.length,
			gameStartTime: Date.now(),
		});
	}, []);

	const advanceTurn = useCallback((word: string, answerTime: number) => {
		setState(prev => {
			const currentId = prev.players[prev.currentIndex].id;
			const active = prev.players.filter(p => !prev.eliminatedIds.includes(p.id));
			return {
				...prev,
				usedWords: [...prev.usedWords, word],
				currentIndex: nextActiveIndex(prev.players, prev.eliminatedIds, prev.currentIndex),
				playerAnswerTimes: appendAnswerTime(prev, currentId, answerTime),
				...nextRoundState(prev, active),
			};
		});
	}, []);

	const eliminateAndAdvance = useCallback((answerTime: number) => {
		setState(prev => {
			const { players, eliminatedIds, currentIndex } = prev;
			const currentId = players[currentIndex].id;
			const newEliminated = [...eliminatedIds, currentId];
			const remaining = players.filter(p => !newEliminated.includes(p.id));
			const newEliminationLog = [...prev.eliminationLog, { playerId: currentId, round: prev.round }];
			const newAnswerTimes = appendAnswerTime(prev, currentId, answerTime);

			if (remaining.length <= 1) {
				return {
					...prev,
					eliminatedIds: newEliminated,
					phase: 'gameover',
					winner: remaining[0] ?? null,
					gameEndTime: Date.now(),
					eliminationLog: newEliminationLog,
					playerAnswerTimes: newAnswerTimes,
				};
			}

			return {
				...prev,
				eliminatedIds: newEliminated,
				currentIndex: nextActiveIndex(players, newEliminated, currentIndex),
				eliminationLog: newEliminationLog,
				playerAnswerTimes: newAnswerTimes,
				...nextRoundState(prev, remaining),
			};
		});
	}, []);

	const resetGame = useCallback(() => {
		setState(initial);
	}, []);

	const gameStats: GameStats | null = state.phase === 'gameover' ? (() => {
		const N = state.players.length;
		const totalSeconds = state.gameEndTime
			? (state.gameEndTime - state.gameStartTime) / 1000
			: 0;

		const playerResults: PlayerResult[] = state.players.map(player => {
			const elimIndex = state.eliminationLog.findIndex(e => e.playerId === player.id);
			const isWinner = player.id === state.winner?.id;
			const rank = isWinner ? 1 : N - elimIndex;
			const elimEntry = state.eliminationLog.find(e => e.playerId === player.id);
			const times = state.playerAnswerTimes[player.id] ?? [];
			const avg = times.length > 0
				? times.reduce((a, b) => a + b, 0) / times.length
				: 0;
			return {
				player,
				rank,
				eliminatedRound: isWinner ? null : (elimEntry?.round ?? state.round),
				avgAnswerTime: Math.round(avg * 10) / 10,
			};
		}).sort((a, b) => a.rank - b.rank);

		return { totalRounds: state.round, totalSeconds, playerResults };
	})() : null;

	return {
		...state,
		activePlayers: state.players.filter(p => !state.eliminatedIds.includes(p.id)),
		currentPlayer: state.players[state.currentIndex] ?? null,
		turnTime: Math.max(MIN_TURN_TIME, BASE_TURN_TIME - (state.round - 1)),
		gameStats,
		startGame,
		advanceTurn,
		eliminateAndAdvance,
		resetGame,
	};
}
