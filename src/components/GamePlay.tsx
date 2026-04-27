import { useCallback, useEffect, useRef, useState } from 'react';
import { Player } from '../hooks/useWordGame';
import { ValidationResult, validateWord } from '../utils/korean';
import { useWordDict } from '../hooks/useWordDict';

const MAX_COUNT_WRONG_ANSWER = 3;

type TurnPhase = 'waiting' | 'result';

interface Feedback {
	result: ValidationResult;
	playerName: string;
	remainingAttempts?: number;
}

interface Props {
	currentPlayer: Player;
	players: Player[];
	eliminatedIds: number[];
	targetChosung: string;
	usedWords: string[];
	round: number;
	turnTime: number;
	onValidWord: (word: string, answerTime: number) => void;
	onInvalidWord: (answerTime: number) => void;
}

const REASON_TEXT: Record<string, string> = {
	duplicate: '이미 사용된 단어예요',
	wrong_chosung: '초성이 맞지 않아요',
	invalid_word: '올바르지 않은 단어예요',
};

export function GamePlay({
	currentPlayer,
	players,
	eliminatedIds,
	targetChosung,
	usedWords,
	round,
	turnTime,
	onValidWord,
	onInvalidWord,
}: Props) {
	const [turnPhase, setTurnPhase] = useState<TurnPhase>('waiting');
	const [inputWord, setInputWord] = useState('');
	const [feedback, setFeedback] = useState<Feedback | null>(null);
	const [wrongCount, setWrongCount] = useState(0);
	const [timeLeft, setTimeLeft] = useState(turnTime);
	const [timerRunning, setTimerRunning] = useState(false);
	const [eliminatedName, setEliminatedName] = useState<string | null>(null);

	const { wordSet, loading: dictLoading } = useWordDict(targetChosung.length);

	const processingRef = useRef(false);
	const feedbackTimerRef = useRef<ReturnType<typeof setTimeout>>();
	const inputRef = useRef<HTMLInputElement>(null);
	const turnStartRef = useRef<number>(0);
	const currentPlayerRef = useRef(currentPlayer);
	const turnTimeRef = useRef(turnTime);
	const onInvalidWordRef = useRef(onInvalidWord);

	currentPlayerRef.current = currentPlayer;
	turnTimeRef.current = turnTime;
	onInvalidWordRef.current = onInvalidWord;

	const focusInput = () => setTimeout(() => inputRef.current?.focus(), 0);

	const startTurn = useCallback(() => {
		processingRef.current = false;
		turnStartRef.current = Date.now();
		setTurnPhase('waiting');
		setInputWord('');
		setFeedback(null);
		setWrongCount(0);
		setTimeLeft(turnTimeRef.current);
		setTimerRunning(true);
		focusInput();
	}, []);

	const showResult = useCallback((fb: Feedback) => {
		processingRef.current = true;
		setTimerRunning(false);
		setTurnPhase('result');
		setFeedback(fb);
		clearTimeout(feedbackTimerRef.current);
		feedbackTimerRef.current = setTimeout(startTurn, 2000);
	}, [startTurn]);

	const showElimination = useCallback((playerName: string, answerTime: number) => {
		setTimerRunning(false);
		setTurnPhase('result');
		setEliminatedName(playerName);
		clearTimeout(feedbackTimerRef.current);
		feedbackTimerRef.current = setTimeout(() => {
			setEliminatedName(null);
			onInvalidWordRef.current(answerTime);
			startTurn();
		}, 2200);
	}, [startTurn]);

	const resumeTurn = useCallback((fb: Feedback) => {
		processingRef.current = true;
		setTimerRunning(false);
		setTurnPhase('result');
		setFeedback(fb);
		clearTimeout(feedbackTimerRef.current);
		feedbackTimerRef.current = setTimeout(() => {
			processingRef.current = false;
			setTurnPhase('waiting');
			setInputWord('');
			setFeedback(null);
			setTimerRunning(true);
			focusInput();
		}, 2000);
	}, []);

	const confirmWord = useCallback(() => {
		if (processingRef.current) {
			return;
		}
		processingRef.current = true;
		const answerTime = (Date.now() - turnStartRef.current) / 1000;
		const word = inputWord.trim();
		const result = validateWord(word, usedWords, targetChosung, wordSet);
		if (result.valid) {
			showResult({ result, playerName: currentPlayerRef.current.name });
			onValidWord(word, answerTime);
		} else {
			const newWrongCount = wrongCount + 1;
			setWrongCount(newWrongCount);
			const remaining = MAX_COUNT_WRONG_ANSWER - newWrongCount;
			if (remaining <= 0) {
				showElimination(currentPlayerRef.current.name, answerTime);
			} else {
				resumeTurn({ result, playerName: currentPlayerRef.current.name, remainingAttempts: remaining });
			}
		}
	}, [inputWord, usedWords, targetChosung, wordSet, wrongCount, showResult, resumeTurn, onValidWord, showElimination]);

	useEffect(() => {
		startTurn();
		return () => clearTimeout(feedbackTimerRef.current);
	}, []); // eslint-disable-line react-hooks/exhaustive-deps

	// Countdown
	useEffect(() => {
		if (!timerRunning || timeLeft <= 0) {
			return;
		}
		const t = setTimeout(() => setTimeLeft(prev => prev - 1), 1000);
		return () => clearTimeout(t);
	}, [timerRunning, timeLeft]);

	// Timeout
	useEffect(() => {
		if (timeLeft === 0 && timerRunning) {
			if (processingRef.current) {
				return;
			}
			processingRef.current = true;
			showElimination(currentPlayerRef.current.name, turnTimeRef.current);
		}
	}, [timeLeft, timerRunning, showElimination]);

	const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
		if (e.key === 'Enter') {
			confirmWord();
		}
	};

	const radius = 44;
	const circumference = 2 * Math.PI * radius;
	const timerRatio = timeLeft / turnTime;
	const timerColor = timerRatio > 0.6 ? '#00c851' : timerRatio > 0.3 ? '#ff9800' : '#e94560';

	return (
		<div className="gameplay">
			{eliminatedName && (
				<div className="elimination-overlay">
					<div className="elimination-card">
						<span className="elimination-name">{eliminatedName}</span>
						<span className="elimination-label">탈락</span>
					</div>
				</div>
			)}
			<header className="gameplay-header">
				<div className="chosung-display">
					<span className="chosung-label">초성</span>
					<span className="chosung-char">{targetChosung}</span>
				</div>
				<span className="round-badge">ROUND {round}</span>
				<div className="player-badges">
					{players.map(p => (
						<span
							key={p.id}
							className={`badge${eliminatedIds.includes(p.id) ? ' badge-out' : p.id === currentPlayer.id ? ' badge-active' : ''}`}
						>
							{p.name}
						</span>
					))}
				</div>
			</header>

			<main className="gameplay-main">
				<h2 className="turn-label">
					{turnPhase === 'result' ? '결과' : `${currentPlayer.name}의 차례`}
				</h2>

				<div className="timer-wrap">
					<svg viewBox="0 0 100 100" className="timer-svg">
						<circle cx="50" cy="50" r={radius} fill="none" stroke="#2a2a4a" strokeWidth="8" />
						<circle
							cx="50" cy="50" r={radius}
							fill="none"
							stroke={timerColor}
							strokeWidth="8"
							strokeDasharray={circumference}
							strokeDashoffset={circumference * (1 - timerRatio)}
							strokeLinecap="round"
							transform="rotate(-90 50 50)"
							style={{ transition: 'stroke-dashoffset 0.85s linear, stroke 0.3s' }}
						/>
						<text x="50" y="57" textAnchor="middle" fill="white" fontSize="28" fontWeight="bold">
							{timeLeft}
						</text>
					</svg>
				</div>

				{turnPhase === 'waiting' && (
					<div className="input-panel">
						<input
							ref={inputRef}
							className="word-input"
							type="text"
							value={inputWord}
							onChange={e => setInputWord(e.target.value)}
							onKeyDown={handleKeyDown}
							placeholder={dictLoading ? '사전 로딩 중...' : '단어를 입력하세요'}
							autoComplete="off"
							disabled={dictLoading}
						/>
						<button
							className="confirm-btn"
							onClick={confirmWord}
							disabled={dictLoading || !inputWord.trim()}
						>
							확정
						</button>
					</div>
				)}

				{turnPhase === 'waiting' && wrongCount > 0 && (
					<p className="attempts-info">남은 기회: {MAX_COUNT_WRONG_ANSWER - wrongCount}번</p>
				)}

				{turnPhase === 'result' && feedback && (
					<div className={`feedback-banner${feedback.result.valid ? ' fb-valid' : ' fb-invalid'}`}>
						{feedback.result.valid ? (
							<span>✓ <strong>{feedback.result.word}</strong> — 정답!</span>
						) : (
							<>
								<span>
									✗{feedback.result.word ? <> <strong>{feedback.result.word}</strong> —</> : ''}{' '}
									{REASON_TEXT[feedback.result.reason ?? 'invalid_word']}
								</span>
								{feedback.remainingAttempts !== undefined && (
									<span className="remaining-attempts">남은 기회: {feedback.remainingAttempts}번</span>
								)}
							</>
						)}
					</div>
				)}
			</main>

			<footer className="gameplay-footer">
				<h3>사용된 단어 ({usedWords.length})</h3>
				<div className="word-list">
					{usedWords.length === 0 ? (
						<span className="no-words">아직 없음</span>
					) : (
						[...usedWords].reverse().map((w, i) => (
							<span key={i} className="word-chip">{w}</span>
						))
					)}
				</div>
			</footer>
		</div>
	);
}
