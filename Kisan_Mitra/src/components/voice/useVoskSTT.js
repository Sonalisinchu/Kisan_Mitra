import { useState, useEffect, useRef, useCallback } from 'react';
import { createModel } from 'vosk-browser';

const SpeechRecognitionClass = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition);
const useWebSpeech = !!SpeechRecognitionClass;

export const useVoskSTT = (lang = 'en') => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState(null);
  const [isModelLoaded, setIsModelLoaded] = useState(false);
  const [isSimulated] = useState(false); // keep for compatibility

  const modelRef = useRef(null);
  const recognizerRef = useRef(null);
  const audioContextRef = useRef(null);
  const processorRef = useRef(null);
  const sourceRef = useRef(null);
  const streamRef = useRef(null);

  // Load the model once on app start
  useEffect(() => {
    if (useWebSpeech) {
      setIsModelLoaded(true);
      console.log("Vosk STT: Browser Web Speech API is supported, bypassing offline model download.");
      return;
    }

    let active = true;
    async function loadVoskModel() {
      try {
        console.log("Vosk STT: Loading offline model...");
        const modelInstance = await createModel('/models/vosk-model-small-en-us.tar.gz');
        if (active) {
          modelRef.current = modelInstance;
          setIsModelLoaded(true);
          console.log("Vosk STT: Model loaded successfully");
        }
      } catch (err) {
        console.error("Vosk STT: Model loading failed", err);
        if (active) {
          setError("Voice model failed to load");
        }
      }
    }
    loadVoskModel();

    return () => {
      active = false;
      // Cleanup any active recognizer or streams on unmount
      if (processorRef.current) processorRef.current.disconnect();
      if (sourceRef.current) sourceRef.current.disconnect();
      if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
      if (audioContextRef.current) audioContextRef.current.close().catch(() => {});
    };
  }, []);

  const startListening = useCallback(async () => {
    setError(null);
    setTranscript('');

    if (!isModelLoaded) {
      setError("Voice assistant is still initializing");
      return;
    }

    if (useWebSpeech) {
      try {
        const recognition = new SpeechRecognitionClass();
        recognition.continuous = false;
        recognition.interimResults = true;

        let recognitionLang = 'en-US';
        if (lang === 'hi') {
          recognitionLang = 'hi-IN';
        } else if (lang === 'kn') {
          recognitionLang = 'kn-IN';
        }
        recognition.lang = recognitionLang;

        recognition.onstart = () => {
          setIsListening(true);
        };

        recognition.onresult = (event) => {
          let interimTranscript = '';
          let finalTranscript = '';

          for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
              finalTranscript += event.results[i][0].transcript;
            } else {
              interimTranscript += event.results[i][0].transcript;
            }
          }
          
          const currentTranscript = finalTranscript || interimTranscript;
          setTranscript(currentTranscript);
        };

        recognition.onerror = (event) => {
          console.error("Web Speech API error:", event.error);
          if (event.error === 'not-allowed') {
            setError("Microphone access denied");
          } else {
            setError(`Microphone issue: ${event.error}`);
          }
          setIsListening(false);
        };

        recognition.onend = () => {
          setIsListening(false);
        };

        recognizerRef.current = recognition;
        recognition.start();
      } catch (err) {
        console.error("Failed to start Web Speech Recognition:", err);
        setError(`Microphone issue: ${err.message}`);
        setIsListening(false);
      }
      return;
    }

    // Vosk Offline Speech Recognition Fallback
    if (!modelRef.current) {
      setError("Voice model failed to load");
      return;
    }

    try {
      // Access microphone
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          channelCount: 1,
          sampleRate: 16000
        }
      });
      streamRef.current = stream;

      // Setup Web Audio API with exact sample rate 16000 for Vosk accuracy
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      const audioContext = new AudioContextClass({ sampleRate: 16000 });
      audioContextRef.current = audioContext;

      if (audioContext.state === 'suspended') {
        await audioContext.resume();
      }

      // Create recognizer (sampleRate: 16000)
      const recognizer = new modelRef.current.KaldiRecognizer(16000);
      recognizerRef.current = recognizer;

      // Set up results listeners
      recognizer.on('partialresult', (message) => {
        if (message && message.result && message.result.partial) {
          setTranscript(message.result.partial);
        }
      });

      recognizer.on('result', (message) => {
        if (message && message.result && message.result.text) {
          setTranscript(message.result.text);
        }
      });

      recognizer.on('error', (err) => {
        console.error("Vosk Recognizer error:", err);
        setError("Speech recognition error");
      });

      // Connect source and script processor
      const source = audioContext.createMediaStreamSource(stream);
      sourceRef.current = source;

      // ScriptProcessor is stable for vosk-browser in standard browsers
      const processor = audioContext.createScriptProcessor(4096, 1, 1);
      processorRef.current = processor;

      processor.onaudioprocess = (event) => {
        if (recognizerRef.current) {
          recognizerRef.current.acceptWaveform(event.inputBuffer);
        }
      };

      source.connect(processor);
      processor.connect(audioContext.destination);

      setIsListening(true);
    } catch (err) {
      console.error("Failed to start offline listening:", err);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setError("Microphone access denied");
      } else {
        setError(`Microphone issue: ${err.message}`);
      }
    }
  }, [isModelLoaded, lang]);

  const stopListening = useCallback(() => {
    if (useWebSpeech) {
      if (recognizerRef.current) {
        try {
          recognizerRef.current.stop();
        } catch (err) {
          console.error("Error stopping Web Speech recognition:", err);
        }
        recognizerRef.current = null;
      }
      setIsListening(false);
      return;
    }

    // Stop offline recording
    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current = null;
    }
    if (sourceRef.current) {
      sourceRef.current.disconnect();
      sourceRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }

    if (recognizerRef.current) {
      try {
        recognizerRef.current.retrieveFinalResult();
        recognizerRef.current.remove();
      } catch (err) {
        console.error("Error finalizing recognizer:", err);
      }
      recognizerRef.current = null;
    }

    setIsListening(false);
  }, []);

  const resetTranscript = useCallback(() => {
    setTranscript('');
  }, []);

  return {
    isListening,
    transcript,
    error,
    isModelLoaded,
    isSimulated,
    startListening,
    stopListening,
    resetTranscript
  };
};
