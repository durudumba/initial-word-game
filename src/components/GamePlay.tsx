import { useCallback, useEffect, useRef, useState } from 'react';
import { Player } from '../hooks/useWordGame';
import { ValidationResult, validateWord } from '../utils/korean';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';

const TURN_TIME = 15;

interface Feedback {
  result: ValidationResult;
  playerName: string;
}

interface Props {
  currentPlayer: Player;
  players: Player[];
  eliminatedIds: number[];
  targetChosung: string;
  usedWords: string[];
  onValidWord: (word: string) => void;
  onInvalidWord: () => void;
}

const REASON_TEXT: Record<string, string> = {
  duplicate: '이미 사용된 단어예요',
  wrong_chosung: '초성이 맞지 않아요',
  invalid_word: '올바르지 않은 단어예요',
  timeout: '시간 초과!',
};

export function GamePlay({
  currentPlayer,
  players,
  eliminatedIds,
  targetChosung,
  usedWords,
  onValidWord,
  onInvalidWord,
}: Props) {
  const [timeLeft, setTimeLeft] = useState(TURN_TIME);
  const [timerRunning, setTimerRunning] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const processingRef = useRef(false);
  const feedbackTimerRef = useRef<ReturnType<typeof setTimeout>>();
  const { isListening, start, stop, supported } = useSpeechRecognition();

  const startTurn = useCallback(() => {
    processingRef.current = false;
    setFeedback(null);
    setTimeLeft(TURN_TIME);
    setTimerRunning(true);
  }, []);

  const endTurn = useCallback(
    (fb: Feedback) => {
      processingRef.current = true;
      stop();
      setTimerRunning(false);
      setFeedback(fb);
      clearTimeout(feedbackTimerRef.current);
      feedbackTimerRef.current = setTimeout(startTurn, 2000);
    },
    [stop, startTurn]
  );

  // Start the first turn on mount
  useEffect(() => {
    startTurn();
    return () => clearTimeout(feedbackTimerRef.current);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Countdown
  useEffect(() => {
    if (!timerRunning || timeLeft <= 0) return;
    const t = setTimeout(() => setTimeLeft(prev => prev - 1), 1000);
    return () => clearTimeout(t);
  }, [timerRunning, timeLeft]);

  // Timeout elimination
  useEffect(() => {
    if (timeLeft === 0 && timerRunning && !processingRef.current) {
      endTurn({ result: { valid: false, word: '', reason: 'timeout' }, playerName: currentPlayer.name });
      onInvalidWord();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft, timerRunning]);

  const handleWord = useCallback(
    (word: string) => {
      if (processingRef.current) return;
      const result = validateWord(word, usedWords, targetChosung);
      endTurn({ result, playerName: currentPlayer.name });
      if (result.valid) {
        onValidWord(word);
      } else {
        onInvalidWord();
      }
    },
    [usedWords, targetChosung, currentPlayer.name, endTurn, onValidWord, onInvalidWord]
  );

  const handleMic = () => {
    if (isListening) {
      stop();
    } else {
      start(handleWord);
    }
  };

  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const timerColor =
    timeLeft <= 5 ? '#e94560' : timeLeft <= 10 ? '#ff9800' : '#00c851';

  return (
    <div className="gameplay">
      {/* Header */}
      <header className="gameplay-header">
        <div className="chosung-display">
          <span className="chosung-label">초성</span>
          <span className="chosung-char">{targetChosung}</span>
        </div>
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

      {/* Main */}
      <main className="gameplay-main">
        <h2 className="turn-label">
          {feedback ? '결과' : `${currentPlayer.name}의 차례`}
        </h2>

        {/* Timer */}
        <div className="timer-wrap">
          <svg viewBox="0 0 100 100" className="timer-svg">
            <circle cx="50" cy="50" r={radius} fill="none" stroke="#2a2a4a" strokeWidth="8" />
            <circle
              cx="50" cy="50" r={radius}
              fill="none"
              stroke={timerColor}
              strokeWidth="8"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - timeLeft / TURN_TIME)}
              strokeLinecap="round"
              transform="rotate(-90 50 50)"
              style={{ transition: 'stroke-dashoffset 0.85s linear, stroke 0.3s' }}
            />
            <text x="50" y="57" textAnchor="middle" fill="white" fontSize="28" fontWeight="bold">
              {timeLeft}
            </text>
          </svg>
        </div>

        {/* Feedback overlay */}
        {feedback && (
          <div className={`feedback-banner${feedback.result.valid ? ' fb-valid' : ' fb-invalid'}`}>
            {feedback.result.valid ? (
              <span>✓ <strong>{feedback.result.word}</strong> — 정답!</span>
            ) : feedback.result.reason === 'timeout' ? (
              <span>⏱ <strong>{feedback.playerName}</strong> — {REASON_TEXT.timeout}</span>
            ) : (
              <span>
                ✗{feedback.result.word ? <> <strong>{feedback.result.word}</strong> —</> : ''}{' '}
                {REASON_TEXT[feedback.result.reason ?? 'invalid_word']}
              </span>
            )}
          </div>
        )}

        {/* Mic button */}
        <button
          className={`mic-btn${isListening ? ' mic-listening' : ''}`}
          onClick={handleMic}
          disabled={!!feedback || !supported}
        >
          <span className="mic-icon">{isListening ? '🎙️' : '🎤'}</span>
          <span className="mic-text">{isListening ? '듣는 중...' : '말하기'}</span>
        </button>

        {!supported && (
          <p className="unsupported-msg">
            이 브라우저는 음성 인식을 지원하지 않습니다. Chrome을 사용해주세요.
          </p>
        )}
      </main>

      {/* Word list */}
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
