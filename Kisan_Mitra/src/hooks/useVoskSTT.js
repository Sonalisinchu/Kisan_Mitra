import { useState, useEffect, useRef, useCallback } from 'react';

export const useVoskSTT = (lang = 'en') => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState(null);
  const [isSimulated, setIsSimulated] = useState(false);
  const recognitionRef = useRef(null);
  const simIntervalRef = useRef(null);

  useEffect(() => {
    // Check for native SpeechRecognition
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false; // Stop after a single command
      rec.interimResults = true; // Show live preview
      
      let locale = 'en-IN';
      if (lang === 'hi') locale = 'hi-IN';
      else if (lang === 'kn') locale = 'kn-IN';
      
      rec.lang = locale;
      recognitionRef.current = rec;
    }

    return () => {
      if (simIntervalRef.current) {
        clearInterval(simIntervalRef.current);
      }
    };
  }, [lang]);

  const runSimulator = useCallback(() => {
    setIsListening(true);
    setIsSimulated(true);
    setTranscript('');

    const sampleQueries = {
      en: [
        'What is the price of wheat in Belagavi?',
        'Will it rain today in Patna?',
        'Recommend a crop for clay soil in Pune',
        'Check PM Kisan scheme eligibility',
        'How do I treat cotton pests?'
      ],
      hi: [
        'बेलगावी में गेहूं का भाव क्या है?',
        'क्या आज पटना में बारिश होगी?',
        'पुणे की मिट्टी के लिए फसल बताएं',
        'पीएम किसान योजना पात्रता जांचें',
        'कपास के कीड़ों का इलाज कैसे करें?'
      ],
      kn: [
        'ಬೆಳಗಾವಿಯಲ್ಲಿ ಗೋಧಿ ಬೆಲೆ ಎಷ್ಟು?',
        'ಇಂದು ಪಾಟ್ನಾದಲ್ಲಿ ಮಳೆ ಬರುತ್ತದೆಯೇ?',
        'ಪುಣೆ ಮಣ್ಣಿಗೆ ಬೆಳೆ ಶಿಫಾರಸು ಮಾಡಿ',
        'ಪಿಎಂ ಕಿಸಾನ್ ಯೋಜನೆಯ ಅರ್ಹತೆ ತಿಳಿಸಿ',
        'ಹತ್ತಿ ಕೀಟ ರೋಗದ ಚಿಕಿತ್ಸೆ ಹೇಗೆ?'
      ]
    };

    const queries = sampleQueries[lang] || sampleQueries.en;
    const randomQuery = queries[Math.floor(Math.random() * queries.length)];

    let currentLen = 0;
    if (simIntervalRef.current) {
      clearInterval(simIntervalRef.current);
    }

    simIntervalRef.current = setInterval(() => {
      currentLen += 1;
      setTranscript(randomQuery.slice(0, currentLen));
      
      if (currentLen >= randomQuery.length) {
        clearInterval(simIntervalRef.current);
        simIntervalRef.current = null;
        setTimeout(() => {
          setIsListening(false);
        }, 800);
      }
    }, 50);
  }, [lang]);

  const startListening = useCallback((forceSimulator = false) => {
    setError(null);
    setTranscript('');
    setIsSimulated(false);

    if (forceSimulator) {
      runSimulator();
      return;
    }

    if (recognitionRef.current) {
      try {
        let locale = 'en-IN';
        if (lang === 'hi') locale = 'hi-IN';
        else if (lang === 'kn') locale = 'kn-IN';
        recognitionRef.current.lang = locale;

        recognitionRef.current.onstart = () => {
          setIsListening(true);
        };

        recognitionRef.current.onresult = (event) => {
          let currentTranscript = '';
          for (let i = event.resultIndex; i < event.results.length; ++i) {
            currentTranscript += event.results[i][0].transcript;
          }
          setTranscript(currentTranscript);
        };

        recognitionRef.current.onerror = (event) => {
          console.warn('Speech recognition error, automatically falling back to simulator:', event.error);
          
          if (event.error === 'not-allowed') {
            setError('Mic blocked. Switching to simulated voice mode.');
          } else if (event.error === 'network') {
            setError('Speech network offline. Switching to simulated voice mode.');
          } else {
            setError(`Voice issue (${event.error}). Switching to simulated mode.`);
          }

          // Stop native and trigger simulation
          try {
            recognitionRef.current.stop();
          } catch (e) {}

          runSimulator();
        };

        recognitionRef.current.onend = () => {
          // Only toggle isListening to false if we are not running a simulator timeout
          if (!simIntervalRef.current) {
            setIsListening(false);
          }
        };

        recognitionRef.current.start();
      } catch (err) {
        console.error('Recognition start error, falling back:', err);
        runSimulator();
      }
    } else {
      setError('Speech Recognition unsupported. Running simulator.');
      runSimulator();
    }
  }, [lang, runSimulator]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {}
    }
    if (simIntervalRef.current) {
      clearInterval(simIntervalRef.current);
      simIntervalRef.current = null;
    }
    setIsListening(false);
  }, []);

  const resetTranscript = useCallback(() => {
    setTranscript('');
    setIsSimulated(false);
  }, []);

  return {
    isListening,
    transcript,
    error,
    isSimulated,
    startListening,
    stopListening,
    resetTranscript,
    hasNativeSupport: !!(window.SpeechRecognition || window.webkitSpeechRecognition)
  };
};
