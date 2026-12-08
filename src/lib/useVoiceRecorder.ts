import { useCallback, useEffect, useRef, useState } from 'react';

interface SpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}
interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  0: SpeechRecognitionAlternative;
}
interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: { length: number; [i: number]: SpeechRecognitionResultLike };
}
interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
}

export type RecorderState = 'idle' | 'recording' | 'paused' | 'error' | 'unsupported';

export function useVoiceRecorder(lang: string) {
  const [state, setState] = useState<RecorderState>('idle');
  const [transcript, setTranscript] = useState('');
  const [interim, setInterim] = useState('');
  const [error, setError] = useState('');
  const [elapsed, setElapsed] = useState(0);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const manualStopRef = useRef(false);
  const pausedRef = useRef(false);

  useEffect(() => {
    if (state !== 'recording') return;
    const id = window.setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [state]);

  const getRecognition = useCallback((): SpeechRecognitionLike | null => {
    if (recognitionRef.current) return recognitionRef.current;
    const w = window as unknown as Record<string, unknown>;
    const Ctor = (w.SpeechRecognition || w.webkitSpeechRecognition) as
      | (new () => SpeechRecognitionLike)
      | undefined;
    if (!Ctor) return null;
    const rec = new Ctor();
    rec.continuous = true;
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    rec.onresult = (e) => {
      let finalChunk = '';
      let interimChunk = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) finalChunk += r[0].transcript;
        else interimChunk += r[0].transcript;
      }
      if (finalChunk) setTranscript((prev) => (prev ? `${prev} ${finalChunk.trim()}` : finalChunk.trim()));
      setInterim(interimChunk);
    };
    rec.onerror = (e) => {
      if (e.error === 'no-speech') return;
      if (e.error === 'aborted') return;
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
        setError('Microphone permission was denied. Allow microphone access in your browser settings and try again.');
        setState('error');
      } else if (e.error === 'network') {
        setError('Speech recognition needs a network connection. Check your internet and retry.');
        setState('error');
      } else {
        setError(`Speech recognition error: ${e.error}`);
        setState('error');
      }
    };
    rec.onend = () => {
      // Chrome stops recognition after silence; restart unless user paused/stopped.
      if (!manualStopRef.current && !pausedRef.current) {
        try {
          rec.start();
        } catch {
          /* already started */
        }
      } else if (manualStopRef.current) {
        setState('idle');
      }
    };
    recognitionRef.current = rec;
    return rec;
  }, []);

  const start = useCallback(() => {
    setError('');
    setInterim('');
    manualStopRef.current = false;
    pausedRef.current = false;
    const rec = getRecognition();
    if (!rec) {
      setError(
        'Voice input is not supported in this browser. Use Chrome, Edge or a browser with Web Speech support, or type your answers instead.'
      );
      setState('unsupported');
      return;
    }
    rec.lang = lang;
    try {
      rec.start();
      setState('recording');
      setElapsed(0);
    } catch {
      setError('Could not start the microphone. Close other apps using it and retry.');
      setState('error');
    }
  }, [getRecognition, lang]);

  const stop = useCallback(() => {
    manualStopRef.current = true;
    pausedRef.current = false;
    try {
      recognitionRef.current?.stop();
    } catch {
      /* noop */
    }
    setInterim('');
    setState((s) => (s === 'error' || s === 'unsupported' ? s : 'idle'));
  }, []);

  const pause = useCallback(() => {
    pausedRef.current = true;
    try {
      recognitionRef.current?.stop();
    } catch {
      /* noop */
    }
    setInterim('');
    setState('paused');
  }, []);

  const resume = useCallback(() => {
    const rec = recognitionRef.current;
    pausedRef.current = false;
    if (rec) {
      try {
        rec.start();
        setState('recording');
      } catch {
        setState('recording');
      }
    } else {
      start();
    }
  }, [start]);

  const reset = useCallback(() => {
    setTranscript('');
    setInterim('');
    setElapsed(0);
    setError('');
    setState('idle');
  }, []);

  const setTranscriptManual = useCallback((text: string) => setTranscript(text), []);

  const changeLang = useCallback((newLang: string) => {
    const rec = recognitionRef.current;
    if (rec) rec.lang = newLang;
  }, []);

  return {
    state,
    transcript,
    interim,
    error,
    elapsed,
    start,
    stop,
    pause,
    resume,
    reset,
    setTranscriptManual,
    changeLang,
  };
}
