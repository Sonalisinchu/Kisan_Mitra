import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sprout, Home, Carrot, Bug, DollarSign, CloudSun, BookOpen } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

const Sidebar = ({ isOpen, onClose }) => {
  const { t } = useLanguage();
  const location = useLocation();

  const menuItems = [
    { path: '/', label: t('home'), icon: Home },
    { path: '/crop', label: t('cropRecommendation'), icon: Carrot },
    { path: '/pest', label: t('pestDetection'), icon: Bug },
    { path: '/price', label: t('mandiPrices'), icon: DollarSign },
    { path: '/weather', label: t('weatherForecast'), icon: CloudSun },
    { path: '/schemes', label: t('governmentSchemes'), icon: BookOpen },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.4 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black lg:hidden"
          />

          {/* Drawer Panel */}
          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-earth-cream border-r border-earth-sand/40 shadow-premium p-5 lg:hidden"
          >
            {/* Header / Logo */}
            <div className="flex items-center justify-between mb-8 pb-4 border-b border-earth-sand/20">
              <div className="flex items-center gap-2">
                <Sprout className="h-6 w-6 text-sky-deepGreen" />
                <span className="font-extrabold text-lg text-earth-terracotta tracking-tight">
                  {t('appName')}
                </span>
              </div>
              <button
                onClick={onClose}
                className="rounded-xl p-1.5 hover:bg-earth-sand/20 text-sky-deepGreen transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Navigation Links */}
            <nav className="flex-1 space-y-1.5">
              {menuItems.map((item) => {
                const isActive = location.pathname === item.path;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={onClose}
                    className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold transition-all duration-300 ${
                      isActive
                        ? 'bg-sky-deepGreen text-earth-cream shadow-sm'
                        : 'text-sky-deepGreen/80 hover:text-earth-terracotta hover:bg-earth-sand/20'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            {/* Footer / Copyright */}
            <div className="mt-auto pt-4 border-t border-earth-sand/15 text-[10px] text-sky-deepGreen/50 font-medium text-center">
              © {new Date().getFullYear()} KisanMitra AI Platform.
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};

export default Sidebar;
