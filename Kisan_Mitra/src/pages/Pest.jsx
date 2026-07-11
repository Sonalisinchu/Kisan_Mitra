import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bug, Sparkles, AlertTriangle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import PestUpload from '../components/pest/PestUpload';
import PestResultCard from '../components/pest/PestResultCard';
import api from '../api/api';

const Pest = () => {
  const { t } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleDetectStart = () => {
    setLoading(true);
    setError('');
    setResult(null);
  };

  const handleDetectSuccess = async () => {
    try {
      const response = await api.get('/pest/detect');
      setResult(response.data);
    } catch (err) {
      console.error(err);
      setError('Failed to analyze the leaf sample. Please ensure image clarity.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-earth-sand/20 pb-6">
        <div>
          <span className="text-[10px] uppercase font-black text-earth-terracotta tracking-wider flex items-center gap-1">
            <Sparkles className="h-4 w-4 text-earth-terracotta animate-pulse" />
            <span>AI Pathology Diagnostics</span>
          </span>
          <h1 className="text-2xl md:text-4xl font-black text-sky-deepGreen mt-1 tracking-tight">
            {t('pestTitle')}
          </h1>
          <p className="text-xs md:text-sm text-slate-500 font-bold mt-1">
            Scan images of crop leaves to detect structural decay, insect activity, or fungal blights.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Left Side: Upload Zone */}
        <div className="space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
            Image Submission Zone
          </h2>
          <PestUpload 
            onDetectStart={handleDetectStart} 
            onDetectSuccess={handleDetectSuccess} 
            isLoading={loading} 
          />
        </div>

        {/* Right Side: Results */}
        <div className="space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
            Diagnostic Response Sheet
          </h2>

          <AnimatePresence mode="wait">
            {/* Loading Indicator */}
            {loading && (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-[260px] w-full bg-white border border-earth-sand/20 rounded-2xl flex flex-col items-center justify-center p-6 text-center shadow-organic"
              >
                <div className="h-10 w-10 border-4 border-earth-sand border-t-earth-terracotta rounded-full animate-spin mb-4" />
                <h3 className="text-sm font-bold text-sky-deepGreen">{t('scanActive')}</h3>
                <p className="text-xs text-slate-400 mt-1">Analyzing tissue pixels against verified pathogen libraries...</p>
              </motion.div>
            )}

            {/* Success result details */}
            {result && !loading && (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
              >
                <PestResultCard result={result} />
              </motion.div>
            )}

            {/* Error notifications */}
            {error && (
              <motion.div
                key="error"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-red-50 text-red-700 text-xs rounded-2xl p-4 border border-red-100 font-semibold"
              >
                ⚠ {error}
              </motion.div>
            )}

            {/* Placeholder Initial instructions */}
            {!result && !loading && !error && (
              <motion.div
                key="initial"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="h-[260px] w-full border-2 border-dashed border-earth-sand/40 rounded-2xl flex flex-col items-center justify-center p-6 text-center text-slate-400 shadow-sm"
              >
                <Bug className="h-12 w-12 text-earth-sand mb-4" />
                <h3 className="text-sm font-bold text-sky-deepGreen/85">No diagnosis performed</h3>
                <p className="text-xs text-slate-400 mt-1 max-w-xs leading-relaxed">
                  Drag and drop a photo or trigger the camera simulator on the left to initialize plant patholody diagnostic.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>

    </div>
  );
};

export default Pest;
