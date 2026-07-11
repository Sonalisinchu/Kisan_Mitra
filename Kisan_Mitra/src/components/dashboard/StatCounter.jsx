import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

const StatCounter = ({ target, duration = 1.5, suffix = '', label, icon: Icon }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTimestamp = null;
    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / (duration * 1000), 1);
      
      // Eased progress (outQuad)
      const easeProgress = progress * (2 - progress);
      
      setCount(Math.floor(easeProgress * target));
      
      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        setCount(target);
      }
    };
    
    window.requestAnimationFrame(step);
  }, [target, duration]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-white border border-earth-sand/30 rounded-2xl p-5 shadow-organic flex items-center gap-4 transition-all duration-300 hover:shadow-premium hover:border-earth-terracotta/35"
    >
      {/* Icon Wrapper */}
      {Icon && (
        <div className="h-12 w-12 rounded-xl bg-earth-sand/15 border border-earth-sand/20 flex items-center justify-center text-earth-terracotta">
          <Icon className="h-6 w-6" />
        </div>
      )}
      
      <div>
        <span className="text-2xl md:text-3xl font-extrabold text-sky-deepGreen block">
          {count.toLocaleString()}{suffix}
        </span>
        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
          {label}
        </span>
      </div>
    </motion.div>
  );
};

export default StatCounter;
