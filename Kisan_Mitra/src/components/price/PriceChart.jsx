import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useLanguage } from '../../context/LanguageContext';

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-earth-sand/40 rounded-xl p-3 shadow-premium text-xs">
        <p className="font-extrabold text-sky-deepGreen">{payload[0].payload.day}</p>
        <p className="text-earth-terracotta font-black mt-1">
          ₹{payload[0].value.toLocaleString()} <span className="text-[10px] text-slate-500 font-semibold">/ quintal</span>
        </p>
      </div>
    );
  }
  return null;
};

const PriceChart = ({ data }) => {
  const { t } = useLanguage();

  if (!data || data.length === 0) {
    return (
      <div className="h-72 w-full flex items-center justify-center bg-slate-50 border border-slate-100 rounded-2xl">
        <span className="text-xs text-slate-400 font-bold">No historical price data loaded</span>
      </div>
    );
  }

  return (
    <div className="bg-white border border-earth-sand/30 rounded-2xl p-6 shadow-organic">
      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-6">
        {t('priceTrend')}
      </h3>
      
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
          >
            <defs>
              <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#B5651D" stopOpacity={0.2}/>
                <stop offset="95%" stopColor="#B5651D" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
            <XAxis 
              dataKey="day" 
              tick={{ fill: '#4B5563', fontSize: 10, fontWeight: 600 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis 
              tick={{ fill: '#4B5563', fontSize: 10, fontWeight: 600 }}
              axisLine={false}
              tickLine={false}
              domain={['auto', 'auto']}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area 
              type="monotone" 
              dataKey="price" 
              stroke="#B5651D" 
              strokeWidth={3}
              fillOpacity={1} 
              fill="url(#colorPrice)" 
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default PriceChart;
