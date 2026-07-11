import React from 'react';
import { Thermometer, Droplets, Wind, ShieldAlert, Sun, CloudRain } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

const WeatherCard = ({ weather, district }) => {
  const { t } = useLanguage();

  if (!weather) return null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Current Conditions Block */}
      <div className="lg:col-span-2 bg-gradient-to-br from-white to-earth-sand/5 border border-earth-sand/30 rounded-2xl p-6 md:p-8 shadow-organic flex flex-col justify-between">
        <div>
          <span className="text-[10px] uppercase font-extrabold text-slate-400 tracking-wider">
            Live Weather Conditions
          </span>
          <h2 className="text-xl md:text-2xl font-black text-sky-deepGreen mt-0.5">
            {district}
          </h2>
          
          <div className="flex items-center gap-4 mt-6">
            {weather.rainProb > 50 ? (
              <CloudRain className="h-16 w-16 text-sky-lightGreen animate-bounce" />
            ) : (
              <Sun className="h-16 w-16 text-amber-500 animate-spin-slow" />
            )}
            <div>
              <span className="text-4xl md:text-5xl font-black text-sky-deepGreen">
                {weather.temp}°C
              </span>
              <span className="text-xs text-slate-500 font-bold block uppercase tracking-wide mt-1">
                {weather.rainProb > 50 ? 'Precipitation Likely' : 'Clear Skies'}
              </span>
            </div>
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-3 gap-4 border-t border-earth-sand/15 pt-6 mt-8">
          <div className="flex flex-col items-center p-2.5 bg-slate-50 border border-slate-100 rounded-xl text-center">
            <Droplets className="h-5 w-5 text-sky-lightGreen mb-1.5" />
            <span className="text-[10px] text-slate-400 font-bold uppercase">{t('humidityLabel')}</span>
            <span className="text-sm font-extrabold text-sky-deepGreen mt-0.5">{weather.humidity}%</span>
          </div>
          
          <div className="flex flex-col items-center p-2.5 bg-slate-50 border border-slate-100 rounded-xl text-center">
            <Wind className="h-5 w-5 text-slate-500 mb-1.5" />
            <span className="text-[10px] text-slate-400 font-bold uppercase">{t('windLabel')}</span>
            <span className="text-sm font-extrabold text-sky-deepGreen mt-0.5">{weather.wind} <span className="text-[10px] font-normal">km/h</span></span>
          </div>
          
          <div className="flex flex-col items-center p-2.5 bg-slate-50 border border-slate-100 rounded-xl text-center">
            <CloudRain className="h-5 w-5 text-sky-deepGreen mb-1.5" />
            <span className="text-[10px] text-slate-400 font-bold uppercase">{t('rainProbLabel').split(' ')[0]}</span>
            <span className="text-sm font-extrabold text-sky-deepGreen mt-0.5">{weather.rainProb}%</span>
          </div>
        </div>
      </div>

      {/* Farm Advisory Block */}
      <div className="bg-sky-deepGreen text-earth-cream border border-sky-deepGreen/10 rounded-2xl p-6 md:p-8 shadow-premium flex flex-col justify-between relative overflow-hidden">
        <div className="absolute -right-8 -bottom-8 h-24 w-24 rounded-full bg-white/5 blur-md" />
        
        <div>
          <span className="text-[10px] uppercase font-extrabold text-earth-sand tracking-wider flex items-center gap-1">
            <ShieldAlert className="h-4 w-4 text-earth-sand" />
            <span>{t('weatherAdviceTitle')}</span>
          </span>
          
          <h3 className="text-lg font-extrabold text-white mt-2 tracking-tight">
            Expert Crop Advisory
          </h3>
          
          <p className="text-xs md:text-sm text-white/85 leading-relaxed font-medium mt-6 italic border-l-2 border-earth-sand/40 pl-3">
            "{weather.advice}"
          </p>
        </div>

        <div className="mt-8 pt-4 border-t border-white/10 text-[10px] text-earth-sand font-bold uppercase tracking-wider flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-earth-sand" />
          <span>Synced with Agri-Meteorology Dept</span>
        </div>
      </div>

    </div>
  );
};

export default WeatherCard;
