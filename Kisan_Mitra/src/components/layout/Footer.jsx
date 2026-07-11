import React from 'react';
import { Link } from 'react-router-dom';
import { Sprout, PhoneCall, ShieldCheck, HeartHandshake } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

const Footer = () => {
  const { t } = useLanguage();

  return (
    <footer className="bg-white border-t border-earth-sand/30 mt-auto">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        
        {/* Top Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start pb-8 border-b border-earth-sand/20">
          
          {/* Logo & Slogan */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-earth-terracotta font-extrabold text-lg">
              <Sprout className="h-5 w-5 text-sky-deepGreen" />
              <span>{t('appName')}</span>
            </div>
            <p className="text-xs text-sky-deepGreen/70 leading-relaxed max-w-sm">
              Providing digital crop diagnostic intelligence, verified mandi market rates, and weather forecasts directly to your farm, offline or online.
            </p>
          </div>

          {/* Quick Links */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-earth-terracotta">
              Modules & Services
            </h4>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <Link to="/crop" className="text-sky-deepGreen hover:text-earth-terracotta transition-colors">{t('cropRecommendation')}</Link>
              <Link to="/pest" className="text-sky-deepGreen hover:text-earth-terracotta transition-colors">{t('pestDetection')}</Link>
              <Link to="/price" className="text-sky-deepGreen hover:text-earth-terracotta transition-colors">{t('mandiPrices')}</Link>
              <Link to="/weather" className="text-sky-deepGreen hover:text-earth-terracotta transition-colors">{t('weatherForecast')}</Link>
              <Link to="/schemes" className="text-sky-deepGreen hover:text-earth-terracotta transition-colors">{t('governmentSchemes')}</Link>
              <Link to="/" className="text-sky-deepGreen hover:text-earth-terracotta transition-colors">{t('home')}</Link>
            </div>
          </div>

          {/* Emergency Support & Verification */}
          <div className="space-y-3 text-xs">
            <h4 className="text-xs font-bold uppercase tracking-wider text-earth-terracotta">
              Farmer Helpdesk & Trust
            </h4>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sky-deepGreen/85 font-medium">
                <PhoneCall className="h-4 w-4 text-earth-terracotta" />
                <span>Kisan Call Center: 1800-180-1551</span>
              </div>
              <div className="flex items-center gap-2 text-sky-deepGreen/85 font-medium">
                <ShieldCheck className="h-4 w-4 text-sky-lightGreen" />
                <span>Live Government Data Verified</span>
              </div>
              <div className="flex items-center gap-2 text-sky-deepGreen/85 font-medium">
                <HeartHandshake className="h-4 w-4 text-pink-700 animate-pulse" />
                <span>Dedicated to India's Annadata</span>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom copyright */}
        <div className="flex flex-col sm:flex-row items-center justify-between pt-6 text-[11px] text-sky-deepGreen/60">
          <p>© {new Date().getFullYear()} KisanMitra AI. Built for the future of Indian agriculture.</p>
          <div className="flex gap-4 mt-2 sm:mt-0">
            <span className="hover:text-earth-terracotta cursor-pointer">Terms of Use</span>
            <span className="hover:text-earth-terracotta cursor-pointer">Privacy Policy</span>
            <span className="hover:text-earth-terracotta cursor-pointer">Agri-Scientist Directory</span>
          </div>
        </div>

      </div>
    </footer>
  );
};

export default Footer;
