import { useCallback, useEffect, useRef, useState } from 'react';

const RecognitionApi =
  typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null;

export function useSpeech(language = 'en-IN') {
  const supported = Boolean(RecognitionApi);
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState(null);
  const recognition = useRef(null);

  useEffect(
    () => () => {
      recognition.current?.abort?.();
    },
    []
  );

  const start = useCallback(() => {
    if (!RecognitionApi) {
      setError('Voice input is not supported in this browser. Type your brief instead.');
      return;
    }
    try {
      recognition.current?.abort?.();
      const instance = new RecognitionApi();
      instance.lang = language;
      instance.interimResults = true;
      instance.continuous = false;
      instance.onresult = (event) => {
        let text = '';
        for (let i = 0; i < event.results.length; i += 1) text += event.results[i][0].transcript;
        setTranscript(text.trim());
      };
      instance.onerror = (event) => {
        setError(
          event.error === 'not-allowed'
            ? 'Microphone permission was denied. Allow it in the browser, or type the brief instead.'
            : 'Voice capture stopped. You can try again or type the brief.'
        );
        setListening(false);
      };
      instance.onend = () => setListening(false);
      recognition.current = instance;
      setError(null);
      setListening(true);
      instance.start();
    } catch {
      setListening(false);
      setError('Voice capture could not start. Type the brief instead.');
    }
  }, [language]);

  const stop = useCallback(() => {
    recognition.current?.stop?.();
    setListening(false);
  }, []);

  return { supported, listening, transcript, setTranscript, error, start, stop };
}
