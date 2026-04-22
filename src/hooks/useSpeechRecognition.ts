import { useState, useRef, useCallback } from 'react';

/* eslint-disable @typescript-eslint/no-explicit-any */
export function useSpeechRecognition() {
  const [isListening, setIsListening] = useState(false);
  const recRef = useRef<any>(null);

  const supported =
    typeof window !== 'undefined' &&
    ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);

  const start = useCallback(
    (onResult: (text: string, alternatives: string[]) => void) => {
      if (!supported) return;
      try { recRef.current?.abort(); } catch {}

      const SR = (window as any).SpeechRecognition ?? (window as any).webkitSpeechRecognition;
      const rec = new SR();
      rec.lang = 'ko-KR';
      rec.continuous = false;
      rec.interimResults = false;

      rec.maxAlternatives = 5;

      rec.onresult = (e: any) => {
        const list = e.results[0];
        const text: string = list[0].transcript.trim();
        const alts: string[] = Array.from({ length: list.length - 1 }, (_, i) =>
          (list[i + 1] as any).transcript.trim()
        ).filter(t => t && t !== text);
        onResult(text, alts);
      };
      rec.onend = () => { if (recRef.current === rec) setIsListening(false); };
      rec.onerror = () => { if (recRef.current === rec) setIsListening(false); };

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
