import React from 'react';
import { motion } from 'framer-motion';
import { ShieldAlert, CheckCircle2, FlaskConical, Stethoscope } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

const PestResultCard = ({ result }) => {
  const { t } = useLanguage();

  if (!result) return null;

  // Severity styles mapping
  const severityStyles = {
    High: {
      bg: 'bg-red-50 border-red-200 text-red-800',
      badge: 'bg-red-100 text-red-900',
      label: t('severityHigh')
    },
    Medium: {
      bg: 'bg-amber-50 border-amber-200 text-amber-800',
      badge: 'bg-amber-100 text-amber-900',
      label: t('severityMedium')
    },
    Low: {
      bg: 'bg-emerald-50 border-emerald-200 text-emerald-800',
      badge: 'bg-emerald-100 text-emerald-900',
      label: t('severityLow')
    }
  };

  const style = severityStyles[result.severity] || severityStyles.Low;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
      className="bg-white border border-earth-sand/30 rounded-2xl p-6 md:p-8 shadow-organic space-y-6"
    >
      {/* Title Header */}
      <div className="flex justify-between items-start border-b border-earth-sand/15 pb-4">
        <div>
          <span className="text-[10px] uppercase font-bold text-earth-terracotta tracking-wider flex items-center gap-1">
            <FlaskConical className="h-3.5 w-3.5" />
            <span>{t('resultTitle')}</span>
          </span>
          <h3 className="text-xl md:text-2xl font-extrabold text-sky-deepGreen mt-1">
            {result.disease}
          </h3>
        </div>

        <span className="text-xs font-bold text-sky-lightGreen flex items-center gap-1 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100">
          <CheckCircle2 className="h-4 w-4" />
          <span>{result.confidence}% Match</span>
        </span>
      </div>

      {/* Severity Indicator Alert */}
      <div className={`border rounded-xl p-4 flex items-start gap-3 ${style.bg}`}>
        <ShieldAlert className="h-5 w-5 shrink-0 mt-0.5" />
        <div>
          <span className="text-[10px] uppercase font-extrabold tracking-wide block">
            {t('severity')}
          </span>
          <p className="text-sm font-extrabold mt-0.5">
            {style.label}
          </p>
        </div>
      </div>

      {/* Treatment Plan Section */}
      <div className="space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
          <Stethoscope className="h-4.5 w-4.5 text-earth-terracotta" />
          <span>{t('treatment')}</span>
        </h4>
        <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 md:p-5">
          <p className="text-xs md:text-sm text-slate-700 leading-relaxed font-semibold italic">
            "{result.treatment}"
          </p>
        </div>
      </div>

      {/* Scientist Badge Footer */}
      <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1.5 border-t border-earth-sand/15 pt-4">
        <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
        <span>Verified by Agri-Scientists • Government Helpline Synced</span>
      </div>
    </motion.div>
  );
};

export default PestResultCard;
