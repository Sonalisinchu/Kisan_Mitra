import React, { useMemo } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { Sprout, MapPin, Map } from 'lucide-react';

const cropsList = [
  'Wheat', 'Rice', 'Cotton', 'Tomato', 'Potato', 'Onion',
  'Maize', 'Sugarcane', 'Soybean', 'Groundnut', 'Jowar', 'Bajra'
];

const stateDistricts = {
  'Karnataka':        ['Belagavi', 'Haveri', 'Mandya'],
  'Maharashtra':      ['Pune', 'Nashik', 'Nagpur', 'Solapur'],
  'Uttar Pradesh':    ['Lucknow', 'Mathura', 'Agra', 'Varanasi'],
  'Bihar':            ['Patna', 'Muzaffarpur'],
  'Punjab':           ['Ludhiana', 'Amritsar'],
  'Madhya Pradesh':   ['Indore', 'Bhopal'],
  'Rajasthan':        ['Jaipur', 'Jodhpur'],
  'Gujarat':          ['Ahmedabad', 'Rajkot'],
  'Tamil Nadu':       ['Chennai', 'Coimbatore'],
  'Andhra Pradesh':   ['Guntur', 'Kurnool'],
  'Telangana':        ['Hyderabad'],
  'West Bengal':      ['Kolkata'],
  'Haryana':          ['Karnal', 'Hisar'],
};

const statesList = Object.keys(stateDistricts);

const MandiSelector = ({
  selectedCrop,
  selectedState,
  selectedDistrict,
  onCropChange,
  onStateChange,
  onDistrictChange,
}) => {
  const { t } = useLanguage();

  // Districts filtered by currently selected state
  const districtsList = useMemo(
    () => stateDistricts[selectedState] || [],
    [selectedState]
  );

  // When state changes, reset district to the first available one
  const handleStateChange = (newState) => {
    onStateChange(newState);
    const first = stateDistricts[newState]?.[0] || '';
    onDistrictChange(first);
  };

  return (
    <div className="bg-white border border-earth-sand/30 rounded-2xl p-6 shadow-organic grid grid-cols-1 md:grid-cols-3 gap-4">
      {/* Crop Selector */}
      <div>
        <label className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5 flex items-center gap-1">
          <Sprout className="h-4 w-4 text-earth-terracotta" />
          <span>{t('selectCrop')}</span>
        </label>
        <select
          value={selectedCrop}
          onChange={(e) => onCropChange(e.target.value)}
          className="w-full bg-slate-50 border border-earth-sand/20 rounded-xl px-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-1 focus:ring-earth-terracotta"
        >
          {cropsList.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {/* State Selector */}
      <div>
        <label className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5 flex items-center gap-1">
          <Map className="h-4 w-4 text-earth-terracotta" />
          <span>{t('selectState') || 'Select State'}</span>
        </label>
        <select
          value={selectedState}
          onChange={(e) => handleStateChange(e.target.value)}
          className="w-full bg-slate-50 border border-earth-sand/20 rounded-xl px-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-1 focus:ring-earth-terracotta"
        >
          {statesList.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {/* District Selector */}
      <div>
        <label className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5 flex items-center gap-1">
          <MapPin className="h-4 w-4 text-earth-terracotta" />
          <span>{t('selectDistrict')}</span>
        </label>
        <select
          value={selectedDistrict}
          onChange={(e) => onDistrictChange(e.target.value)}
          className="w-full bg-slate-50 border border-earth-sand/20 rounded-xl px-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-1 focus:ring-earth-terracotta"
        >
          {districtsList.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};

export default MandiSelector;
