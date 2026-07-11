import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, RefreshCw, AlertCircle } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import api from '../../api/api';

const districtsList = ['Belagavi', 'Haveri', 'Pune', 'Nashik', 'Mathura', 'Patna'];

const CropForm = ({ onSubmit }) => {
  const { t } = useLanguage();
  
  const [formData, setFormData] = useState({
    district: '',
    nitrogen: '',
    phosphorus: '',
    potassium: '',
    ph: '',
    temp: '',
    humidity: '',
    rainfall: ''
  });

  const [loadingSoil, setLoadingSoil] = useState(false);
  const [validationError, setValidationError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setValidationError('');
  };

  const handleAutoFill = async () => {
    if (!formData.district) {
      setValidationError('Please select a district first to auto-fill.');
      return;
    }
    setLoadingSoil(true);
    setValidationError('');
    try {
      const response = await api.get('/soil/defaults', {
        params: { district: formData.district }
      });
      const data = response.data;
      setFormData(prev => ({
        ...prev,
        nitrogen: data.nitrogen,
        phosphorus: data.phosphorus,
        potassium: data.potassium,
        ph: data.ph,
        temp: data.temp,
        humidity: data.humidity,
        rainfall: data.rainfall
      }));
    } catch (err) {
      console.error(err);
      setValidationError('Failed to fetch defaults. Please enter values manually.');
    } finally {
      setLoadingSoil(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Simple verification
    const { district, nitrogen, phosphorus, potassium, ph, temp, humidity, rainfall } = formData;
    if (!district || !nitrogen || !phosphorus || !potassium || !ph || !temp || !humidity || !rainfall) {
      setValidationError('All soil and weather parameters are required.');
      return;
    }

    if (parseFloat(ph) < 0 || parseFloat(ph) > 14) {
      setValidationError('pH value must be between 0 and 14.');
      return;
    }

    onSubmit(formData);
  };

  return (
    <div className="bg-white border border-earth-sand/30 rounded-2xl p-6 md:p-8 shadow-organic">
      <div className="flex justify-between items-center mb-6 border-b border-earth-sand/15 pb-4">
        <h2 className="text-lg md:text-xl font-extrabold text-sky-deepGreen flex items-center gap-2">
          <MapPin className="h-5 w-5 text-earth-terracotta" />
          <span>{t('cropFormTitle')}</span>
        </h2>
        
        {formData.district && (
          <button
            type="button"
            onClick={handleAutoFill}
            disabled={loadingSoil}
            className="flex items-center gap-1.5 text-xs font-bold text-earth-terracotta hover:text-sky-deepGreen transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loadingSoil ? 'animate-spin' : ''}`} />
            <span>{loadingSoil ? t('loadingSoil') : t('autoFill')}</span>
          </button>
        )}
      </div>

      {validationError && (
        <div className="mb-4 bg-red-50 text-red-700 text-xs rounded-xl p-3.5 border border-red-100 flex items-center gap-2 font-medium">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{validationError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* District Select */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
            {t('district')} *
          </label>
          <select
            name="district"
            value={formData.district}
            onChange={handleChange}
            className="w-full bg-slate-50 border border-earth-sand/20 rounded-xl px-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-1 focus:ring-earth-terracotta"
          >
            <option value="">Select District</option>
            {districtsList.map(dist => (
              <option key={dist} value={dist}>{dist}</option>
            ))}
          </select>
        </div>

        {/* NPK Inputs Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              {t('nitrogen')}
            </label>
            <input
              type="number"
              name="nitrogen"
              value={formData.nitrogen}
              onChange={handleChange}
              placeholder="e.g. 80"
              className="w-full bg-slate-50 border border-earth-sand/20 rounded-xl px-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-1 focus:ring-earth-terracotta"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              {t('phosphorus')}
            </label>
            <input
              type="number"
              name="phosphorus"
              value={formData.phosphorus}
              onChange={handleChange}
              placeholder="e.g. 40"
              className="w-full bg-slate-50 border border-earth-sand/20 rounded-xl px-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-1 focus:ring-earth-terracotta"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              {t('potassium')}
            </label>
            <input
              type="number"
              name="potassium"
              value={formData.potassium}
              onChange={handleChange}
              placeholder="e.g. 200"
              className="w-full bg-slate-50 border border-earth-sand/20 rounded-xl px-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-1 focus:ring-earth-terracotta"
            />
          </div>
        </div>

        {/* pH and Temp Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              {t('ph')}
            </label>
            <input
              type="number"
              step="0.1"
              name="ph"
              value={formData.ph}
              onChange={handleChange}
              placeholder="e.g. 6.5"
              className="w-full bg-slate-50 border border-earth-sand/20 rounded-xl px-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-1 focus:ring-earth-terracotta"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              {t('temp')}
            </label>
            <input
              type="number"
              name="temp"
              value={formData.temp}
              onChange={handleChange}
              placeholder="e.g. 28"
              className="w-full bg-slate-50 border border-earth-sand/20 rounded-xl px-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-1 focus:ring-earth-terracotta"
            />
          </div>
        </div>

        {/* Humidity and Rainfall Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              {t('humidity')}
            </label>
            <input
              type="number"
              name="humidity"
              value={formData.humidity}
              onChange={handleChange}
              placeholder="e.g. 70"
              className="w-full bg-slate-50 border border-earth-sand/20 rounded-xl px-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-1 focus:ring-earth-terracotta"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              {t('rainfall')}
            </label>
            <input
              type="number"
              name="rainfall"
              value={formData.rainfall}
              onChange={handleChange}
              placeholder="e.g. 1000"
              className="w-full bg-slate-50 border border-earth-sand/20 rounded-xl px-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-1 focus:ring-earth-terracotta"
            />
          </div>
        </div>

        <div className="pt-4">
          <motion.button
            type="submit"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full py-3.5 bg-earth-terracotta hover:bg-earth-terracotta/90 text-white font-extrabold text-sm uppercase tracking-wider rounded-xl shadow-md transition-colors"
          >
            {t('submitRecommend')}
          </motion.button>
        </div>
      </form>
    </div>
  );
};

export default CropForm;
