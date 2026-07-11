import { useState, useEffect, useCallback, useRef } from 'react';

const BACKEND = 'http://localhost:5000';
const LANG_CODE = { hi: 'hi', kn: 'kn', en: 'en-IN' };

/**
 * useTTS — Text-to-Speech hook for KisanMitra
 *
 * Hindi / Kannada  → Flask /api/tts proxy → Google Translate TTS (MP3 via Audio element)
 * English          → Browser native SpeechSynthesis (en-IN)
 * Offline fallback → englishFallback text via browser SpeechSynthesis
 */
export const useTTS = () => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const synthRef   = useRef(null);
  const voicesRef  = useRef([]);
  const audioRef   = useRef(null);   // active Audio element for Google TTS
  const keepAlive  = useRef(null);

  // ── Browser SpeechSynthesis init ────────────────────────────────────────────
  useEffect(() => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;
    synthRef.current = window.speechSynthesis;
    const load = () => {
      const v = synthRef.current.getVoices();
      if (v.length > 0) voicesRef.current = v;
    };
    load();
    synthRef.current.addEventListener('voiceschanged', load);
    return () => synthRef.current?.removeEventListener('voiceschanged', load);
  }, []);

  // ── Keep-alive for Chrome 15s TTS cut-off ───────────────────────────────────
  const stopKeepAlive = useCallback(() => {
    if (keepAlive.current) { clearInterval(keepAlive.current); keepAlive.current = null; }
  }, []);

  const startKeepAlive = useCallback(() => {
    stopKeepAlive();
    keepAlive.current = setInterval(() => {
      if (synthRef.current?.speaking) { synthRef.current.pause(); synthRef.current.resume(); }
    }, 10000);
  }, [stopKeepAlive]);

  // ── Find best English browser voice ─────────────────────────────────────────
  const findEnVoice = useCallback(() => {
    const voices = synthRef.current?.getVoices() || voicesRef.current;
    return (
      voices.find(v => v.lang === 'en-IN') ||
      voices.find(v => v.lang === 'en-US') ||
      voices.find(v => v.lang.startsWith('en')) ||
      null
    );
  }, []);

  // ── Split text at sentence boundaries (≤280 chars per chunk) ────────────────
  const splitChunks = useCallback((text, maxLen = 280) => {
    if (!text || text.length <= maxLen) return [text].filter(Boolean);
    const sentences = text.split(/(?<=[.!?।|।])\s+/);
    const chunks = [];
    let buf = '';
    for (const s of sentences) {
      if ((buf + ' ' + s).trim().length > maxLen) {
        if (buf) chunks.push(buf.trim());
        buf = s;
      } else {
        buf = buf ? buf + ' ' + s : s;
      }
    }
    if (buf) chunks.push(buf.trim());
    return chunks.length ? chunks : [text.substring(0, maxLen)];
  }, []);

  // ── Play one Audio element, returns a Promise ────────────────────────────────
  const playAudio = (url) => new Promise((resolve, reject) => {
    const audio = new Audio();
    audioRef.current = audio;
    audio.src = url;
    audio.onended  = resolve;
    audio.onerror  = reject;
    audio.play().catch(reject);
  });

  // ── Google TTS (via Flask proxy) for Hindi / Kannada ────────────────────────
  const speakGoogleTTS = useCallback(async (text, langCode) => {
    const chunks = splitChunks(text, 280);
    setIsSpeaking(true);
    try {
      for (const chunk of chunks) {
        if (!chunk.trim()) continue;
        const url = `${BACKEND}/api/tts?lang=${langCode}&text=${encodeURIComponent(chunk)}`;
        console.log(`[TTS] Google TTS (${langCode}):`, chunk.substring(0, 60));
        await playAudio(url);
      }
    } catch (err) {
      console.warn('[TTS] Google TTS failed:', err);
      throw err;   // bubble up so caller can use English fallback
    } finally {
      setIsSpeaking(false);
    }
  }, [splitChunks]);

  // ── Browser SpeechSynthesis (English) ───────────────────────────────────────
  const speakBrowser = useCallback((text) => {
    if (!synthRef.current || !text) return;
    synthRef.current.cancel();
    stopKeepAlive();
    const chunks = splitChunks(text, 200);
    setTimeout(() => {
      setIsSpeaking(true);
      startKeepAlive();
      chunks.forEach((chunk, i) => {
        const utt   = new SpeechSynthesisUtterance(chunk);
        utt.lang    = 'en-IN';
        utt.rate    = 0.92;
        const voice = findEnVoice();
        if (voice) utt.voice = voice;
        if (i === 0)              utt.onstart = () => setIsSpeaking(true);
        if (i === chunks.length - 1) utt.onend = () => { setIsSpeaking(false); stopKeepAlive(); };
        utt.onerror = e => {
          if (e.error !== 'interrupted') console.error('[TTS] Browser error:', e.error);
          if (i === chunks.length - 1) { setIsSpeaking(false); stopKeepAlive(); }
        };
        synthRef.current.speak(utt);
      });
    }, 80);
  }, [splitChunks, findEnVoice, startKeepAlive, stopKeepAlive]);

  // ── Public API: speak(text, lang, englishFallback) ───────────────────────────
  const speak = useCallback((text, lang = 'en', englishFallback = null) => {
    if (!text) return;

    if (lang === 'hi' || lang === 'kn') {
      const gtLang = LANG_CODE[lang];
      speakGoogleTTS(text, gtLang).catch(() => {
        // Google TTS failed → fall back to English browser TTS
        const fallback = englishFallback || text;
        console.warn('[TTS] Falling back to English browser TTS');
        speakBrowser(fallback);
      });
    } else {
      speakBrowser(text);
    }
  }, [speakGoogleTTS, speakBrowser]);

  // ── Stop all speech ──────────────────────────────────────────────────────────
  const stopSpeaking = useCallback(() => {
    setIsSpeaking(false);
    stopKeepAlive();
    if (synthRef.current) synthRef.current.cancel();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = '';
      audioRef.current = null;
    }
  }, [stopKeepAlive]);

  return {
    speak,
    stopSpeaking,
    isSpeaking,
    hasSupport: !!(typeof window !== 'undefined' && window.speechSynthesis),
  };
};
