import React, { useState, useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { ArrowUpRight, ArrowDownRight, TrendingUp } from 'lucide-react';
import api from '../../api/api';

// Fallback static data shown while backend loads or if it fails
const STATIC_TICKER = [
  { crop: 'Wheat (गेहूं / ಗೋಧಿ)',       district: 'Pune',     price: 2550, trend: 2.0 },
  { crop: 'Rice (धान / ಭತ್ತ)',           district: 'Belagavi', price: 3200, trend: 3.23 },
  { crop: 'Cotton (कपास / ಹತ್ತಿ)',       district: 'Haveri',   price: 6900, trend: 2.99 },
  { crop: 'Tomato (टमाटर / ಟೊಮೆಟೊ)',    district: 'Nashik',   price: 2200, trend: 15.79 },
  { crop: 'Potato (आलू / ಆಲೂಗಡ್ಡೆ)',     district: 'Lucknow',  price: 1350, trend: -1.52 },
  { crop: 'Onion (प्याज / ಈರುಳ್ಳಿ)',      district: 'Patna',    price: 1850, trend: 4.5 },
  { crop: 'Soybean (सोयाबीन / ಸೋಯಾ)',    district: 'Indore',   price: 4600, trend: 3.1 },
  { crop: 'Maize (मक्का / ಮೆಕ್ಕೆ ಜೋಳ)',   district: 'Ludhiana', price: 2100, trend: 1.8 },
];

// Crops to fetch with their districts for the live ticker
const TICKER_QUERIES = [
  { crop: 'Wheat',  district: 'Pune' },
  { crop: 'Rice',   district: 'Belagavi' },
  { crop: 'Cotton', district: 'Haveri' },
  { crop: 'Tomato', district: 'Nashik' },
  { crop: 'Potato', district: 'Lucknow' },
  { crop: 'Onion',  district: 'Patna' },
  { crop: 'Soybean', district: 'Indore' },
  { crop: 'Maize',  district: 'Ludhiana' },
];

const PriceTicker = () => {
  const { t } = useLanguage();
  const [tickerData, setTickerData] = useState(STATIC_TICKER);

  useEffect(() => {
    let cancelled = false;

    const fetchTicker = async () => {
      try {
        const results = await Promise.allSettled(
          TICKER_QUERIES.map(({ crop, district }) =>
            api.get('/price/current', { params: { crop, district } })
          )
        );

        if (cancelled) return;

        const live = results
          .map((r, i) => {
            if (r.status !== 'fulfilled') return null;
            const d = r.value.data;
            if (!d || !d.currentPrice) return null;
            return {
              crop: STATIC_TICKER[i].crop, // keep trilingual labels
              district: d.district || TICKER_QUERIES[i].district,
              price: d.currentPrice,
              trend: d.trend || 0,
            };
          })
          .filter(Boolean);

        if (live.length > 0) setTickerData(live);
      } catch {
        // Keep static fallback
      }
    };

    fetchTicker();
    return () => { cancelled = true; };
  }, []);

  return (
    <div className="w-full bg-sky-deepGreen text-earth-cream border-y border-earth-sand/20 py-2.5 overflow-hidden relative flex items-center shadow-soft">
      {/* Label Badge */}
      <div className="absolute left-0 top-0 bottom-0 bg-earth-terracotta text-white flex items-center gap-1.5 px-4 font-bold text-xs uppercase z-10 shadow-md">
        <TrendingUp className="h-4 w-4 animate-bounce" />
        <span className="hidden sm:inline">{t('tickerTitle')}</span>
      </div>

      {/* Scrolling Content Container */}
      <div className="flex w-max animate-marquee space-x-12 pl-36 sm:pl-48">
        {/* Double items for smooth infinite loop */}
        {[...tickerData, ...tickerData].map((item, idx) => {
          const isUp = item.trend >= 0;
          return (
            <div key={idx} className="flex items-center gap-2 whitespace-nowrap text-sm font-bold">
              <span className="text-white">{item.crop}</span>
              <span className="text-earth-sand">({item.district})</span>
              <span className="text-white font-extrabold">₹{item.price.toLocaleString()}</span>
              <span className={`flex items-center text-xs font-black ${
                isUp ? 'text-emerald-400' : 'text-red-400'
              }`}>
                {isUp ? <ArrowUpRight className="h-3.5 w-3.5 inline" /> : <ArrowDownRight className="h-3.5 w-3.5 inline" />}
                {isUp ? `+${item.trend}%` : `${item.trend}%`}
              </span>
            </div>
          );
        })}
      </div>

      {/* Styled Marquee Animation styles inside component */}
      <style>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee {
          animation: marquee 25s linear infinite;
        }
        .animate-marquee:hover {
          animation-play-state: paused;
        }
      `}
      </style>
    </div>
  );
};

export default PriceTicker;
