import React from 'react';
import { motion } from 'framer-motion';
import { Carrot, Bug, DollarSign, CloudSun, BookOpen, Globe, WifiOff, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import PriceTicker from '../components/dashboard/PriceTicker';
import ModuleCard from '../components/dashboard/ModuleCard';

const Home = ({ onOpenAssistant }) => {
  const { t } = useLanguage();

  const modules = [
    {
      title: t('cropRecommendation'),
      description: t('cropDesc'),
      path: '/crop',
      icon: Carrot,
      accentClass: 'text-orange-600',
      bgAccentClass: 'bg-orange-50',
      iconLiftClass: 'icon-lift-orange'
    },
    {
      title: t('pestDetection'),
      description: t('pestDesc'),
      path: '/pest',
      icon: Bug,
      accentClass: 'text-red-600',
      bgAccentClass: 'bg-red-50',
      iconLiftClass: 'icon-lift-red'
    },
    {
      title: t('mandiPrices'),
      description: t('priceDesc'),
      path: '/price',
      icon: DollarSign,
      accentClass: 'text-emerald-600',
      bgAccentClass: 'bg-emerald-50',
      iconLiftClass: 'icon-lift-emerald'
    },
    {
      title: t('weatherForecast'),
      description: t('weatherDesc'),
      path: '/weather',
      icon: CloudSun,
      accentClass: 'text-sky-600',
      bgAccentClass: 'bg-sky-50',
      iconLiftClass: 'icon-lift-sky'
    },
    {
      title: t('governmentSchemes'),
      description: t('schemesDesc'),
      path: '/schemes',
      icon: BookOpen,
      accentClass: 'text-amber-600',
      bgAccentClass: 'bg-amber-50',
      iconLiftClass: 'icon-lift-amber'
    }
  ];

  return (
    <div className="space-y-12 pb-16">
      
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-sky-deepGreen to-sky-lightGreen text-earth-cream px-6 py-12 md:py-20 shadow-premium">
        
        {/* Floating Organic Decorative Blobs */}
        <motion.div
          animate={{ y: [0, -15, 0], rotate: [0, 360, 0] }}
          transition={{ repeat: Infinity, duration: 10, ease: 'easeInOut' }}
          className="absolute -left-12 -top-12 h-48 w-48 rounded-full bg-white/5 blur-xl pointer-events-none"
        />
        <motion.div
          animate={{ y: [0, 15, 0] }}
          transition={{ repeat: Infinity, duration: 8, ease: 'easeInOut', delay: 2 }}
          className="absolute -right-16 -bottom-16 h-60 w-60 rounded-full bg-white/5 blur-2xl pointer-events-none"
        />

        {/* Geometric decorative shapes scattered in hero bg */}
        <div className="hero-geo hero-geo-square" style={{ top: '15%', left: '8%' }} />
        <div className="hero-geo hero-geo-hex" style={{ top: '70%', left: '5%' }} />
        <div className="hero-geo hero-geo-diamond" style={{ top: '25%', right: '4%' }} />
        <div className="hero-geo hero-geo-square" style={{ bottom: '12%', right: '12%', width: '24px', height: '24px' }} />
        <div className="hero-geo hero-geo-hex" style={{ top: '10%', right: '20%', width: '28px', height: '28px' }} />

        <div className="relative max-w-6xl mx-auto flex flex-col md:flex-row items-center gap-10 md:gap-16">
          {/* Left side: text content */}
          <div className="flex-1 space-y-6 text-center md:text-left">
            <motion.span
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="inline-block px-3 py-1 bg-white/20 text-white rounded-full text-xs font-bold uppercase tracking-wider"
            >
              🇮🇳 Digital India Agri Platform
            </motion.span>
            
            <motion.h1
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-3xl md:text-5xl lg:text-6xl font-black tracking-tight leading-tight"
            >
              {t('heroTitle')}
            </motion.h1>
            
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-base md:text-xl text-earth-sand font-bold tracking-wide"
            >
              {t('heroSubtitle')}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-col sm:flex-row justify-center md:justify-start gap-4 pt-4"
            >
              <button
                onClick={onOpenAssistant}
                className="px-8 py-3.5 rounded-2xl bg-earth-terracotta hover:bg-earth-terracotta/90 text-white font-extrabold text-sm uppercase tracking-wider transition-all shadow-md transform hover:-translate-y-0.5 active:translate-y-0"
              >
                {t('ctaStart')}
              </button>
              <a
                href="#explore-grid"
                className="px-8 py-3.5 rounded-2xl border border-white/30 hover:bg-white/10 text-white font-extrabold text-sm uppercase tracking-wider transition-all flex items-center justify-center"
              >
                Explore Modules
              </a>
            </motion.div>
          </div>
        </div>


      </section>

      {/* 2. Scrolling Price Marquee */}
      <PriceTicker />

      {/* 3. Stat Cards Grid */}
      <section className="max-w-7xl mx-auto px-4 grid grid-cols-1 sm:grid-cols-3 gap-6">
        {/* 3 Languages */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-white border border-earth-sand/30 rounded-2xl p-5 shadow-organic flex items-center gap-4 transition-all duration-300 hover:shadow-premium hover:border-earth-terracotta/35"
        >
          <div className="h-12 w-12 rounded-xl bg-earth-sand/15 border border-earth-sand/20 flex items-center justify-center text-earth-terracotta">
            <Globe className="h-6 w-6" />
          </div>
          <div>
            <span className="text-2xl md:text-3xl font-extrabold text-sky-deepGreen block">3 Languages</span>
            <span className="text-xs font-semibold text-slate-500">English · हिंदी · ಕನ್ನಡ</span>
          </div>
        </motion.div>

        {/* 100% Offline */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="bg-white border border-earth-sand/30 rounded-2xl p-5 shadow-organic flex items-center gap-4 transition-all duration-300 hover:shadow-premium hover:border-earth-terracotta/35"
        >
          <div className="h-12 w-12 rounded-xl bg-earth-sand/15 border border-earth-sand/20 flex items-center justify-center text-earth-terracotta">
            <WifiOff className="h-6 w-6" />
          </div>
          <div>
            <span className="text-2xl md:text-3xl font-extrabold text-sky-deepGreen block">100% Offline</span>
            <span className="text-xs font-semibold text-slate-500">Voice via Vosk STT</span>
          </div>
        </motion.div>

        {/* Gov. Verified */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="bg-white border border-earth-sand/30 rounded-2xl p-5 shadow-organic flex items-center gap-4 transition-all duration-300 hover:shadow-premium hover:border-earth-terracotta/35"
        >
          <div className="h-12 w-12 rounded-xl bg-earth-sand/15 border border-earth-sand/20 flex items-center justify-center text-earth-terracotta">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <span className="text-2xl md:text-3xl font-extrabold text-sky-deepGreen block">Gov. Verified</span>
            <span className="text-xs font-semibold text-slate-500">APMC + data.gov.in sources</span>
          </div>
        </motion.div>
      </section>

      {/* 4. Large Modules Grid */}
      <section id="explore-grid" className="max-w-7xl mx-auto px-4 space-y-6">
        <div className="text-center md:text-left">
          <h2 className="text-2xl md:text-3xl font-black text-sky-deepGreen tracking-tight">
            Agricultural Intelligence Suite
          </h2>
          <p className="text-sm font-semibold text-slate-500 mt-1 max-w-xl leading-relaxed">
            Select an assistant module below to analyze variables or capture crop diagnostics.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {modules.map((mod, index) => (
            <ModuleCard
              key={mod.path}
              title={mod.title}
              description={mod.description}
              path={mod.path}
              icon={mod.icon}
              accentClass={mod.accentClass}
              bgAccentClass={mod.bgAccentClass}
              iconLiftClass={mod.iconLiftClass}
              delay={index * 0.1}
            />
          ))}
        </div>
      </section>

    </div>
  );
};

export default Home;
