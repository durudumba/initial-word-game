import { useEffect, useRef, useState } from 'react';

interface Entry {
  id: number;
  text: string;
  time: string;
}

export function SpeechTest() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [status, setStatus] = useState<'starting' | 'listening' | 'error'>('starting');
  const [errorMsg, setErrorMsg] = useState('');
  const recRef = useRef<any>(null);
  const idRef = useRef(0);
  const activeRef = useRef(true);

  const addEntry = (text: string) => {
    const now = new Date();
    const time = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;
    setEntries(prev => [{ id: ++idRef.current, text, time }, ...prev]);
  };

  const startListening = () => {
    if (!activeRef.current) return;

    /* eslint-disable @typescript-eslint/no-explicit-any */
    const SR = (window as any).SpeechRecognition ?? (window as any).webkitSpeechRecognition;
    if (!SR) {
      setStatus('error');
      setErrorMsg('이 브라우저는 Web Speech API를 지원하지 않습니다. Chrome을 사용해주세요.');
      return;
    }

    const rec = new SR();
    rec.lang = 'ko-KR';
    rec.continuous = false;
    rec.interimResults = false;

    console.log('[STT] start() 호출', { active: activeRef.current });

    rec.onstart = () => {
      console.log('[STT] onstart');
      setStatus('listening');
    };

    rec.onresult = (e: any) => {
      const text: string = e.results[0][0].transcript.trim();
      const conf = Math.round(e.results[0][0].confidence * 100);
      console.log('[STT] onresult', { text, conf });
      addEntry(`${text}  (신뢰도 ${conf}%)`);
    };

    rec.onerror = (e: any) => {
      console.log('[STT] onerror', { error: e.error, active: activeRef.current, isCurrent: recRef.current === rec });
      if (e.error === 'not-allowed') {
        setStatus('error');
        setErrorMsg('마이크 권한이 거부되었습니다.');
        activeRef.current = false;
      }
      // no-speech / aborted / other → onend가 재시작 처리
    };

    rec.onend = () => {
      console.log('[STT] onend', { active: activeRef.current, isCurrent: recRef.current === rec });
      if (activeRef.current && recRef.current === rec) {
        setTimeout(startListening, 300);
      }
    };

    recRef.current = rec;
    try {
      rec.start();
    } catch (err) {
      console.log('[STT] start() throw', err);
      setTimeout(startListening, 500);
    }
  };

  useEffect(() => {
    activeRef.current = true;
    console.log('[STT] effect mount');
    startListening();
    return () => {
      console.log('[STT] effect cleanup (StrictMode remount or unmount)');
      activeRef.current = false;
      try { recRef.current?.abort(); } catch {}
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div style={{ minHeight: '100vh', background: '#0d0d1a', color: '#e0e0ff', fontFamily: 'monospace', padding: '24px' }}>
      <div style={{ maxWidth: 640, margin: '0 auto' }}>
        <h1 style={{ fontSize: '1.2rem', marginBottom: 8, color: '#a0a0ff' }}>
          음성 인식 테스트
        </h1>

        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          padding: '6px 14px', borderRadius: 99, marginBottom: 24,
          background: status === 'listening' ? '#0a2a0a' : status === 'error' ? '#2a0a0a' : '#1a1a2a',
          border: `1px solid ${status === 'listening' ? '#2d5a2d' : status === 'error' ? '#5a2d2d' : '#2d2d5a'}`,
          fontSize: '0.85rem',
        }}>
          <span style={{
            width: 8, height: 8, borderRadius: '50%',
            background: status === 'listening' ? '#4caf50' : status === 'error' ? '#e94560' : '#888',
            boxShadow: status === 'listening' ? '0 0 6px #4caf50' : undefined,
            animation: status === 'listening' ? 'pulse 1.4s infinite' : undefined,
          }} />
          {status === 'listening' ? '듣는 중...' : status === 'error' ? '오류' : '시작 중...'}
        </div>

        {status === 'error' && (
          <p style={{ color: '#e94560', marginBottom: 16, fontSize: '0.9rem' }}>{errorMsg}</p>
        )}

        <div style={{ fontSize: '0.8rem', color: '#666', marginBottom: 8 }}>
          인식된 텍스트 ({entries.length})
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {entries.length === 0 ? (
            <div style={{ color: '#444', fontSize: '0.9rem', padding: '40px 0', textAlign: 'center' }}>
              말해보세요...
            </div>
          ) : (
            entries.map(e => (
              <div key={e.id} style={{
                display: 'flex', alignItems: 'baseline', gap: 12,
                padding: '8px 12px', borderRadius: 8,
                background: '#13132a', border: '1px solid #2a2a4a',
              }}>
                <span style={{ color: '#555', fontSize: '0.75rem', flexShrink: 0 }}>{e.time}</span>
                <span style={{ color: '#e0e0ff' }}>{e.text}</span>
              </div>
            ))
          )}
        </div>

        <div style={{ marginTop: 32, borderTop: '1px solid #2a2a4a', paddingTop: 16, fontSize: '0.75rem', color: '#444' }}>
          이 페이지는 <code>?test</code> 파라미터로 접근합니다.
          게임으로 돌아가려면 <code>?test</code>를 URL에서 제거하세요.
        </div>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
      `}</style>
    </div>
  );
}
