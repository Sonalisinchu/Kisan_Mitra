import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, RotateCw, HelpCircle, Thermometer, ShieldAlert, Sparkles } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

const CropResultCard = ({ crop, index }) => {
  const { t } = useLanguage();
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <div 
      onClick={() => setIsFlipped(!isFlipped)}
      className="h-[320px] w-full perspective-1000 cursor-pointer group"
    >
      <div 
        className={`relative w-full h-full duration-700 transform-style-3d transition-transform ${
          isFlipped ? 'rotate-y-180' : ''
        }`}
      >
        
        {/* FRONT SIDE */}
        <div className="absolute inset-0 backface-hidden w-full h-full bg-white border border-earth-sand/30 rounded-2xl p-6 shadow-organic flex flex-col justify-between overflow-hidden">
          {/* Decorative Corner Highlight */}
          <div className="absolute -right-6 -top-6 h-16 w-16 rounded-full bg-sky-lightGreen/15" />
          
          <div>
            <div className="flex justify-between items-start mb-4">
              <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-sky-deepGreen/10 text-sky-deepGreen border border-sky-deepGreen/15">
                Recommendation #{index + 1}
              </span>
              
              <div className="flex items-center gap-1 text-[10px] font-bold text-slate-400 group-hover:text-earth-terracotta transition-colors">
                <RotateCw className="h-3.5 w-3.5" />
                <span>{t('flipViewDetail').split(' ')[0]}</span>
              </div>
            </div>

            <h3 className="text-xl md:text-2xl font-extrabold text-sky-deepGreen mb-3 tracking-tight">
              {crop.name}
            </h3>

            <div className="space-y-2.5 mt-4">
              <div className="flex justify-between items-center bg-slate-55 bg-slate-50 border border-slate-100 rounded-xl px-3.5 py-2">
                <span className="text-xs text-slate-500 font-bold uppercase">{t('confidence')}</span>
                <span className="text-sm font-black text-emerald-600 flex items-center gap-1">
                  <CheckCircle2 className="h-4 w-4" />
                  {crop.confidence}%
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-earth-sand/10 border border-earth-sand/20 rounded-xl p-2.5">
                  <span className="text-[9px] text-slate-500 block uppercase font-bold">{t('temp')}</span>
                  <span className="font-bold text-sky-deepGreen/90 block mt-0.5">{crop.temp}</span>
                </div>
                <div className="bg-earth-sand/10 border border-earth-sand/20 rounded-xl p-2.5">
                  <span className="text-[9px] text-slate-500 block uppercase font-bold">{t('soilReq')}</span>
                  <span className="font-bold text-sky-deepGreen/90 block mt-0.5 truncate">{crop.soilReq}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="text-[10px] text-center italic text-slate-400 mt-2">
            {t('flipViewDetail')}
          </div>
        </div>

        {/* BACK SIDE */}
        <div className="absolute inset-0 backface-hidden rotate-y-180 w-full h-full bg-gradient-to-br from-sky-deepGreen to-sky-lightGreen rounded-2xl p-6 shadow-premium flex flex-col justify-between text-earth-cream overflow-hidden">
          {/* Backdrop blur effect */}
          <div className="absolute -left-10 -bottom-10 h-32 w-32 rounded-full bg-white/5 blur-lg" />
          
          <div>
            <div className="flex justify-between items-start mb-4">
              <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-white/20 text-white flex items-center gap-1">
                <Sparkles className="h-3 w-3" />
                <span>{t('careTips')}</span>
              </span>
              <span className="text-xs font-bold text-earth-sand">{crop.name.split(' (')[0]}</span>
            </div>

            <div className="space-y-3 mt-4">
              <div>
                <span className="text-[9px] uppercase tracking-wider text-earth-sand font-bold block">
                  {t('harvestTime')}
                </span>
                <p className="text-sm font-bold text-white mt-0.5">
                  {crop.harvestTime}
                </p>
              </div>

              <div className="border-t border-white/20 pt-2.5">
                <span className="text-[9px] uppercase tracking-wider text-earth-sand font-bold block">
                  Farming Advisory & Care
                </span>
                <p className="text-xs font-medium leading-relaxed text-white/90 mt-1 max-h-[110px] overflow-y-auto no-scrollbar">
                  {crop.tips}
                </p>
              </div>
            </div>
          </div>

          <div className="text-[10px] text-center italic text-earth-sand/80 mt-2">
            Click to flip card back
          </div>
        </div>

      </div>
    </div>
  );
};

export default CropResultCard;
