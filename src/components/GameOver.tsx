import { useMemo } from 'react';
import { Player, GameStats } from '../hooks/useWordGame';

interface Props {
	winner: Player | null;
	stats: GameStats;
	onRestart: () => void;
}

const CONFETTI_COLORS = ['#e94560', '#00c851', '#ff9800', '#a855f7', '#3b82f6', '#ec4899', '#eab308'];
const RANK_MEDALS = ['🥇', '🥈', '🥉'];

function Confetti() {
	const particles = useMemo(() =>
		Array.from({ length: 80 }, (_, i) => ({
			id: i,
			left: Math.random() * 100,
			delay: Math.random() * 3,
			duration: 2.5 + Math.random() * 2,
			color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
			size: 6 + Math.random() * 8,
		})),
	[]);

	return (
		<div className="confetti-overlay" aria-hidden="true">
			{particles.map(p => (
				<span
					key={p.id}
					className="confetti-piece"
					style={{
						left: `${p.left}%`,
						width: p.size,
						height: p.size * 0.45,
						background: p.color,
						animationDelay: `${p.delay}s`,
						animationDuration: `${p.duration}s`,
					}}
				/>
			))}
		</div>
	);
}

function formatTime(seconds: number): string {
	const m = Math.floor(seconds / 60);
	const s = Math.round(seconds % 60);
	if (m > 0) {
		return `${m}분 ${s}초`;
	}
	return `${s}초`;
}

export function GameOver({ winner, stats, onRestart }: Props) {
	return (
		<div className="gameover">
			<Confetti />
			<div className="gameover-card">
				<div className="gameover-icon">{winner ? '🏆' : '💀'}</div>
				<h1 className="gameover-title">게임 종료!</h1>
				{winner ? (
					<>
						<p className="winner-name">{winner.name}</p>
						<p className="winner-label">최후의 승자!</p>
					</>
				) : (
					<p className="winner-label">모든 플레이어 탈락</p>
				)}

				<div className="stats-row">
					<div className="stat-item">
						<span className="stat-value">{stats.totalRounds}</span>
						<span className="stat-label">총 라운드</span>
					</div>
					<div className="stat-divider" />
					<div className="stat-item">
						<span className="stat-value">{formatTime(stats.totalSeconds)}</span>
						<span className="stat-label">총 소요시간</span>
					</div>
				</div>

				<table className="leaderboard">
					<thead>
						<tr>
							<th>순위</th>
							<th>이름</th>
							<th>라운드</th>
							<th>평균 응답 시간</th>
						</tr>
					</thead>
					<tbody>
						{stats.playerResults.map(r => (
							<tr key={r.player.id} className={r.rank === 1 ? 'row-winner' : ''}>
								<td className="col-rank">
									{RANK_MEDALS[r.rank - 1] ?? `${r.rank}위`}
								</td>
								<td className="col-name">{r.player.name}</td>
								<td className="col-round">
									{r.eliminatedRound ?? stats.totalRounds}
								</td>
								<td className="col-time">
									{r.avgAnswerTime > 0 ? `${r.avgAnswerTime}초` : '-'}
								</td>
							</tr>
						))}
					</tbody>
				</table>

				<button className="restart-btn" onClick={onRestart}>
					다시 하기
				</button>
			</div>
		</div>
	);
}
