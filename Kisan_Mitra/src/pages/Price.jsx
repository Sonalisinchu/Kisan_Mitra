import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DollarSign, ShieldCheck, ArrowUpRight, ArrowDownRight, RefreshCw, BarChart2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import MandiSelector from '../components/price/MandiSelector';
import PriceChart from '../components/price/PriceChart';
import api from '../api/api';

const Price = () => {
  const { t } = useLanguage();
  const [crop, setCrop] = useState('Wheat');
  const [state, setState] = useState('Karnataka');
  const [district, setDistrict] = useState('Belagavi');
  const [loading, setLoading] = useState(false);
  const [priceData, setPriceData] = useState(null);
  const [forecastData, setForecastData] = useState([]);
  const [error, setError] = useState('');

  const fetchPriceDetails = async () => {
    setLoading(true);
    setError('');
    try {
      const [currentRes, forecastRes] = await Promise.all([
        api.get('/price/current', { params: { crop, state, district } }),
        api.get('/price/forecast', { params: { crop, state, district } })
      ]);
      setPriceData(currentRes.data);
      setForecastData(forecastRes.data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch market rates. Checking local connection...');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPriceDetails();
  }, [crop, state, district]);

  const isUp = priceData ? priceData.trend >= 0 : true;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-earth-sand/20 pb-6">
        <div>
          <span className="text-[10px] uppercase font-black text-earth-terracotta tracking-wider flex items-center gap-1">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            <span>Mandi Rate Portal</span>
          </span>
          <h1 className="text-2xl md:text-4xl font-black text-sky-deepGreen mt-1 tracking-tight">
            {t('mandiTitle')}
          </h1>
          <p className="text-xs md:text-sm text-slate-500 font-bold mt-1">
            Real-time market commodity prices and historical indices from APMC servers.
          </p>
        </div>
      </div>

      {/* Selectors */}
      <MandiSelector
        selectedCrop={crop}
        selectedState={state}
        selectedDistrict={district}
        onCropChange={setCrop}
        onStateChange={setState}
        onDistrictChange={setDistrict}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Card: Price details */}
        <div className="lg:col-span-1 flex flex-col gap-6">
          
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-72 bg-white border border-earth-sand/20 rounded-2xl flex flex-col items-center justify-center p-6 text-center shadow-organic"
              >
                <RefreshCw className="h-8 w-8 text-earth-terracotta animate-spin mb-3" />
                <span className="text-xs font-bold text-sky-deepGreen">Updating mandi rates...</span>
              </motion.div>
            ) : error ? (
              <motion.div
                key="error"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-72 bg-white border border-red-200 rounded-2xl flex flex-col items-center justify-center p-6 text-center shadow-organic"
              >
                <span className="text-xs font-bold text-red-600">{error}</span>
                <button
                  onClick={fetchPriceDetails}
                  className="mt-4 px-4 py-2 bg-earth-terracotta text-white rounded-xl text-xs font-bold hover:bg-earth-terracotta/90 transition-colors"
                >
                  Retry
                </button>
              </motion.div>
            ) : priceData ? (
              <motion.div
                key="details"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="bg-white border border-earth-sand/30 rounded-2xl p-6 md:p-8 shadow-organic flex flex-col justify-between h-72 hover:border-earth-terracotta/30 transition-colors"
              >
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-[10px] uppercase font-bold text-sky-deepGreen/70 tracking-wider">
                      {priceData.crop} Rates
                    </span>
                    <span className="text-[9px] font-extrabold bg-emerald-50 text-emerald-800 border border-emerald-100 rounded-full px-2 py-0.5">
                      {t('govtVerified')}
                    </span>
                  </div>

                  <span className="text-xs text-slate-500 block uppercase font-bold">
                    {t('currentPrice')}
                  </span>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className="text-3xl md:text-4xl font-black text-sky-deepGreen">
                      ₹{priceData.currentPrice?.toLocaleString() ?? '—'}
                    </span>
                    <span className="text-xs text-slate-500 font-bold">/ qtl</span>
                  </div>

                  {priceData.district && (
                    <span className="text-[10px] text-slate-400 font-semibold mt-1 block">
                      {priceData.district}, {state}
                    </span>
                  )}
                </div>

                <div className="border-t border-earth-sand/15 pt-4 grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-[10px] text-slate-500 block uppercase font-bold">
                      {t('prevPrice')}
                    </span>
                    <span className="text-sm font-extrabold text-slate-700 block mt-0.5">
                      ₹{priceData.prevPrice?.toLocaleString() ?? '—'}
                    </span>
                  </div>
                  
                  <div>
                    <span className="text-[10px] text-slate-500 block uppercase font-bold">
                      {t('trend')}
                    </span>
                    <span className={`text-sm font-black flex items-center gap-0.5 mt-0.5 ${
                      isUp ? 'text-emerald-600' : 'text-red-600'
                    }`}>
                      {isUp ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownRight className="h-4 w-4" />}
                      {isUp ? `+${priceData.trend}%` : `${priceData.trend}%`}
                    </span>
                  </div>
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
          
          {/* Static informational box */}
          <div className="bg-sky-deepGreen text-earth-cream rounded-2xl p-5 border border-sky-deepGreen/10 shadow-premium flex items-start gap-3">
            <BarChart2 className="h-5 w-5 text-earth-sand shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-extrabold text-earth-sand block">APMC Regulatory Notice</span>
              <p className="text-xs font-semibold leading-relaxed text-white/90">
                Rates display standard market base rates. Actual trading rates may vary based on moisture contents and grain quality.
              </p>
            </div>
          </div>

        </div>

        {/* Right Card: Area Chart */}
        <div className="lg:col-span-2">
          <PriceChart data={forecastData} />
        </div>

      </div>

    </div>
  );
};

export default Price;
