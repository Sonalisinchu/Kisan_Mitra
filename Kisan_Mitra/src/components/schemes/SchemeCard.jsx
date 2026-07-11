import React from 'react';
import { motion } from 'framer-motion';
import { FileText, ArrowUpRight, Award, Gift } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

const SchemeCard = ({ scheme, index }) => {
  const { t } = useLanguage();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      className="bg-white border border-earth-sand/30 rounded-2xl p-6 shadow-organic flex flex-col justify-between hover:border-earth-terracotta/40 transition-colors"
    >
      <div>
        {/* Header Badge */}
        <div className="flex justify-between items-start gap-2 mb-4">
          <span className="text-[10px] uppercase font-bold text-earth-terracotta tracking-wider flex items-center gap-1">
            <Award className="h-3.5 w-3.5" />
            <span>Govt Subsidy</span>
          </span>
          
          <span className="text-[9px] font-extrabold bg-emerald-50 text-emerald-800 border border-emerald-100 rounded-full px-2 py-0.5 whitespace-nowrap">
            {t('govtVerified')}
          </span>
        </div>

        {/* Scheme Title */}
        <h3 className="text-base md:text-lg font-black text-sky-deepGreen leading-snug tracking-tight mb-2">
          {scheme.name}
        </h3>

        {/* Description */}
        <p className="text-xs text-slate-600 leading-relaxed font-semibold mb-4">
          {scheme.description}
        </p>

        {/* Benefits Sub-card */}
        <div className="bg-earth-sand/10 border border-earth-sand/20 rounded-xl p-3 mb-6">
          <span className="text-[9px] uppercase font-extrabold text-sky-deepGreen/80 block tracking-wider flex items-center gap-1">
            <Gift className="h-3 w-3 text-earth-terracotta" />
            <span>{t('schemeBenefits')}</span>
          </span>
          <p className="text-xs font-bold text-sky-deepGreen mt-1">
            {scheme.benefits}
          </p>
        </div>
      </div>

      {/* Official Link CTA */}
      <a
        href={scheme.link}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center justify-center gap-1.5 w-full py-2.5 rounded-xl border border-sky-deepGreen/20 hover:bg-earth-sand/15 text-sky-deepGreen font-bold text-xs uppercase tracking-wider transition-colors mt-auto text-center"
      >
        <FileText className="h-4 w-4" />
        <span>{t('applyNow')}</span>
        <ArrowUpRight className="h-3.5 w-3.5" />
      </a>
    </motion.div>
  );
};

export default SchemeCard;
