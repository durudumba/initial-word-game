import { useState, useRef, useCallback } from 'react';

/* eslint-disable @typescript-eslint/no-explicit-any */
export function useSpeechRecognition() {
  const [isListening, setIsListening] = useState(false);
  const recRef = useRef<any>(null);

  const supported =
    typeof window !== 'undefined' &&
    ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);

  const start = useCallback(
    (onResult: (text: string) => void) => {
      if (!supported) return;
      try { recRef.current?.abort(); } catch {}

      const SR = (window as any).SpeechRecognition ?? (window as any).webkitSpeechRecognition;
      const rec = new SR();
      rec.lang = 'ko-KR';
      rec.continuous = false;
      rec.interimResults = false;

      rec.onresult = (e: any) => {
        const text: string = e.results[0][0].transcript.trim();
        onResult(text);
      };
      rec.onend = () => setIsListening(false);
      rec.onerror = () => setIsListening(false);

      recRef.current = rec;
      rec.start();
      setIsListening(true);
    },
    [supported]
  );

  const stop = useCallback(() => {
    try { recRef.current?.stop(); } catch {}
    setIsListening(false);
  }, []);

  return { isListening, start, stop, supported };
}
