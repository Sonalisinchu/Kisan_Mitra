import { useState, useEffect, useCallback } from 'react';

export const useTTS = () => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [synth, setSynth] = useState(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      setSynth(window.speechSynthesis);
    }
  }, []);

  const speak = useCallback((text, lang = 'en') => {
    if (!synth) return;

    // Stop current speech
    synth.cancel();

    if (!text) return;

    const utterance = new SpeechSynthesisUtterance(text);

    // Map language code to browser locales
    let locale = 'en-IN';
    if (lang === 'hi') {
      locale = 'hi-IN';
    } else if (lang === 'kn') {
      locale = 'kn-IN';
    }
    
    utterance.lang = locale;
    
    // Find a voice matching the language if available
    const voices = synth.getVoices();
    const matchingVoice = voices.find(v => v.lang.startsWith(locale) || v.lang.startsWith(lang));
    if (matchingVoice) {
      utterance.voice = matchingVoice;
    }

    utterance.rate = 0.95; // Slightly slower, clear for farming terms
    utterance.pitch = 1.0;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = (e) => {
      console.error('SpeechSynthesis error:', e);
      setIsSpeaking(false);
    };

    synth.speak(utterance);
  }, [synth]);

  const stop = useCallback(() => {
    if (!synth) return;
    synth.cancel();
    setIsSpeaking(false);
  }, [synth]);

  return { speak, stop, isSpeaking, hasSupport: !!synth };
};
