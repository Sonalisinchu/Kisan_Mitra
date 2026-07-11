import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { LanguageProvider } from './context/LanguageContext';
import Navbar from './components/layout/Navbar';
import Sidebar from './components/layout/Sidebar';
import Footer from './components/layout/Footer';
import VoiceButton from './components/voice/VoiceButton';
import VoicePanel from './components/voice/VoicePanel';
import Home from './pages/Home';
import Crop from './pages/Crop';
import Pest from './pages/Pest';
import Price from './pages/Price';
import Weather from './pages/Weather';
import Schemes from './pages/Schemes';
import { useVoskSTT } from './components/voice/useVoskSTT';
import { useTTS } from './components/voice/useTTS';
import { useLanguage } from './context/LanguageContext';

const AppContent = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const { language } = useLanguage();

  // Initialize Speech-to-Text hook
  const {
    isListening,
    transcript,
    error,
    isModelLoaded,
    isSimulated,
    startListening,
    stopListening,
    resetTranscript
  } = useVoskSTT(language);

  // Initialize Text-to-Speech hook
  const { speak, stopSpeaking, isSpeaking } = useTTS();

  const handleAssistantToggle = () => {
    if (isAssistantOpen) {
      // close panel & stop listening
      if (isListening) stopListening();
      setIsAssistantOpen(false);
    } else {
      setIsAssistantOpen(true);
      // Auto-trigger microphone capture for high interactive feel
      startListening();
    }
  };

  const handleOpenAssistantFromCTA = () => {
    setIsAssistantOpen(true);
    startListening();
  };

  return (
    <div className="flex flex-col min-h-screen bg-earth-cream text-sky-deepGreen relative">
      
      {/* 1. Header Navigation */}
      <Navbar onMenuClick={() => setIsSidebarOpen(true)} />

      {/* 2. Responsive Mobile Sidebar */}
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      {/* 3. Main Route Content */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <Routes>
          <Route path="/" element={<Home onOpenAssistant={handleOpenAssistantFromCTA} />} />
          <Route path="/crop" element={<Crop />} />
          <Route path="/pest" element={<Pest />} />
          <Route path="/price" element={<Price />} />
          <Route path="/weather" element={<Weather />} />
          <Route path="/schemes" element={<Schemes />} />
        </Routes>
      </main>

      {/* 4. Page Footer */}
      <Footer />

      {/* 5. Floating Voice Assistant Button */}
      <VoiceButton
        onClick={handleAssistantToggle}
        isOpen={isAssistantOpen}
        isModelLoaded={isModelLoaded}
        isListening={isListening}
      />

      {/* 6. Slide-up Voice Assistant Panel */}
      <VoicePanel
        isOpen={isAssistantOpen}
        onClose={() => setIsAssistantOpen(false)}
        isListening={isListening}
        startListening={startListening}
        stopListening={stopListening}
        transcript={transcript}
        error={error}
        isModelLoaded={isModelLoaded}
        speak={speak}
        stopSpeaking={stopSpeaking}
        isSpeaking={isSpeaking}
      />

    </div>
  );
};

const App = () => {
  return (
    <Router>
      <LanguageProvider>
        <AppContent />
      </LanguageProvider>
    </Router>
  );
};

export default App;
