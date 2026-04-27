import { useState } from 'react';
import { Player } from '../hooks/useWordGame';
import { DISPLAY_CHOSUNG_LIST, SSANG_MAP } from '../utils/korean';
import { MIN_PLAYERS, MAX_PLAYERS } from '../constants';
import { useToast } from '../hooks/useToast';
import { Toast } from './Toast';

interface Props {
	onStart: (players: Player[], chosung: string) => void;
}

export function GameSetup({ onStart }: Props) {
	const [playerCount, setPlayerCount] = useState(MIN_PLAYERS);
	const [names, setNames] = useState<string[]>(() => Array(MIN_PLAYERS).fill(''));
	const [chosung, setChosung] = useState('');
	const { toast, show: showToast, hide: hideToast } = useToast();

	const updateName = (i: number, value: string) => {
		const next = [...names];
		next[i] = value;
		setNames(next);
	};

	const handleStart = () => {
		if (!chosung) {
			return;
		}

		const resolvedNames = Array.from({ length: playerCount }, (_, i) =>
			names[i].trim() || `플레이어 ${i + 1}`
		);
		const nameSet = new Set(resolvedNames);
		if (nameSet.size !== resolvedNames.length) {
			showToast('플레이어 이름이 중복되었습니다. 이름을 다르게 설정해주세요.', 'error');
			return;
		}

		const players: Player[] = resolvedNames.map((name, i) => ({ id: i + 1, name }));
		onStart(players, chosung);
	};

	return (
		<div className="setup">
			{toast && <Toast message={toast.message} type={toast.type} onClose={hideToast} />}
			<h1 className="game-title">초성 게임</h1>

			<section className="setup-section">
				<h2>플레이어 수</h2>
				<div className="player-count-control">
					<button
						className="count-btn"
						onClick={() => {
							if (playerCount <= MIN_PLAYERS) {
								showToast(`플레이어는 최소 ${MIN_PLAYERS}명이에요.`, 'error');
								return;
							}
							setPlayerCount(c => c - 1);
							setNames(prev => prev.slice(0, prev.length - 1));
						}}
					>−</button>
					<span className="count-display">{playerCount}명</span>
					<button
						className="count-btn"
						onClick={() => {
							if (playerCount >= MAX_PLAYERS) {
								showToast(`플레이어는 최대 ${MAX_PLAYERS}명까지 가능해요.`, 'error');
								return;
							}
							setPlayerCount(c => c + 1);
							setNames(prev => [...prev, '']);
						}}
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
					{DISPLAY_CHOSUNG_LIST.map(c => (
						<button
							key={c}
							className="chosung-btn"
							onClick={() => setChosung(prev => {
								if (prev.length >= 3) {
									showToast('초성은 최대 3글자까지 입력할 수 있어요.', 'error');
									return prev;
								}
								return prev + c;
							})}
						>
							{c}
						</button>
					))}
				</div>
				<div className="chosung-grid chosung-ssang-grid">
					{Object.values(SSANG_MAP).map(c => (
						<button
							key={c}
							className="chosung-btn"
							onClick={() => setChosung(prev => {
								if (prev.length >= 3) {
									showToast('초성은 최대 3글자까지 입력할 수 있어요.', 'error');
									return prev;
								}
								return prev + c;
							})}
						>
							{c}
						</button>
					))}
				</div>
				<div className="chosung-display-bar">
					<span className="chosung-display-text">{chosung || <span className="chosung-display-placeholder">초성을 선택하세요</span>}</span>
					<button
						className="chosung-backspace-btn"
						onClick={() => setChosung(prev => prev.slice(0, -1))}
						disabled={!chosung}
					>&lt;&lt;</button>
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
