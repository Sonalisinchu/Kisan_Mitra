import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Carrot, CheckCircle2, ChevronRight, Sprout } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import CropForm from '../components/crop/CropForm';
import CropResultCard from '../components/crop/CropResultCard';
import api from '../api/api';

const Crop = () => {
  const { t } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [recommendations, setRecommendations] = useState(null);
  const [error, setError] = useState('');

  const handleFormSubmit = async (formData) => {
    setLoading(true);
    setError('');
    setRecommendations(null);

    try {
      const response = await api.get('/crop/recommend', {
        params: formData
      });
      setRecommendations(response.data);
    } catch (err) {
      console.error(err);
      setError('An error occurred while running recommendation model. Please try again.');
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
            <Sprout className="h-4 w-4" />
            <span>Soil Analysis</span>
          </span>
          <h1 className="text-2xl md:text-4xl font-black text-sky-deepGreen mt-1 tracking-tight">
            {t('cropRecommendation')}
          </h1>
          <p className="text-xs md:text-sm text-slate-500 font-bold mt-1">
            Enter chemical concentrations to identify crops with peak yield probability.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Form */}
        <div className="lg:col-span-1">
          <CropForm onSubmit={handleFormSubmit} />
        </div>

        {/* Right Output Area */}
        <div className="lg:col-span-2 space-y-6">
          <AnimatePresence mode="wait">
            
            {/* Loading Overlay */}
            {loading && (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-[360px] w-full bg-white/60 border border-earth-sand/20 rounded-2xl flex flex-col items-center justify-center p-6 text-center"
              >
                <div className="h-12 w-12 rounded-full border-4 border-earth-sand border-t-earth-terracotta animate-spin mb-4" />
                <h3 className="text-base font-bold text-sky-deepGreen">Analyzing soil chemistry...</h3>
                <p className="text-xs text-slate-400 mt-1 max-w-xs">Simulating organic matching models across regional farm metrics.</p>
              </motion.div>
            )}

            {/* Error Message */}
            {error && (
              <motion.div
                key="error"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-red-50 text-red-700 text-xs rounded-xl p-4 border border-red-100 font-semibold"
              >
                ⚠ {error}
              </motion.div>
            )}

            {/* Recommendations Output list */}
            {recommendations && !loading && (
              <motion.div
                key="results"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between border-b border-earth-sand/15 pb-3">
                  <h2 className="text-base md:text-lg font-black text-sky-deepGreen">
                    {t('cropResultsTitle')}
                  </h2>
                  <span className="text-[10px] uppercase font-bold text-earth-terracotta bg-earth-sand/15 px-2 py-0.5 rounded-full">
                    {recommendations.length} Matches Found
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {recommendations.map((crop, idx) => (
                    <CropResultCard key={crop.name} crop={crop} index={idx} />
                  ))}
                </div>
              </motion.div>
            )}

            {/* Placeholder Initial View */}
            {!recommendations && !loading && !error && (
              <motion.div
                key="initial"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="h-[360px] w-full border-2 border-dashed border-earth-sand/40 rounded-2xl flex flex-col items-center justify-center p-6 text-center text-slate-500"
              >
                <Carrot className="h-12 w-12 text-earth-sand mb-4" />
                <h3 className="text-sm font-bold text-sky-deepGreen/85">No recommendations queried yet</h3>
                <p className="text-xs text-slate-400 mt-1 max-w-xs leading-relaxed">
                  Fill out the parameters on the left or select a district to auto-fill defaults and recommendation.
                </p>
              </motion.div>
            )}

          </AnimatePresence>
        </div>

      </div>

    </div>
  );
};

export default Crop;
