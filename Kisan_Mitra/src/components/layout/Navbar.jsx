import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, Sprout, Leaf } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import LanguageToggle from './LanguageToggle';

const Navbar = ({ onMenuClick }) => {
  const { t } = useLanguage();
  const location = useLocation();

  const links = [
    { path: '/', label: t('home') },
    { path: '/crop', label: t('cropRecommendation') },
    { path: '/pest', label: t('pestDetection') },
    { path: '/price', label: t('mandiPrices') },
    { path: '/weather', label: t('weatherForecast') },
    { path: '/schemes', label: t('governmentSchemes') },
  ];

  return (
    <header className="sticky top-0 z-40 w-full glass-panel border-b border-earth-sand/30 shadow-soft">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Left Side: Menu Trigger & Logo */}
        <div className="flex items-center gap-3">
          <button
            onClick={onMenuClick}
            className="rounded-xl p-2 hover:bg-earth-sand/20 text-sky-deepGreen lg:hidden transition-colors"
            aria-label="Toggle Sidebar"
          >
            <Menu className="h-6 w-6" />
          </button>
          
          <Link to="/" className="flex items-center gap-2 text-earth-terracotta font-extrabold text-xl md:text-2xl tracking-tight">
            <Sprout className="h-6 w-6 md:h-7 w-7 text-sky-deepGreen animate-bounce" />
            <span className="bg-gradient-to-r from-earth-terracotta to-sky-deepGreen bg-clip-text text-transparent">
              {t('appName')}
            </span>
          </Link>
        </div>

        {/* Center: Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-1">
          {links.map((link) => {
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-300 ${
                  isActive
                    ? 'bg-sky-deepGreen text-earth-cream shadow-sm'
                    : 'text-sky-deepGreen/80 hover:text-earth-terracotta hover:bg-earth-sand/15'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Side: Language Toggle & User Indicator */}
        <div className="flex items-center gap-3">
          <LanguageToggle />
          
          <div className="hidden sm:flex h-9 w-9 items-center justify-center rounded-full bg-sky-deepGreen/10 border border-sky-deepGreen/20">
            <Leaf className="h-4.5 w-4.5 text-sky-deepGreen" />
          </div>
        </div>

      </div>
    </header>
  );
};

export default Navbar;
