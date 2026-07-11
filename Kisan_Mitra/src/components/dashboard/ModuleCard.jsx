import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

const ModuleCard = ({ title, description, path, icon: Icon, accentClass, bgAccentClass, iconLiftClass, delay }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: delay }}
      whileHover={{ 
        scale: 1.03,
        y: -6,
        boxShadow: "0 20px 35px -10px rgba(45, 90, 39, 0.12), 0 10px 20px -5px rgba(181, 101, 29, 0.08)"
      }}
      className="relative overflow-hidden bg-white border border-earth-sand/30 rounded-2xl p-6 md:p-8 flex flex-col justify-between group shadow-organic transition-all duration-200 ease-in-out hover:-translate-y-[3px]"
    >
      {/* Decorative Blob Graphic */}
      <div className={`absolute -right-10 -top-10 h-32 w-32 rounded-full opacity-10 blur-xl transition-all duration-500 group-hover:scale-125 ${bgAccentClass}`} />

      <div>
        {/* Module Icon Container — 3D lifted effect */}
        <div className={`h-14 w-14 rounded-2xl flex items-center justify-center mb-6 shadow-sm border border-transparent transition-all duration-300 group-hover:border-white/50 group-hover:shadow-md ${bgAccentClass} ${accentClass} ${iconLiftClass || ''}`}>
          <Icon className="h-7 w-7" />
        </div>

        {/* Header Title */}
        <h3 className="text-lg md:text-xl font-extrabold text-sky-deepGreen tracking-tight mb-3 group-hover:text-earth-terracotta transition-colors">
          {title}
        </h3>

        {/* Detail Description */}
        <p className="text-xs md:text-sm text-slate-600 leading-relaxed mb-6 font-medium">
          {description}
        </p>
      </div>

      {/* Action Navigation */}
      <Link 
        to={path} 
        className="flex items-center gap-2 text-xs md:text-sm font-bold text-earth-terracotta group-hover:text-sky-deepGreen transition-colors mt-auto w-fit"
      >
        <span>Explore Module</span>
        <ArrowRight className="h-4.5 w-4.5 transition-transform duration-300 group-hover:translate-x-1" />
      </Link>
    </motion.div>
  );
};

export default ModuleCard;
