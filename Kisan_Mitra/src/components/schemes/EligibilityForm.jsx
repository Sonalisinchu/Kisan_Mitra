import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Landmark, AlertCircle } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

const EligibilityForm = ({ onSubmit }) => {
  const { t } = useLanguage();
  const [acres, setAcres] = useState('');
  const [category, setCategory] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!acres || !category) {
      setError('Please provide both land ownership details and farmer category.');
      return;
    }

    if (parseFloat(acres) < 0) {
      setError('Land holding cannot be a negative value.');
      return;
    }

    setError('');
    onSubmit({ acres: parseFloat(acres), category });
  };

  return (
    <div className="bg-white border border-earth-sand/30 rounded-2xl p-6 md:p-8 shadow-organic">
      <h2 className="text-lg md:text-xl font-extrabold text-sky-deepGreen flex items-center gap-2 mb-6 border-b border-earth-sand/15 pb-4">
        <Landmark className="h-5 w-5 text-earth-terracotta" />
        <span>Scheme Criteria Checker</span>
      </h2>

      {error && (
        <div className="mb-4 bg-red-50 text-red-700 text-xs rounded-xl p-3.5 border border-red-100 flex items-center gap-2 font-medium">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Land Acres */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
            {t('landAcres')} *
          </label>
          <input
            type="number"
            step="0.1"
            value={acres}
            onChange={(e) => {
              setAcres(e.target.value);
              setError('');
            }}
            placeholder="e.g. 3.5"
            className="w-full bg-slate-50 border border-earth-sand/20 rounded-xl px-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-1 focus:ring-earth-terracotta"
          />
        </div>

        {/* Farmer Category */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
            {t('farmerCategory')} *
          </label>
          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setError('');
            }}
            className="w-full bg-slate-50 border border-earth-sand/20 rounded-xl px-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-1 focus:ring-earth-terracotta"
          >
            <option value="">Select Category</option>
            <option value="marginal">{t('marginal')}</option>
            <option value="small">{t('small')}</option>
            <option value="medium">{t('medium')}</option>
            <option value="large">{t('large')}</option>
            <option value="general">{t('general')}</option>
          </select>
        </div>

        <div className="pt-2">
          <motion.button
            type="submit"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full py-3 bg-earth-terracotta hover:bg-earth-terracotta/90 text-white font-extrabold text-sm uppercase tracking-wider rounded-xl shadow-md transition-colors"
          >
            {t('checkSchemes')}
          </motion.button>
        </div>
      </form>
    </div>
  );
};

export default EligibilityForm;
