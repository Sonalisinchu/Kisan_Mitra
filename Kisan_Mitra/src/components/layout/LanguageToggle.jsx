import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { Globe } from 'lucide-react';

const LanguageToggle = () => {
  const { language, setLanguage } = useLanguage();

  const langs = [
    { code: 'en', label: 'EN' },
    { code: 'hi', label: 'हिं' },
    { code: 'kn', label: 'ಕನ್ನಡ' }
  ];

  return (
    <div className="flex items-center bg-white border border-earth-sand/30 rounded-full p-1 shadow-soft">
      <div className="p-1 text-earth-terracotta">
        <Globe className="h-4.5 w-4.5" />
      </div>
      
      <div className="flex gap-0.5">
        {langs.map((l) => (
          <button
            key={l.code}
            onClick={() => setLanguage(l.code)}
            className={`px-3 py-1 rounded-full text-xs font-bold transition-all duration-300 ${
              language === l.code
                ? 'bg-earth-terracotta text-earth-cream shadow-sm'
                : 'text-sky-deepGreen hover:text-earth-terracotta hover:bg-earth-sand/10'
            }`}
          >
            {l.label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default LanguageToggle;
