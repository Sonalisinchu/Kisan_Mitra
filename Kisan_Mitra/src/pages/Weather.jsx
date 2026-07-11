import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CloudSun, MapPin, RefreshCw, Sparkles } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import WeatherCard from '../components/weather/WeatherCard';
import ForecastStrip from '../components/weather/ForecastStrip';
import api from '../api/api';

const districtsList = ['Belagavi', 'Haveri', 'Pune', 'Nashik', 'Mathura', 'Patna'];

const Weather = () => {
  const { t } = useLanguage();
  const [district, setDistrict] = useState('Pune');
  const [loading, setLoading] = useState(false);
  const [weatherData, setWeatherData] = useState(null);
  const [error, setError] = useState('');

  const fetchWeatherData = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/weather/forecast', {
        params: { district }
      });
      setWeatherData(response.data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch weather forecast. Please check offline status.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWeatherData();
  }, [district]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-earth-sand/20 pb-6">
        <div>
          <span className="text-[10px] uppercase font-black text-earth-terracotta tracking-wider flex items-center gap-1">
            <CloudSun className="h-4 w-4 text-sky-lightGreen" />
            <span>Farming Meteorology</span>
          </span>
          <h1 className="text-2xl md:text-4xl font-black text-sky-deepGreen mt-1 tracking-tight">
            {t('weatherTitle')}
          </h1>
          <p className="text-xs md:text-sm text-slate-500 font-bold mt-1">
            Localized forecasts and agricultural spraying or irrigation advisories.
          </p>
        </div>

        {/* District Selector Pill */}
        <div className="flex items-center gap-2 bg-white border border-earth-sand/30 rounded-2xl px-3 py-1.5 shadow-soft shrink-0">
          <MapPin className="h-4 w-4 text-earth-terracotta" />
          <select
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            className="bg-transparent border-none text-xs font-bold text-sky-deepGreen focus:outline-none cursor-pointer"
          >
            {districtsList.map(dist => (
              <option key={dist} value={dist}>{dist}</option>
            ))}
          </select>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {loading ? (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="h-[380px] w-full bg-white border border-earth-sand/20 rounded-2xl flex flex-col items-center justify-center p-6 text-center shadow-organic"
          >
            <RefreshCw className="h-8 w-8 text-earth-terracotta animate-spin mb-3" />
            <span className="text-xs font-bold text-sky-deepGreen">Fetching meteorology readings...</span>
          </motion.div>
        ) : weatherData ? (
          <motion.div
            key="content"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="space-y-8"
          >
            {/* Current card and Advisory */}
            <WeatherCard weather={weatherData.current} district={district} />

            {/* 7 Day forecast strip */}
            <ForecastStrip forecast={weatherData.forecast} />
          </motion.div>
        ) : null}
      </AnimatePresence>

    </div>
  );
};

export default Weather;
