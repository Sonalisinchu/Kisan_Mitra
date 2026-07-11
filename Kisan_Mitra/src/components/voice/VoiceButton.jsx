import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, X, Loader2, Volume2 } from 'lucide-react';

const VoiceButton = ({ onClick, isOpen, isModelLoaded, isListening }) => {
  // Determine button state
  let buttonState = 'IDLE'; // IDLE | LOADING | LISTENING | PANEL_OPEN

  if (isOpen) {
    buttonState = 'PANEL_OPEN';
  } else if (!isModelLoaded) {
    buttonState = 'LOADING';
  } else if (isListening) {
    buttonState = 'LISTENING';
  }

  // Get styles based on state
  const getStyles = () => {
    switch (buttonState) {
      case 'LOADING':
        return 'bg-gray-500 text-white cursor-wait';
      case 'LISTENING':
        return 'bg-[#6B9E5E] text-white shadow-[#6B9E5E]/40';
      case 'PANEL_OPEN':
        return 'bg-[#1B3E17] text-white shadow-emerald-900/40';
      case 'IDLE':
      default:
        return 'bg-[#2D5A27] text-white hover:bg-[#20421C] shadow-emerald-800/30';
    }
  };

  // Tooltip content
  const getTooltip = () => {
    switch (buttonState) {
      case 'LOADING':
        return 'Loading voice model...';
      case 'LISTENING':
        return 'Listening...';
      case 'PANEL_OPEN':
        return 'Close Voice Panel';
      case 'IDLE':
      default:
        return 'Click to ask KisanMitra';
    }
  };

  // Pulse rings variants
  const ringVariants = {
    animate: (i) => ({
      scale: [1, 2.2],
      opacity: [0.6, 0],
      transition: {
        delay: i * 0.4,
        duration: 1.5,
        repeat: Infinity,
        ease: "easeOut"
      }
    })
  };

  return (
    <div className="fixed bottom-6 right-6 z-[9999] flex items-center justify-center">
      {/* Pulse Rings - only visible during listening */}
      <AnimatePresence>
        {buttonState === 'LISTENING' && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                custom={i}
                variants={ringVariants}
                animate="animate"
                className="absolute h-[60px] w-[60px] rounded-full bg-[#6B9E5E]/50"
              />
            ))}
          </div>
        )}
      </AnimatePresence>

      {/* Main Button */}
      <motion.button
        onClick={onClick}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.94 }}
        className={`relative flex h-[60px] w-[60px] items-center justify-center rounded-full shadow-lg transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#2D5A27] ${getStyles()}`}
        title={getTooltip()}
        aria-label={getTooltip()}
      >
        <AnimatePresence mode="wait">
          {buttonState === 'LOADING' && (
            <motion.div
              key="loading"
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.7, opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <Loader2 className="h-6 w-6 animate-spin" />
            </motion.div>
          )}

          {buttonState === 'LISTENING' && (
            <motion.div
              key="listening"
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.7, opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <Volume2 className="h-6 w-6 animate-pulse" />
            </motion.div>
          )}

          {buttonState === 'PANEL_OPEN' && (
            <motion.div
              key="open"
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.7, opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <X className="h-6 w-6" />
            </motion.div>
          )}

          {buttonState === 'IDLE' && (
            <motion.div
              key="idle"
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.7, opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <Mic className="h-6 w-6" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>
    </div>
  );
};

export default VoiceButton;
