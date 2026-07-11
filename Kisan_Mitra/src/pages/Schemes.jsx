import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, AlertCircle, RefreshCw, FileCheck } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import EligibilityForm from '../components/schemes/EligibilityForm';
import SchemeCard from '../components/schemes/SchemeCard';
import api from '../api/api';

const Schemes = () => {
  const { t } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [schemes, setSchemes] = useState(null);
  const [error, setError] = useState('');

  const handleFormSubmit = async (formData) => {
    setLoading(true);
    setError('');
    setSchemes(null);

    try {
      const response = await api.get('/scheme/check', {
        params: formData
      });
      setSchemes(response.data);
    } catch (err) {
      console.error(err);
      setError('Could not verify scheme eligibility. Checking database connection...');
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
            <FileCheck className="h-4 w-4 text-emerald-600" />
            <span>Government Subsidy Index</span>
          </span>
          <h1 className="text-2xl md:text-4xl font-black text-sky-deepGreen mt-1 tracking-tight">
            {t('governmentSchemes')}
          </h1>
          <p className="text-xs md:text-sm text-slate-500 font-bold mt-1">
            Discover matched central and state schemes backed by official application routing.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Form */}
        <div className="lg:col-span-1">
          <EligibilityForm onSubmit={handleFormSubmit} />
        </div>

        {/* Right Output */}
        <div className="lg:col-span-2 space-y-6">
          <AnimatePresence mode="wait">
            
            {/* Loading */}
            {loading && (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-[360px] w-full bg-white border border-earth-sand/20 rounded-2xl flex flex-col items-center justify-center p-6 text-center shadow-organic"
              >
                <RefreshCw className="h-10 w-10 text-earth-terracotta animate-spin mb-4" />
                <h3 className="text-sm font-bold text-sky-deepGreen">Verifying eligibility criteria...</h3>
                <p className="text-xs text-slate-400 mt-1 max-w-xs">Connecting with central DBT portals to check criteria thresholds...</p>
              </motion.div>
            )}

            {/* Error */}
            {error && (
              <motion.div
                key="error"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-red-50 text-red-700 text-xs rounded-xl p-4 border border-red-100 font-semibold shadow-sm"
              >
                ⚠ {error}
              </motion.div>
            )}

            {/* Schemes Output */}
            {schemes && !loading && (
              <motion.div
                key="results"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between border-b border-earth-sand/15 pb-3">
                  <h2 className="text-base md:text-lg font-black text-sky-deepGreen">
                    {t('eligibleSchemes')}
                  </h2>
                  <span className="text-[10px] uppercase font-bold text-earth-terracotta bg-earth-sand/15 px-2.5 py-0.5 rounded-full">
                    {schemes.length} Matched Schemes
                  </span>
                </div>

                {schemes.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {schemes.map((scheme, idx) => (
                      <SchemeCard key={scheme.name} scheme={scheme} index={idx} />
                    ))}
                  </div>
                ) : (
                  <div className="bg-amber-50/50 border border-amber-200 text-amber-900 rounded-2xl p-6 text-center text-xs font-semibold leading-relaxed">
                    No matching schemes were found for this land threshold and category combination. Try reducing land acres or selecting a different category.
                  </div>
                )}
              </motion.div>
            )}

            {/* Initial */}
            {!schemes && !loading && !error && (
              <motion.div
                key="initial"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="h-[360px] w-full border-2 border-dashed border-earth-sand/40 rounded-2xl flex flex-col items-center justify-center p-6 text-center text-slate-500 shadow-sm"
              >
                <BookOpen className="h-12 w-12 text-earth-sand mb-4" />
                <h3 className="text-sm font-bold text-sky-deepGreen/85">No eligibility check performed</h3>
                <p className="text-xs text-slate-400 mt-1 max-w-xs leading-relaxed">
                  Submit your land holding size and farming classification category on the left to verify eligible subsidies.
                </p>
              </motion.div>
            )}

          </AnimatePresence>
        </div>

      </div>

    </div>
  );
};

export default Schemes;
