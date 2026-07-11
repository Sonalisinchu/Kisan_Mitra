import React from 'react';
import { motion } from 'framer-motion';
import { Sun, Cloud, CloudRain, CloudLightning } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

const weatherIcons = {
  Sunny: <Sun className="h-7 w-7 text-amber-500" />,
  Cloudy: <Cloud className="h-7 w-7 text-slate-400" />,
  Rainy: <CloudRain className="h-7 w-7 text-sky-lightGreen" />,
  Stormy: <CloudLightning className="h-7 w-7 text-earth-terracotta" />
};

const ForecastStrip = ({ forecast }) => {
  const { t } = useLanguage();

  if (!forecast || forecast.length === 0) return null;

  return (
    <div className="space-y-4">
      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
        {t('forecast7Day')}
      </h3>

      <div className="flex gap-4 overflow-x-auto pb-3 no-scrollbar scroll-smooth">
        {forecast.map((day, idx) => (
          <motion.div
            key={day.day}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: idx * 0.05 }}
            whileHover={{ y: -4 }}
            className="flex-shrink-0 w-28 bg-white border border-earth-sand/30 rounded-2xl p-4 shadow-organic text-center flex flex-col justify-between items-center space-y-3"
          >
            <span className="text-xs font-bold text-sky-deepGreen/80 block">
              {day.day}
            </span>
            
            <div className="flex items-center justify-center p-2 rounded-xl bg-slate-50">
              {weatherIcons[day.state] || <Sun className="h-7 w-7 text-amber-500" />}
            </div>

            <div>
              <span className="text-sm font-black text-sky-deepGreen block">
                {day.temp}°C
              </span>
              <span className="text-[9px] text-slate-400 font-bold block uppercase tracking-wider mt-0.5">
                {day.rainProb}% Rain
              </span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default ForecastStrip;
