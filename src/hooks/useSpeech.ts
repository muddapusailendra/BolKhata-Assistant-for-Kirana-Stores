import { useCallback, useEffect, useRef, useState } from 'react';
import { Language } from '../types';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike extends Event {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike extends Event {
  error: string;
}

interface SpeechRecognitionInstance extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
}

declare global {
  interface Window {
    SpeechRecognition?: new () => SpeechRecognitionInstance;
    webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
  }
}

export function languageToBcp47(language: Language): string {
  // Use en-IN across Hinglish, Tenglish, and English so Web Speech API recognizes
  // Indian names, numbers, and code-switched speech reliably on desktop & mobile.
  // Telugu & Devanagari Unicode scripts are still parsed natively if entered/dictated.
  switch (language) {
    case 'Tenglish':
    case 'Hinglish':
    case 'English':
    default:
      return 'en-IN';
  }
}

interface UseSpeechOptions {
  language: Language;
  onFinalTranscript: (transcript: string) => void;
  onError?: (reason: string) => void;
}

export function useSpeech({ language, onFinalTranscript, onError }: UseSpeechOptions) {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [isSupported, setIsSupported] = useState(false);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const finalCallbackRef = useRef(onFinalTranscript);
  const errorCallbackRef = useRef(onError);
  const latestTranscriptRef = useRef('');
  const didEmitFinalRef = useRef(false);

  useEffect(() => {
    finalCallbackRef.current = onFinalTranscript;
  }, [onFinalTranscript]);

  useEffect(() => {
    errorCallbackRef.current = onError;
  }, [onError]);

  useEffect(() => {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    setIsSupported(Boolean(SpeechRec));
  }, []);

  const speak = useCallback(
    (text: string) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        const voices = window.speechSynthesis.getVoices();
        const preferredLang =
          language === 'Tenglish' ? 'te-IN' : language === 'Hinglish' ? 'hi-IN' : 'en-IN';
        const indianVoice =
          voices.find((v) => v.lang.toLowerCase() === preferredLang.toLowerCase()) ||
          voices.find((v) => v.lang.toLowerCase().includes('en-in')) ||
          voices.find((v) => v.lang.toLowerCase().includes('hi-in')) ||
          voices.find((v) => v.lang.toLowerCase().includes('in'));

        if (indianVoice) {
          utterance.voice = indianVoice;
        }
        utterance.lang = indianVoice?.lang || 'en-IN';
        utterance.rate = 1.02;
        utterance.pitch = 1.0;
        utterance.onstart = () => setIsSpeaking(true);
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);
        window.speechSynthesis.speak(utterance);
      } catch {
        setIsSpeaking(false);
      }
    },
    [language]
  );

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore already stopped
      }
    }
    setIsListening(false);
  }, []);

  const startListening = useCallback(() => {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      errorCallbackRef.current?.('unsupported');
      return;
    }

    if (isListening) {
      stopListening();
      return;
    }

    try {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }

      const recognition = new SpeechRec();
      recognition.lang = languageToBcp47(language);
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      latestTranscriptRef.current = '';
      didEmitFinalRef.current = false;
      setInterimTranscript('');

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event: SpeechRecognitionEventLike) => {
        // Iterate from 0 across all results so mobile Chrome Android never drops earlier segments
        let fullFinal = '';
        let fullInterim = '';

        for (let i = 0; i < event.results.length; i++) {
          const result = event.results[i];
          const text = result[0]?.transcript ?? '';
          if (result.isFinal) {
            fullFinal += (fullFinal ? ' ' : '') + text.trim();
          } else {
            fullInterim += (fullInterim ? ' ' : '') + text.trim();
          }
        }

        const combined = `${fullFinal} ${fullInterim}`.trim();
        if (combined) {
          latestTranscriptRef.current = combined;
          setInterimTranscript(combined);
        }

        const allResultsFinal =
          event.results.length > 0 &&
          Array.from({ length: event.results.length }).every((_, idx) => event.results[idx].isFinal);

        if (allResultsFinal && fullFinal.trim() && !didEmitFinalRef.current) {
          didEmitFinalRef.current = true;
          setIsListening(false);
          setInterimTranscript('');
          finalCallbackRef.current(fullFinal.trim());
        }
      };

      recognition.onerror = (event: SpeechRecognitionErrorEventLike) => {
        setIsListening(false);
        const buffered = latestTranscriptRef.current.trim();
        setInterimTranscript('');

        // On mobile browsers, sometimes a partial transcript was captured before timeout/no-speech
        if (buffered && !didEmitFinalRef.current) {
          didEmitFinalRef.current = true;
          finalCallbackRef.current(buffered);
          return;
        }

        if (event.error !== 'aborted') {
          errorCallbackRef.current?.(event.error || 'recognition_error');
        }
      };

      recognition.onend = () => {
        setIsListening(false);
        const buffered = latestTranscriptRef.current.trim();
        setInterimTranscript('');
        if (!didEmitFinalRef.current && buffered.length > 0) {
          didEmitFinalRef.current = true;
          finalCallbackRef.current(buffered);
        }
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setIsListening(false);
      errorCallbackRef.current?.('start_failed');
    }
  }, [isListening, language, stopListening]);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  return {
    isSupported,
    isListening,
    isSpeaking,
    interimTranscript,
    startListening,
    stopListening,
    speak,
  };
}
