import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Mic, Volume2, Sparkles, AlertCircle, ArrowRight } from 'lucide-react';
import { classifyIntent, extractEntities } from './intentClassifier';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';

const translateCrop = (crop, lang) => {
  if (!crop || lang === 'en') return crop;
  
  const cropLower = crop.toLowerCase();
  
  const hiCrops = {
    'wheat': 'गेहूं',
    'rice': 'चावल',
    'cotton': 'कपास',
    'tomato': 'टमाटर',
    'potato': 'आलू',
    'maize': 'मक्का',
    'onion': 'प्याज',
    'ragi': 'रागी',
    'sugarcane': 'गन्ना',
    'groundnut': 'मूंगफली',
    'banana': 'केला',
    'mango': 'आम',
    'chilli': 'मिर्च',
    'turmeric': 'हल्दी',
    'soybean': 'सोयाबीन'
  };
  
  const knCrops = {
    'wheat': 'ಗೋಧಿ',
    'rice': 'ಅಕ್ಕಿ',
    'cotton': 'ಹತ್ತಿ',
    'tomato': 'ಟೊಮೆಟೊ',
    'potato': 'ಆಲೂಗಡ್ಡೆ',
    'maize': 'ಮೆಕ್ಕೆಜೋಳ',
    'onion': 'ಈರುಳ್ಳಿ',
    'ragi': 'ರಾಗಿ',
    'sugarcane': 'ಕಬ್ಬು',
    'groundnut': 'ಕಡಲೆಕಾಯಿ',
    'banana': 'ಬಾಳೆಹಣ್ಣು',
    'mango': 'ಮಾವಿನಹಣ್ಣು',
    'chilli': 'ಮೆಣಸಿನಕಾಯಿ',
    'turmeric': 'ಅರಿಶಿನ',
    'soybean': 'ಸೋಯಾಬೀನ್'
  };
  
  const map = lang === 'hi' ? hiCrops : knCrops;
  return map[cropLower] || crop;
};

const translateWeather = (text, lang) => {
  if (!text || lang === 'en') return text;
  
  // If the text contains pipe-separated parts, translate each part separately.
  if (text.includes(' | ')) {
    return text.split(' | ').map(part => translateWeather(part.trim(), lang)).join(' | ');
  }
  
  const textLower = text.toLowerCase().trim();
  
  // 1. Dynamic Regex Replacements for complex patterns
  
  // Handle "Consider preventive fungicide application for [Crop]"
  const fungicideMatch = text.match(/consider preventive fungicide application for\s+([a-zA-Z\s]+)/i);
  if (fungicideMatch) {
    const rawCrop = fungicideMatch[1].trim();
    const translatedCrop = translateCrop(rawCrop, lang);
    if (lang === 'hi') {
      return `${translatedCrop} के लिए निवारक कवकनाशी के उपयोग पर विचार करें।`;
    } else if (lang === 'kn') {
      return `${translatedCrop} ರೋಗ ತಡೆಗಟ್ಟಲು ಶಿಲೀಂಧ್ರನಾಶಕ ಸಿಂಪಡಿಸುವುದನ್ನು ಪರಿಶೀಲಿಸಿ.`;
    }
  }

  // Handle "Monitor [Crop] closely during this period."
  const monitorMatch = text.match(/monitor\s+([a-zA-Z\s]+)\s+closely during this period/i);
  if (monitorMatch) {
    const rawCrop = monitorMatch[1].trim();
    const translatedCrop = translateCrop(rawCrop, lang);
    if (lang === 'hi') {
      return `इस अवधि के दौरान ${translatedCrop} की बारीकी से निगरानी करें।`;
    } else if (lang === 'kn') {
      return `ಈ ಅವಧಿಯಲ್ಲಿ ${translatedCrop} ಅನ್ನು ಹತ್ತಿರದಿಂದ ಗಮನಿಸಿ.`;
    }
  }

  // Handle "⚠️ [Crop] is sensitive to heat stress. Consider evening irrigation."
  const heatStressMatch = text.match(/is sensitive to heat stress\.\s*consider evening irrigation/i);
  if (heatStressMatch) {
    let cleanCrop = text.replace(/⚠️/g, '').replace(/is sensitive to heat stress\.\s*consider evening irrigation.*/i, '').trim();
    const translatedCrop = translateCrop(cleanCrop, lang);
    if (lang === 'hi') {
      return `⚠️ ${translatedCrop} गर्मी के तनाव के प्रति संवेदनशील है। शाम को सिंचाई करने पर विचार करें।`;
    } else if (lang === 'kn') {
      return `⚠️ ${translatedCrop} ಶಾಖದ ಒತ್ತಡಕ್ಕೆ ಒಳಗಾಗಬಹುದು. ಸಂಜೆ ನೀರುಣಿಸುವುದನ್ನು ಪರಿಶೀಲಿಸಿ.`;
    }
  }

  // Handle "High chance of rain (XX%). Delay pesticide/fertilizer application."
  if (/high chance of rain\s*\(\d+%\)\.\s*delay pesticide\/fertilizer application\./i.test(text)) {
    const pctMatch = text.match(/\(\d+%\)/);
    const pct = pctMatch ? pctMatch[0] : '';
    if (lang === 'hi') {
      return `बारिश की अधिक संभावना है ${pct}। कीटनाशक/उर्वरक का छिड़काव स्थगित करें।`;
    } else if (lang === 'kn') {
      return `ಮಳೆಯಾಗುವ ಸಾಧ್ಯತೆ ಹೆಚ್ಚಾಗಿದೆ ${pct}. ಕೀಟನಾಶಕ/ಗೊಬ್ಬರ ಹಾಕುವುದನ್ನು ಮುಂದೂಡಿ.`;
    }
  }

  // Handle "Moderate rain chance (XX%). Plan field activities accordingly."
  if (/moderate rain chance\s*\(\d+%\)\.\s*plan field activities accordingly\./i.test(text)) {
    const pctMatch = text.match(/\(\d+%\)/);
    const pct = pctMatch ? pctMatch[0] : '';
    if (lang === 'hi') {
      return `बारिश की मध्यम संभावना है ${pct}। तदनुसार खेत की गतिविधियों की योजना बनाएं।`;
    } else if (lang === 'kn') {
      return `ಮಧ್ಯಮ ಮಳೆಯಾಗುವ ಸಾಧ್ಯತೆಯಿದೆ ${pct}. ಅದರಂತೆ ನಿಮ್ಮ ಕೃಷಿ ಚಟುವಟಿಕೆಗಳನ್ನು ಯೋಜಿಸಿ.`;
    }
  }

  // 2. Exact static mapping dictionary
  const hiMap = {
    'clear sky': 'साफ आसमान',
    'sunny': 'धूप वाला मौसम',
    'cloudy': 'बादल छाए रहेंगे',
    'rainy': 'बारिश',
    'stormy': 'आंधी तूफान',
    'light rain': 'हल्की बारिश',
    'few clouds': 'हल्के बादल',
    'scattered clouds': 'छितराए हुए बादल',
    'broken clouds': 'टूटे हुए बादल',
    'overcast clouds': 'घने बादल',
    'moderate rain': 'मध्यम बारिश',
    'heavy intensity rain': 'भारी बारिश',
    'mist': 'धुंध',
    'high temperature expected. ensure adequate irrigation.': 'उच्च तापमान की संभावना है। पर्याप्त सिंचाई सुनिश्चित करें।',
    'low temperature expected. protect sensitive crops from frost.': 'कम तापमान की संभावना है। संवेदनशील फसलों को पाले से बचाएं।',
    'high chance of rain': 'बारिश की अधिक संभावना है',
    'delay pesticide/fertilizer application.': 'कीटनाशक/उर्वरक का छिड़काव स्थगित करें।',
    'ensure proper drainage to prevent waterlogging.': 'जलभराव को रोकने के लिए उचित जल निकासी सुनिश्चित करें।',
    'moderate rain chance': 'बारिश की मध्यम संभावना है',
    'plan field activities accordingly.': 'तदनुसार खेत की गतिविधियों की योजना बनाएं।',
    'low rainfall expected. schedule irrigation if needed.': 'कम वर्षा की संभावना है। आवश्यकतानुसार सिंचाई का कार्यक्रम बनाएं।',
    'high humidity - increased risk of fungal diseases. monitor crops closely.': 'उच्च आर्द्रता - कवक जनित रोगों का खतरा अधिक। फसलों की बारीकी से निगरानी करें।',
    'weather conditions are favorable for farming activities.': 'मौसम की स्थिति कृषि गतिविधियों के लिए अनुकूल है।',
    'good day for spraying crops.': 'फसलों पर छिड़काव के लिए अच्छा दिन है।',
    'weather data unavailable.': 'मौसम का डेटा अनुपलब्ध है।',
    'high rain probability. postpone pesticide spray. clear drainage channels.': 'बारिश की अधिक संभावना। कीटनाशक छिड़काव स्थगित करें। जल निकासी चैनलों को साफ करें।',
    'moderate humidity. good for applying organic fertilizers.': 'मध्यम आर्द्रता। जैविक उर्वरक डालने के लिए अच्छा समय है।',
    'dry clear weather. excellent time for harvesting.': 'शुष्क और साफ मौसम। कटाई के लिए उत्कृष्ट समय है।',
    'optimal conditions. pruning and fruit thinning can be carried out safely.': 'इष्टतम स्थिति। छंटाई और फलों की छंटाई सुरक्षित रूप से की जा सकती है।',
    'extreme heat. water crops early morning or late evening to prevent heat shock.': 'अत्यधिक गर्मी। हीट शॉक से बचाने के लिए फसलों को सुबह जल्दी या देर शाम पानी दें।',
    'heavy showers predicted. store harvested crops in covered spaces immediately.': 'भारी बारिश की भविष्यवाणी। कटी हुई फसलों को तुरंत ढके हुए स्थानों पर सुरक्षित रखें।',
    'normal dry conditions. keep soil moisture at regular levels.': 'सामान्य शुष्क स्थिति। मिट्टी की नमी को नियमित स्तर पर रखें।',
    'good day for general farm maintenance.': 'सामान्य कृषि रखरखाव के लिए अच्छा दिन है।',
    
    // Crop-specific static weather advices
    'rice: maintain water level in fields. high temperature may increase water requirements.': 'चावल: खेतों में पानी का स्तर बनाए रखें। उच्च तापमान से पानी की आवश्यकता बढ़ सकती है।',
    'rice: good conditions for paddy. ensure fields are ready for water retention.': 'चावल: धान के लिए अच्छी स्थिति। सुनिश्चित करें कि खेत पानी रोकने के लिए तैयार हैं।',
    'cotton: high temperature favorable for growth. monitor for pests.': 'कपास: उच्च तापमान विकास के लिए अनुकूल है। कीटों की निगरानी करें।',
    'cotton: excessive rain may affect flowering. ensure drainage.': 'कपास: अत्यधिक बारिश से फूल आने पर असर पड़ सकता है। जल निकासी सुनिश्चित करें।',
    'wheat: high temperature may reduce yield. consider light irrigation.': 'गेहूं: उच्च तापमान से उपज कम हो सकती है। हल्की सिंचाई पर विचार करें।',
    'wheat: rain during grain filling stage - monitor for diseases.': 'गेहूं: दाना भरने की अवस्था में बारिश - रोगों की निगरानी करें।',
    'sugarcane: low temperature may slow growth. growth optimal above 25°c.': 'गन्ना: कम तापमान से विकास धीमा हो सकता है। 25°C से ऊपर विकास इष्टतम होता है।'
  };
  
  const knMap = {
    'clear sky': 'ಸ್ವಚ್ಛ ಆಕಾಶ',
    'sunny': 'ಬಿಸಿಲಿನ ಹವಾಮಾನ',
    'cloudy': 'ಮೋಡ ಕವಿದ ಹವಾಮಾನ',
    'rainy': 'ಮಳೆಯ ಹವಾಮಾನ',
    'stormy': 'ಬಿರುಗಾಳಿ ಸಹಿತ ಮಳೆ',
    'light rain': 'ಹಗುರವಾದ ಮಳೆ',
    'few clouds': 'ಕೆಲವು ಮೋಡಗಳು',
    'scattered clouds': 'ಚದುರಿದ ಮೋಡಗಳು',
    'broken clouds': 'ಮುರಿದ ಮೋಡಗಳು',
    'overcast clouds': 'ಅತಿ ಮೋಡ ಕವಿದ ಹವಾಮಾನ',
    'moderate rain': 'ಮಧ್ಯಮ ಮಳೆ',
    'heavy intensity rain': 'ಭಾರೀ ಮಳೆ',
    'mist': 'ಮಂಜು',
    'high temperature expected. ensure adequate irrigation.': 'ಹೆಚ್ಚಿನ ತಾಪಮಾನ ನಿರೀಕ್ಷಿಸಲಾಗಿದೆ. ಸಾಕಷ್ಟು ನೀರಾವರಿಯನ್ನು ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.',
    'low temperature expected. protect sensitive crops from frost.': 'ಕಡಿಮೆ ತಾಪಮಾನ ನಿರೀಕ್ಷಿಸಲಾಗಿದೆ. ಸೂಕ್ಷ್ಮ ಬೆಳೆಗಳನ್ನು ಹಿಮದಿಂದ ರಕ್ಷಿಸಿ.',
    'high chance of rain': 'ಮಳೆಯಾಗುವ ಸಾಧ್ಯತೆ ಹೆಚ್ಚಾಗಿದೆ',
    'delay pesticide/fertilizer application.': 'ಕೀಟನಾಶಕ/ಗೊಬ್ಬರ ಹಾಕುವುದನ್ನು ಮುಂದೂಡಿ.',
    'ensure proper drainage to prevent waterlogging.': 'ನೀರು ನಿಲ್ಲದಂತೆ ತಡೆಯಲು ಯೋಗ್ಯ ಬಸನಾಲೆಯನ್ನು ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.',
    'moderate rain chance': 'ಮಧ್ಯಮ ಮಳೆಯಾಗುವ ಸಾಧ್ಯತೆಯಿದೆ',
    'plan field activities accordingly.': 'ಅದರಂತೆ ನಿಮ್ಮ ಕೃಷಿ ಚಟುವಟಿಕೆಗಳನ್ನು ಯೋಜಿಸಿ.',
    'low rainfall expected. schedule irrigation if needed.': 'ಕಡಿಮೆ ಮಳೆಯಾಗುವ ಸಾಧ್ಯತೆಯಿದೆ. ಅಗತ್ಯವಿದ್ದರೆ ನೀರುಣಿಸಲು ಯೋಜಿಸಿ.',
    'high humidity - increased risk of fungal diseases. monitor crops closely.': 'ಹೆಚ್ಚಿನ ಆರ್ದ್ರತೆ - ಶಿಲೀಂಧ್ರ ರೋಗಗಳ ಅಪಾಯ ಹೆಚ್ಚಾಗಿದೆ. ಬೆಳೆಗಳನ್ನು ಹತ್ತಿರದಿಂದ ಗಮನಿಸಿ.',
    'weather conditions are favorable for farming activities.': 'ಹವಾಮಾನ ಪರಿಸ್ಥಿತಿಗಳು ಕೃಷಿ ಚಟುವಟಿಕೆಗಳಿಗೆ ಪೂರಕವಾಗಿವೆ.',
    'good day for spraying crops.': 'ಬೆಳೆಗಳಿಗೆ ಔಷಧ ಸಿಂಪಡಿಸಲು ಸೂಕ್ತ ದಿನವಾಗಿದೆ.',
    'weather data unavailable.': 'ಹವಾಮಾನ ಮಾಹಿತಿ ಲಭ್ಯವಿಲ್ಲ.',
    'high rain probability. postpone pesticide spray. clear drainage channels.': 'ಹೆಚ್ಚಿನ ಮಳೆಯ ಸಾಧ್ಯತೆಯಿದೆ. ಕೀಟನಾಶಕ ಸಿಂಪಡಣೆ ಮುಂದೂಡಿ. ಬಸನಾಲೆಯನ್ನು ಸ್ವಚ್ಛಗೊಳಿಸಿ.',
    'moderate humidity. good for applying organic fertilizers.': 'ಮಧ್ಯಮ ಆರ್ದ್ರತೆ. ಸಾವಯವ ಗೊಬ್ಬರಗಳನ್ನು ಬಳಸಲು ಸೂಕ್ತ ಸಮಯ.',
    'dry clear weather. excellent time for harvesting.': 'ಒಣ ಹಾಗೂ ಸ್ವಚ್ಛ ಹವಾಮಾನ. ಕೊಯ್ಲು ಮಾಡಲು ಅತ್ಯುತ್ತಮ ಸಮಯ.',
    'optimal conditions. pruning and fruit thinning can be carried out safely.': 'ಉತ್ತಮ ಪರಿಸ್ಥಿತಿ. ಕತ್ತರಿಸುವಿಕೆ ಮತ್ತು ಹಣ್ಣು ಕೀಳುವ ಕೆಲಸಗಳನ್ನು ಸುರಕ್ಷಿತವಾಗಿ ಕೈಗೊಳ್ಳಬಹುದು.',
    'extreme heat. water crops early morning or late evening to prevent heat shock.': 'ಅತಿಯಾದ ಬಿಸಿಲು. ಬೆಳೆ ಬಾಡುವುದನ್ನು ತಡೆಯಲು ಬೆಳಿಗ್ಗೆ ಬೇಗ ಅಥವಾ ಸಂಜೆ ತಡವಾಗಿ ನೀರುಣಿಸಿ.',
    'heavy showers predicted. store harvested crops in covered spaces immediately.': 'ಭಾರೀ ಮಳೆಯ ಮುನ್ಸೂಚನೆ. ಕೊಯ್ಲು ಮಾಡಿದ ಬೆಳೆಗಳನ್ನು ತಕ್ಷಣ ಮುಚ್ಚಿದ ಜಾಗದಲ್ಲಿ ಸಂಗ್ರಹಿಸಿ.',
    'normal dry conditions. keep soil moisture at regular levels.': 'ಸಾಮಾನ್ಯ ಒಣ ಪರಿಸ್ಥಿತಿ. ಮಣ್ಣಿನ ತೇವಾಂಶವನ್ನು ಸಾಮಾನ್ಯ ಮಟ್ಟದಲ್ಲಿ ಕಾಯ್ದುಕೊಳ್ಳಿ.',
    'good day for general farm maintenance.': 'ಸಾಮಾನ್ಯ ಕೃಷಿ ನಿರ್ವಹಣೆಗೆ ಸೂಕ್ತ ದಿನವಾಗಿದೆ.',
    
    // Crop-specific static weather advices
    'rice: maintain water level in fields. high temperature may increase water requirements.': 'ಅಕ್ಕಿ: ಗದ್ದೆಗಳಲ್ಲಿ ನೀರಿನ ಮಟ್ಟವನ್ನು ಕಾಯ್ದುಕೊಳ್ಳಿ. ಹೆಚ್ಚಿನ ತಾಪಮಾನವು ನೀರಿನ ಅಗತ್ಯವನ್ನು ಹೆಚ್ಚಿಸಬಹುದು.',
    'rice: good conditions for paddy. ensure fields are ready for water retention.': 'ಅಕ್ಕಿ: ಭತ್ತಕ್ಕೆ ಉತ್ತಮ ಪರಿಸ್ಥಿತಿ. ಗದ್ದೆಗಳು ನೀರನ್ನು ಹಿಡಿದಿಟ್ಟುಕೊಳ್ಳಲು ಸಿದ್ಧವಾಗಿವೆ ಎಂಬುದನ್ನು ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.',
    'cotton: high temperature favorable for growth. monitor for pests.': 'ಹತ್ತಿ: ಹೆಚ್ಚಿನ ತಾಪಮಾನವು ಬೆಳವಣಿಗೆಗೆ ಪೂರಕವಾಗಿದೆ. ಕೀಟಗಳಿಗಾಗಿ ಗಮನಿಸಿ.',
    'cotton: excessive rain may affect flowering. ensure drainage.': 'ಹತ್ತಿ: ಅತಿಯಾದ ಮಳೆಯು ಹೂಬಿಡುವಿಕೆಗೆ ಧಕ್ಕೆ ತರಬಹುದು. ಬಸನಾಲೆಯನ್ನು ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.',
    'wheat: high temperature may reduce yield. consider light irrigation.': 'ಗೋಧಿ: ಹೆಚ್ಚಿನ ತಾಪಮಾನವು ಇಳುವರಿಯನ್ನು ಕಡಿಮೆ ಮಾಡಬಹುದು. ಹಗುರವಾದ ನೀರಾವರಿಯನ್ನು ಪರಿಶೀಲಿಸಿ.',
    'wheat: rain during grain filling stage - monitor for diseases.': 'ಗೋಧಿ: ಧಾನ್ಯ ತುಂಬುವ ಹಂತದಲ್ಲಿ ಮಳೆ - ರೋಗಗಳಿಗಾಗಿ ಗಮನಿಸಿ.',
    'sugarcane: low temperature may slow growth. growth optimal above 25°c.': 'ಕಬ್ಬು: ಕಡಿಮೆ ತಾಪಮಾನವು ಬೆಳವಣಿಗೆಯನ್ನು ನಿಧಾನಗೊಳಿಸಬಹುದು. 25°C ಗಿಂತ ಹೆಚ್ಚಿನ ತಾಪಮಾನವು ಬೆಳವಣಿಗೆಗೆ ಸೂಕ್ತವಾಗಿದೆ.'
  };

  const map = lang === 'hi' ? hiMap : knMap;
  if (map[textLower]) return map[textLower];
  
  let translated = text;
  for (const [key, value] of Object.entries(map)) {
    const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escapedKey, 'gi');
    translated = translated.replace(regex, value);
  }
  
  return translated;
};

const cleanErrorMessage = (message, lang) => {
  if (!message) return '';
  
  const msgLower = message.toLowerCase();
  
  // Check if it's a Government API/network/timeout failure
  if (msgLower.includes('government api unavailable') || msgLower.includes('connection failed') || msgLower.includes('timed out') || msgLower.includes('api key not configured')) {
    if (lang === 'hi') {
      return 'सरकारी मंडी सर्वर से कनेक्शन नहीं हो सका और कोई पुराना डेटा सुरक्षित नहीं है। कृपया बाद में प्रयास करें।';
    } else if (lang === 'kn') {
      return 'ಸರ್ಕಾರಿ ಮಾರುಕಟ್ಟೆ ಸರ್ವರ್ ಸಂಪರ್ಕಿಸಲು ಸಾಧ್ಯವಾಗಿಲ್ಲ ಮತ್ತು ಯಾವುದೇ ಹಳೆಯ ಮಾಹಿತಿ ಸಂಗ್ರಹವಾಗಿಲ್ಲ. ದಯವಿಟ್ಟು ನಂತರ ಪ್ರಯತ್ನಿಸಿ.';
    } else {
      return 'Could not connect to the government mandi API and no cached data was found. Please try again later.';
    }
  }
  
  // If it's a general crop/district search with no data
  if (msgLower.includes('no data available') || msgLower.includes('no cached data')) {
    if (lang === 'hi') {
      return 'इस फसल या जिले के लिए मंडी भाव उपलब्ध नहीं है।';
    } else if (lang === 'kn') {
      return 'ಈ ಬೆಳೆ ಅಥವಾ ಜಿಲ್ಲೆಗೆ ಮಾರುಕಟ್ಟೆ ದರಗಳು ಲಭ್ಯವಿಲ್ಲ.';
    } else {
      return 'No mandi price data is available for this crop or location.';
    }
  }

  // Fallback translation if it contains standard English words
  if (lang === 'hi') {
    return 'मंडी भाव की जानकारी अभी उपलब्ध नहीं है। कृपया बाद में प्रयास करें।';
  } else if (lang === 'kn') {
    return 'ಮಾರುಕಟ್ಟೆ ದರ ಮಾಹಿತಿ ಸದ್ಯಕ್ಕೆ ಲಭ್ಯವಿಲ್ಲ. ದಯವಿಟ್ಟು ನಂತರ ಪ್ರಯತ್ನಿಸಿ.';
  }
  
  return message;
};


const VoicePanel = ({ 
  isOpen, 
  onClose, 
  isListening, 
  startListening, 
  stopListening, 
  transcript, 
  error, 
  isModelLoaded,
  speak,
  stopSpeaking,
  isSpeaking 
}) => {
  const navigate = useNavigate();
  const { language, setLanguage, t } = useLanguage();
  const [status, setStatus] = useState('idle'); // idle | listening | processing | result
  const [query, setQuery] = useState('');
  const [detectedIntent, setDetectedIntent] = useState('UNKNOWN');
  const [result, setResult] = useState(null);
  const [errorState, setErrorState] = useState(null);

  // Sync listening state from hook
  useEffect(() => {
    if (isListening) {
      setStatus('listening');
      setErrorState(null);
    }
  }, [isListening]);

  // Monitor transcript completion
  useEffect(() => {
    if (!isListening && transcript && status === 'listening') {
      handleProcessQuery(transcript);
    }
  }, [isListening, transcript]);

  const handleProcessQuery = async (queryText) => {
    if (!queryText.trim()) return;
    setStatus('processing');
    setQuery(queryText);
    setErrorState(null);
    stopSpeaking();

    const intent = classifyIntent(queryText);
    const entities = extractEntities(queryText);
    setDetectedIntent(intent);

    try {
      let resultData = null;
      let spokenText = '';
      let englishFallback = ''; // Spoken when Hindi/Kannada voice not installed

      switch (intent) {
        case 'PRICE': {
          // Build query params including state for region-specific results
          const priceParams = new URLSearchParams({
            crop: entities.crop,
            district: entities.district,
          });
          if (entities.state) {
            priceParams.set('state', entities.state);
          }

          // Fetch current price
          const currentRes = await fetch(`http://localhost:5000/api/price/current?${priceParams.toString()}`);
          
          if (!currentRes.ok) {
            try {
              const errData = await currentRes.json();
              const rawErr = errData.message || errData.error || '';
              const cleanMsg = cleanErrorMessage(rawErr, language);
              let failSpoken = '';
              if (language === 'hi') {
                failSpoken = `मंडी भाव जानकारी उपलब्ध नहीं है। ${cleanMsg}`;
              } else if (language === 'kn') {
                failSpoken = `ಮಾರುಕಟ್ಟೆ ದರ ಮಾಹಿತಿ ಲಭ್ಯವಿಲ್ಲ. ${cleanMsg}`;
              } else {
                failSpoken = `Mandi price data is currently unavailable. ${cleanMsg}`;
              }
              
              setResult({ data: null, spokenText: failSpoken });
              setStatus('result');
              speak(`Mandi price data is currently unavailable. ${cleanErrorMessage(rawErr, 'en')}`, 'en');
              return;
            } catch (e) {
              throw new Error("Backend offline");
            }
          }
          const currentPriceData = await currentRes.json();
          
          // Handle 'unavailable' status from backend error handling
          if (currentPriceData.status === 'unavailable') {
            const cleanMsg = cleanErrorMessage(currentPriceData.message || 'Price data temporarily unavailable.', language);
            let failSpoken = '';
            if (language === 'hi') {
              failSpoken = `मंडी भाव जानकारी उपलब्ध नहीं है। ${cleanMsg}`;
            } else if (language === 'kn') {
              failSpoken = `ಮಾರುಕಟ್ಟೆ ದರ ಮಾಹಿತಿ ಲಭ್ಯವಿಲ್ಲ. ${cleanMsg}`;
            } else {
              failSpoken = `Mandi price data is currently unavailable. ${cleanMsg}`;
            }
            
            setResult({ data: null, spokenText: failSpoken });
            setStatus('result');
            speak('Mandi price data is temporarily unavailable. Please try again later.', 'en');
            return;
          }
          
          // Extract price fields — handle both raw backend & adapter formats
          let priceRecord = currentPriceData;
          // If backend returned success+data array (raw format, bypassing adapter)
          if (currentPriceData.success && Array.isArray(currentPriceData.data) && currentPriceData.data.length > 0) {
            priceRecord = currentPriceData.data[0];
          }

          const modalPrice = priceRecord.modal_price || priceRecord.currentPrice || priceRecord.price || "2500";
          const minPrice = priceRecord.min_price || priceRecord.minPrice || priceRecord.prevPrice || "2200";
          const maxPrice = priceRecord.max_price || priceRecord.maxPrice || "2800";
          const marketName = priceRecord.market || '';
          const responseDistrict = priceRecord.district || entities.district;
          const responseState = priceRecord.state || entities.state || '';
          
          // Fetch forecast trend (fail gracefully if backend forecast endpoint fails)
          let trend = 'stable';
          let recommendation = '';
          try {
            const forecastParams = new URLSearchParams({
              crop: entities.crop,
              district: entities.district,
              days: '7',
            });
            if (entities.state) forecastParams.set('state', entities.state);

            const forecastRes = await fetch(`http://localhost:5000/api/price/forecast?${forecastParams.toString()}`);
            if (forecastRes.ok) {
              const forecastData = await forecastRes.json();
              if (forecastData.success) {
                trend = forecastData.trend || 'stable';
              }
            }
          } catch (e) {
            console.warn("Forecast fetch failed, using fallback:", e);
          }

          // Build location string with market name
          const locationEn = marketName
            ? `${marketName}, ${responseDistrict}`
            : (responseState ? `${responseDistrict}, ${responseState}` : responseDistrict);

          // Translate trend labels and recommendations based on language selection
          let trendLabel = '';
          let recText = '';
          if (language === 'hi') {
            const locationHi = marketName
              ? `${marketName}, ${responseDistrict}`
              : (responseState ? `${responseDistrict}, ${responseState}` : responseDistrict);

            if (trend === 'rising') {
              trendLabel = 'बढ़ने की उम्मीद (तेजी) 📈';
              recText = 'कीमतें बढ़ने की संभावना है। यदि भंडारण की सुविधा हो तो स्टॉक रोकने पर विचार करें।';
            } else if (trend === 'falling') {
              trendLabel = 'गिरने की उम्मीद (मंदी) 📉';
              recText = 'कीमतें गिरने की संभावना है। नुकसान से बचने के लिए जल्द बेचने पर विचार करें।';
            } else {
              trendLabel = 'स्थिर रहने की उम्मीद ➡️';
              recText = 'कीमतें स्थिर रहने की संभावना है। अपनी भंडारण क्षमता के अनुसार बेचें।';
            }
            
            spokenText = `आपके निकटतम मंडी ${locationHi} में ${entities.crop} का वर्तमान भाव ${modalPrice} रुपये प्रति क्विंटल है। न्यूनतम भाव ${minPrice} और अधिकतम ${maxPrice} रुपये है। भविष्य का रुख ${trendLabel} है। सलाह: ${recText}`;
          } else if (language === 'kn') {
            const locationKn = marketName
              ? `${marketName}, ${responseDistrict}`
              : (responseState ? `${responseDistrict}, ${responseState}` : responseDistrict);

            if (trend === 'rising') {
              trendLabel = 'ಹೆಚ್ಚಾಗುವ ಸಾಧ್ಯತೆ 📈';
              recText = 'ಬೆಲೆಗಳು ಹೆಚ್ಚಾಗುವ ನಿರೀಕ್ಷೆಯಿದೆ. ದಾಸ್ತಾನು ಇಟ್ಟುಕೊಳ್ಳಲು ಅವಕಾಶವಿದ್ದರೆ ಮಾರಾಟ ತಡೆಯಿರಿ.';
            } else if (trend === 'falling') {
              trendLabel = 'ಕಡಿಮೆಯಾಗುವ ಸಾಧ್ಯತೆ 📉';
              recText = 'ಬೆಲೆಗಳು ಕುಸಿಯುವ ಸಾಧ್ಯತೆಯಿದೆ. ನಷ್ಟವನ್ನು ತಪ್ಪಿಸಲು ಶೀಘ್ರದಲ್ಲೇ ಮಾರಾಟ ಮಾಡಲು ಪರಿಶೀಲಿಸಿ.';
            } else {
              trendLabel = 'ಸ್ಥಿರವಾಗಿರುವ ಸಾಧ್ಯತೆ ➡️';
              recText = 'ಬೆಲೆಗಳು ಸ್ಥಿರವಾಗಿರುವ ಸಾಧ್ಯತೆಯಿದೆ. ನಿಮ್ಮ ಶೇಖರಣಾ ಸಾಮರ್ಥ್ಯಕ್ಕೆ ತಕ್ಕಂತೆ ಮಾರಾಟ ಮಾಡಿ.';
            }
            
            spokenText = `ನಿಮ್ಮ ಹತ್ತಿರದ ಮಂಡಿ ${locationKn} ನಲ್ಲಿ ${entities.crop} ಪ್ರಸ್ತುತ ಬೆಲೆ ಕ್ವಿಂಟಾಲ್‌ಗೆ ${modalPrice} ರೂಪಾಯಿಗಳು. ಕನಿಷ್ಠ ಬೆಲೆ ${minPrice} ಮತ್ತು ಗರಿಷ್ಠ ${maxPrice} ರೂಪಾಯಿ. ಮುಂದಿನ ಪ್ರವೃತ್ತಿ ${trendLabel}. ಸಲಹೆ: ${recText}`;
          } else {
            if (trend === 'rising') {
              trendLabel = 'Rising Trend 📈';
              recText = 'Prices are expected to rise. Consider holding stock if storage is available.';
            } else if (trend === 'falling') {
              trendLabel = 'Falling Trend 📉';
              recText = 'Prices are expected to fall. Consider selling soon to avoid losses.';
            } else {
              trendLabel = 'Stable ➡️';
              recText = 'Prices are expected to remain stable. Sell based on your storage capacity.';
            }
            
            spokenText = `At your nearest mandi ${locationEn}, the current price of ${entities.crop} is ${modalPrice} rupees per quintal. Minimum price is ${minPrice} and maximum is ${maxPrice} rupees. The future trend is expected to be ${trendLabel}. Advice: ${recText}`;
          }
          
          englishFallback = `At your nearest mandi ${locationEn}, the current price of ${entities.crop} is ${modalPrice} rupees per quintal. Minimum price is ${minPrice} and maximum is ${maxPrice} rupees. The future trend is ${trendLabel}. Advice: ${recText}`;

          resultData = {
            crop: priceRecord.commodity || entities.crop,
            district: responseDistrict,
            state: responseState,
            market: marketName,
            modal_price: modalPrice,
            min_price: minPrice,
            max_price: maxPrice,
            date: priceRecord.arrival_date || priceRecord.date || new Date().toLocaleDateString(),
            trend: trend,
            trend_label: trendLabel,
            recommendation: recText
          };
          break;
        }

        case 'CROP': {
          // Fetch defaults for soil
          const soilRes = await fetch(`http://localhost:5000/api/soil/defaults?district=${entities.district}`);
          let soilData = { N: 50, P: 50, K: 50, pH: 6.5, temperature: 25, humidity: 60, rainfall: 100 };
          if (soilRes.ok) {
            const rawSoil = await soilRes.json();
            // Unwrap data envelope if returned from backend /api/soil/defaults
            const tempSoil = rawSoil.success && rawSoil.data ? rawSoil.data : rawSoil;
            soilData = {
              N: tempSoil.nitrogen !== undefined ? tempSoil.nitrogen : 75,
              P: tempSoil.phosphorus !== undefined ? tempSoil.phosphorus : 35,
              K: tempSoil.potassium !== undefined ? tempSoil.potassium : 170,
              pH: tempSoil.ph !== undefined ? tempSoil.ph : 6.7,
              temperature: tempSoil.temp !== undefined ? tempSoil.temp : 28,
              humidity: tempSoil.humidity !== undefined ? tempSoil.humidity : 65,
              rainfall: tempSoil.rainfall !== undefined ? tempSoil.rainfall : 900
            };
          }

          // Fetch crop recommendation
          const recRes = await fetch(`http://localhost:5000/api/crop/recommend`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(soilData)
          });
          if (!recRes.ok) throw new Error("Backend offline");
          const rawRec = await recRes.json();
          
          // Map raw recommendation properties
          const predicted = rawRec.predicted_crop || "Rice";
          const confidence = rawRec.confidence || 0.92;
          const alternatives = rawRec.alternatives || [];
          const allCrops = [predicted, ...alternatives];
          
          const cropMeta = {
            Rice: { temp: '22°C - 32°C', harvestTime: '120–150 Days', soilReq: 'Clayey Loam / Clay' },
            Wheat: { temp: '15°C - 25°C', harvestTime: '110–130 Days', soilReq: 'Silty Loam / Clayey Loam' },
            Maize: { temp: '21°C - 27°C', harvestTime: '90–110 Days', soilReq: 'Sandy Loam / Alluvial' },
            Cotton: { temp: '21°C - 30°C', harvestTime: '150–180 Days', soilReq: 'Deep Black Soil (Regur)' },
            Sugarcane: { temp: '25°C - 35°C', harvestTime: '300–365 Days', soilReq: 'Deep Loamy / Alluvial' },
            Coffee: { temp: '15°C - 25°C', harvestTime: '180–210 Days', soilReq: 'Laterite / Red Loamy' }
          };

          resultData = allCrops.map((name, idx) => ({
            crop: translateCrop(name, language),
            confidence: Math.round(idx === 0 ? confidence * 100 : (confidence * 100) - (idx * 8)),
            ...(cropMeta[name] || { temp: '20°C - 32°C', harvestTime: '90–180 Days', soilReq: 'Well-drained Loamy' })
          }));

          const topCrop = resultData[0]?.crop || "Rice";
          const topConfidence = resultData[0]?.confidence || 92;

          if (language === 'hi') {
            spokenText = `आपकी मिट्टी के आधार पर, मैं ${topCrop} उगाने की सलाह देता हूँ, ${topConfidence} प्रतिशत सटीकता के साथ।`;
          } else if (language === 'kn') {
            spokenText = `ನಿಮ್ಮ ಮಣ್ಣಿನ ಪ್ರಕಾರ, ನಾನು ${topCrop} ಬೆಳೆಯಲು ಶಿಫಾರಸು ಮಾಡುತ್ತೇನೆ, ${topConfidence} ಪ್ರತಿಶತ ನಿಖರತೆಯೊಂದಿಗೆ.`;
          } else {
            spokenText = `Based on your soil, I recommend growing ${topCrop} with ${topConfidence} percent confidence.`;
          }
          englishFallback = `Based on your soil, I recommend growing ${topCrop} with ${topConfidence} percent confidence.`;
          break;
        }

        case 'WEATHER': {
          const weatherDistrict = entities.district || 'Mandya';
          const response = await fetch(`http://localhost:5000/api/weather/forecast?district=${encodeURIComponent(weatherDistrict.toLowerCase())}&crop=${encodeURIComponent(entities.crop || '')}`);
          if (!response.ok) throw new Error("Backend offline");
          const weatherRaw = await response.json();
          
          // Backend returns { success, forecast: [...], advisory, source }
          // Extract current conditions from the first forecast entry
          const currentForecast = weatherRaw.forecast?.[0] || {};
          const temp = currentForecast.temperature || weatherRaw.temp || "28";
          const humidity = currentForecast.humidity || weatherRaw.humidity || "70";
          const rawDesc = currentForecast.weather || weatherRaw.description || weatherRaw.desc || "clear sky";
          const rawAdvice = weatherRaw.advisory || weatherRaw.advice || "Good day for spraying crops.";
          
          const desc = translateWeather(rawDesc, language);
          const advice = translateWeather(rawAdvice, language);
          
          if (language === 'hi') {
            spokenText = `${weatherDistrict} में आज का मौसम ${desc} है, तापमान ${temp} डिग्री सेल्सियस। सलाह: ${advice}`;
          } else if (language === 'kn') {
            spokenText = `${weatherDistrict} ನಲ್ಲಿ ಇಂದಿನ ಹವಾಮಾನವು ${desc} ಆಗಿದೆ, ತಾಪಮಾನ ${temp} ಡಿಗ್ರಿ ಸೆಲ್ಸಿಯಸ್. ಸಲಹೆ: ${advice}`;
          } else {
            spokenText = `Today's weather in ${weatherDistrict} is ${desc}, ${temp} degrees. Advice: ${advice}`;
          }
          
          englishFallback = `Today's weather in ${weatherDistrict} is ${rawDesc}, temperature ${temp} degrees Celsius. Advisory: ${rawAdvice}`;

          resultData = {
            temp,
            humidity,
            description: desc,
            advice: advice,
            district: weatherDistrict
          };
          break;
        }

        case 'SCHEME': {
          const response = await fetch(`http://localhost:5000/api/scheme/check?land_acres=2`);
          if (!response.ok) throw new Error("Backend offline");
          resultData = await response.json();
          
          const schemesList = Array.isArray(resultData) ? resultData : (resultData.schemes || []);
          if (schemesList.length > 0) {
            const schemeName = schemesList[0].name || "PM-KISAN";
            const benefit = schemesList[0].benefit || "₹6,000 / year";
            if (language === 'hi') {
              spokenText = `आप ${schemeName} योजना के लिए पात्र हो सकते हैं। लाभ विवरण: ${benefit}`;
            } else if (language === 'kn') {
              spokenText = `ನೀವು ${schemeName} ಯೋಜನೆಗೆ ಅರ್ಹರಾಗಬಹುದು. ಪ್ರಯೋಜನಗಳ ವಿವರ: ${benefit}`;
            } else {
              spokenText = `You may be eligible for ${schemeName}. Benefit details: ${benefit}.`;
            }
          } else {
            spokenText = language === 'hi' 
              ? "मुझे आपके भूमि आकार के लिए कोई प्रत्यक्ष योजना अनुशंसा नहीं मिली।" 
              : language === 'kn'
              ? "ನಿಮ್ಮ ಭೂಮಿಯ ಗಾತ್ರಕ್ಕೆ ಯಾವುದೇ ನೇರ ಯೋಜನೆ ಶಿಫಾರಸುಗಳು ಕಂಡುಬಂದಿಲ್ಲ."
              : "I found no direct scheme recommendations for your land size.";
          }
          englishFallback = schemesList.length > 0
            ? `You may be eligible for ${schemesList[0].name || 'PM-KISAN'}. Benefit: ${schemesList[0].benefit || '6000 rupees per year'}.`
            : 'No direct scheme recommendations found for your land size.';
          break;
        }

        case 'PEST': {
          if (language === 'hi') {
            spokenText = "कृपया कीट पहचान पृष्ठ पर जाएं और प्रभावित पत्ते का फोटो अपलोड करें।";
          } else if (language === 'kn') {
            spokenText = "ದಯವಿಟ್ಟು ಕೀಟ ಪತ್ತೆ ಪುಟಕ್ಕೆ ಹೋಗಿ ಮತ್ತು ಬಾಧಿತ ಎಲೆಯ ಫೋಟೋವನ್ನು ಅಪ್ಲೋಡ್ ಮಾಡಿ.";
          } else {
            spokenText = "Please go to the Pest Detection page and upload a photo of the affected leaf.";
          }
          englishFallback = "Please go to the Pest Detection page and upload a photo of the affected leaf.";
          break;
        }

        case 'LANG_KN': {
          setLanguage('kn');
          spokenText = "ಭಾಷೆಯನ್ನು ಕನ್ನಡಕ್ಕೆ ಬದಲಾಯಿಸಲಾಗಿದೆ.";
          englishFallback = "Language has been changed to Kannada.";
          break;
        }
        case 'LANG_HI': {
          setLanguage('hi');
          spokenText = "भाषा को हिंदी में बदल दिया गया है।";
          englishFallback = "Language has been changed to Hindi.";
          break;
        }
        case 'LANG_EN': {
          setLanguage('en');
          spokenText = "Language changed to English.";
          englishFallback = "Language changed to English.";
          break;
        }

        case 'UNKNOWN':
        default: {
          if (language === 'hi') {
            spokenText = "मुझे समझ में नहीं आया। आप मुझसे फसल के भाव, मौसम, योजनाओं या फसल की सिफारिश के बारे में पूछ सकते हैं।";
          } else if (language === 'kn') {
            spokenText = "ನಮಗೆ ಅರ್ಥವಾಗಲಿಲ್ಲ. ನೀವು ಮಾರುಕಟ್ಟೆ ಬೆಲೆ, ಹವಾಮಾನ, ಯೋಜನೆಗಳು ಅಥವಾ ಬೆಳೆ ಶಿಫಾರಸುಗಳ ಬಗ್ಗೆ ನನ್ನನ್ನು ಕೇಳಬಹುದು.";
          } else {
            spokenText = "Sorry, I didn't understand. You can ask me about crop prices, weather, schemes, or which crop to grow.";
          }
          englishFallback = "Sorry, I didn't understand. You can ask me about crop prices, weather, government schemes, or which crop to grow.";
          break;
        }
      }

      setResult({ data: resultData, spokenText });
      setStatus('result');
      // ResponsiveVoice handles Hindi/Kannada natively; englishFallback used only if offline
      speak(spokenText, language, englishFallback);
    } catch (err) {
      console.error("VoicePanel query error:", err);
      const friendlyError = language === 'hi'
        ? "किसानमित्र बैकएंड से कनेक्ट नहीं हो सका। कृपया सुनिश्चित करें कि स्थानीय सर्वर http://localhost:5000 पर चल रहा है।"
        : language === 'kn'
        ? "ಕಿಸಾನ್ ಮಿತ್ರ ಬ್ಯಾಕೆಂಡ್ ಸರ್ವರ್ ಸಂಪರ್ಕಿಸಲು ಸಾಧ್ಯವಾಗುತ್ತಿಲ್ಲ. ಸ್ಥಳೀಯ ಸರ್ವರ್ http://localhost:5000 ನಲ್ಲಿ ಚಾಲನೆಯಲ್ಲಿದೆಯೇ ಪರಿಶೀಲಿಸಿ."
        : "Could not connect to the KisanMitra backend. Please ensure the local server is running at http://localhost:5000.";
      
      setErrorState(friendlyError);
      
      let failSpoken = language === 'hi'
        ? "मैं बैकएंड सर्वर तक नहीं पहुंच पाया, लेकिन मैंने आपका प्रश्न सुना: " + queryText
        : language === 'kn'
        ? "ನನಗೆ ಸರ್ವರ್ ಸಂಪರ್ಕಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ, ಆದರೆ ನಿಮ್ಮ ಪ್ರಶ್ನೆಯನ್ನು ಕೇಳಿದೆ: " + queryText
        : "I couldn't reach the backend server, but I heard your query: " + queryText;
        
      setResult({ data: null, spokenText: failSpoken });
      setStatus('result');
      speak('I could not connect to the KisanMitra backend. Please ensure the server is running.', 'en');
    }
  };

  const handleChipClick = (queryText) => {
    handleProcessQuery(queryText);
  };

  const handleReset = () => {
    setQuery('');
    setResult(null);
    setErrorState(null);
    setStatus('idle');
    stopSpeaking();
  };

  const exampleChips = language === 'hi' ? [
    { text: "🌾 मुझे कौन सी फसल उगानी चाहिए?", query: "recommend a crop to grow in Mandya" },
    { text: "💰 मांड्या में टमाटर का भाव", query: "what is the price of tomato in Mandya" },
    { text: "☁️ क्या आज बारिश होगी?", query: "will it rain today weather forecast" },
    { text: "📋 क्या मैं पीएम-किसान के लिए पात्र हूँ?", query: "check pm kisan scheme eligibility" }
  ] : language === 'kn' ? [
    { text: "🌾 ನಾನು ಯಾವ ಬೆಳೆ ಬೆಳೆಯಬೇಕು?", query: "recommend a crop to grow in Mandya" },
    { text: "💰 ಮಂಡ್ಯದಲ್ಲಿ ಟೊಮೆಟೊ ಬೆಲೆ", query: "what is the price of tomato in Mandya" },
    { text: "☁️ ಇಂದು ಮಳೆ ಬರುತ್ತದೆಯೇ?", query: "will it rain today weather forecast" },
    { text: "📋 ನಾನು ಪಿಎಂ-ಕಿಸಾನ್‌ಗೆ ಅರ್ಹನೇ?", query: "check pm kisan scheme eligibility" }
  ] : [
    { text: "🌾 Which crop should I grow?", query: "recommend a crop to grow in Mandya" },
    { text: "💰 Tomato price in Mandya", query: "what is the price of tomato in Mandya" },
    { text: "☁️ Will it rain today?", query: "will it rain today weather forecast" },
    { text: "📋 Am I eligible for PM-KISAN?", query: "check pm kisan scheme eligibility" }
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ y: "100%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: "100%", opacity: 0 }}
          transition={{ type: "spring", damping: 22, stiffness: 150 }}
          className="fixed bottom-[100px] right-6 z-[9999] w-[92vw] max-w-[380px] overflow-hidden rounded-2xl bg-[#F5F1E8] shadow-2xl border border-[#D9D2C5]"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[#D9D2C5] bg-[#2D5A27] px-4 py-3 text-white">
            <div>
              <h3 className="font-bold text-sm tracking-wide flex items-center gap-1">
                {t('appName')} Voice Assistant 🌾
              </h3>
              <p className="text-[10px] text-white/80 font-medium">
                🎙️ {t('voiceTitle')}
              </p>
            </div>
            <button 
              onClick={() => {
                stopSpeaking();
                if (isListening) stopListening();
                onClose();
              }}
              className="rounded-full p-1 hover:bg-white/10 transition-colors"
            >
              <X className="h-4.5 w-4.5 text-white" />
            </button>
          </div>

          {/* Panel Content Body */}
          <div className="flex flex-col p-4 max-h-[380px] min-h-[260px] overflow-y-auto space-y-4 no-scrollbar">
            
            {/* Error Banner if any hook error */}
            {(error || errorState) && (
              <div className="bg-red-50 text-red-800 text-xs rounded-xl p-3 border border-red-200 flex items-start gap-2 font-medium">
                <AlertCircle className="h-4.5 w-4.5 text-red-600 shrink-0 mt-0.5" />
                <span className="leading-snug">{error || errorState}</span>
              </div>
            )}

            {/* SECTION 1 - IDLE STATE */}
            {status === 'idle' && (
              <div className="flex flex-col space-y-4">
                <div className="flex flex-col items-center justify-center py-6 text-center">
                  <button
                    onClick={startListening}
                    disabled={!isModelLoaded}
                    className={`flex h-16 w-16 items-center justify-center rounded-full bg-[#2D5A27] text-white hover:bg-[#20421C] transition-transform duration-300 shadow-md ${!isModelLoaded ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105'}`}
                  >
                    <Mic className="h-7 w-7" />
                  </button>
                  <span className="text-xs font-semibold text-[#2D5A27] mt-3">
                    {isModelLoaded 
                      ? (language === 'hi' ? 'बोलने के लिए माइक पर टैप करें' : language === 'kn' ? 'ಮಾತನಾಡಲು ಮೈಕ್ರೊಫೋನ್ ಕ್ಲಿಕ್ ಮಾಡಿ' : 'Tap mic and speak your question') 
                      : (language === 'hi' ? 'वॉयस मॉडल लोड हो रहा है...' : language === 'kn' ? 'ಧ್ವನಿ ಮಾದರಿಯನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ...' : 'Loading voice model...')}
                  </span>
                </div>

                {/* Mini Preview Demo Card — shows what the assistant can do */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                  className="w-full rounded-xl bg-[#1a2e1a] border border-white/10 shadow-lg overflow-hidden"
                >
                  {/* Mini header */}
                  <div className="bg-[#2D5A27] px-3 py-1.5 flex items-center justify-between">
                    <span className="text-[9px] font-bold text-white/90 tracking-wide">
                      {language === 'hi' ? 'डेमो पूर्वावलोकन' : language === 'kn' ? 'ಡೆಮೊ ಪೂರ್ವವೀಕ್ಷಣೆ' : 'Demo Preview'}
                    </span>
                    <span className="text-[7px] text-white/50 font-medium">🟢 {language === 'hi' ? 'ऑनलाइन' : language === 'kn' ? 'ಆನ್‌ಲೈನ್' : 'Online'}</span>
                  </div>
                  {/* Content */}
                  <div className="px-3 py-2.5 space-y-2">
                    {/* Query bubble */}
                    <div className="bg-white/10 rounded-lg px-2.5 py-1.5">
                      <p className="text-[8px] text-white/50 font-semibold">
                        {language === 'hi' ? 'आपने पूछा:' : language === 'kn' ? 'ನೀವು ಕೇಳಿದ್ದು:' : 'You asked:'}
                      </p>
                      <p className="text-[10px] text-white font-bold mt-0.5">
                        {language === 'hi' ? '"मांड्या में चावल का भाव?"' : language === 'kn' ? '"ಮಂಡ್ಯದಲ್ಲಿ ಅಕ್ಕಿ ಬೆಲೆ?"' : '"Rice price in Mandya?"'}
                      </p>
                    </div>
                    {/* Price result */}
                    <div className="bg-white/5 rounded-lg px-2.5 py-1.5 border border-white/10">
                      <p className="text-[8px] text-emerald-400 font-bold uppercase">
                        {language === 'hi' ? 'वर्तमान भाव' : language === 'kn' ? 'ಪ್ರಸ್ತುತ ಬೆಲೆ' : 'Current Price'}
                      </p>
                      <p className="text-lg font-black text-white mt-0.5">
                        ₹2,100
                        <span className="text-[8px] text-white/50 font-normal">
                          /{language === 'hi' ? 'क्विंटल' : language === 'kn' ? 'ಕ್ವಿಂಟಾಲ್' : 'quintal'}
                        </span>
                      </p>
                      <div className="flex items-center gap-1 mt-0.5">
                        <span className="text-[7px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 rounded font-bold">
                          📈 {language === 'hi' ? 'बढ़ने की संभावना' : language === 'kn' ? 'ಹೆಚ್ಚಾಗುವ ಸಾಧ್ಯತೆ' : 'Likely to rise'}
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.div>

                <div className="space-y-2">
                  <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider block">
                    {language === 'hi' ? 'या पूछने का प्रयास करें:' : language === 'kn' ? 'ಅಥವಾ ಹೀಗೆ ಕೇಳಿ:' : 'Or try asking:'}
                  </span>
                  <div className="grid grid-cols-1 gap-2">
                    {exampleChips.map((chip, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleChipClick(chip.query)}
                        className="text-left text-xs bg-white hover:bg-[#EAE4D7] border border-[#D9D2C5] rounded-xl px-3.5 py-2.5 font-semibold text-[#2D5A27] transition-all flex items-center justify-between group shadow-sm"
                      >
                        <span>{chip.text}</span>
                        <ArrowRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity text-[#E07A5F]" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* SECTION 2 - LISTENING STATE */}
            {status === 'listening' && (
              <div className="flex flex-col items-center justify-center py-8 space-y-4">
                {/* Waveform */}
                <div className="flex items-center gap-1.5 h-8 justify-center">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <motion.div
                      key={i}
                      className="w-1.5 bg-[#6B9E5E] rounded-full"
                      animate={{
                        height: [12, 36, 12]
                      }}
                      transition={{
                        repeat: Infinity,
                        duration: 0.8 + i * 0.15,
                        ease: "easeInOut"
                      }}
                    />
                  ))}
                </div>

                <p className="text-xs font-semibold text-[#2D5A27] animate-pulse">
                  {t('voiceListening')}
                </p>

                {transcript && (
                  <div className="bg-white rounded-xl p-3 border border-[#D9D2C5] w-full text-center">
                    <p className="text-xs font-semibold italic text-gray-700">
                      "{transcript}"
                    </p>
                  </div>
                )}

                <button
                  onClick={stopListening}
                  className="px-4 py-1.5 rounded-full bg-red-500 text-white text-xs font-bold hover:bg-red-600 transition-colors shadow-sm"
                >
                  {language === 'hi' ? 'रोकें' : language === 'kn' ? 'ನಿಲ್ಲಿಸಿ' : 'Stop'}
                </button>
              </div>
            )}

            {/* SECTION 3 - PROCESSING STATE */}
            {status === 'processing' && (
              <div className="flex flex-col items-center justify-center py-10 space-y-4">
                {/* Bouncing Dots */}
                <div className="flex items-center gap-1">
                  {[0, 1, 2].map((i) => (
                    <motion.div
                      key={i}
                      className="w-2.5 h-2.5 bg-[#2D5A27] rounded-full"
                      animate={{ y: [0, -10, 0] }}
                      transition={{
                        repeat: Infinity,
                        duration: 0.6,
                        delay: i * 0.15,
                        ease: "easeInOut"
                      }}
                    />
                  ))}
                </div>

                <p className="text-xs font-semibold text-[#2D5A27]">
                  {t('voiceProcessing')}
                </p>

                {query && (
                  <div className="bg-white rounded-xl p-3 border border-[#D9D2C5] w-full text-center">
                    <p className="text-xs font-semibold text-gray-500 italic">
                      {language === 'hi' ? 'सुना: ' : language === 'kn' ? 'ಕೇಳಿಸಿದ್ದು: ' : 'Heard: '}"{query}"
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* SECTION 4 - RESULT STATE */}
            {status === 'result' && result && (
              <div className="space-y-3">
                {/* Query Asked */}
                <div className="bg-[#EAE4D7] rounded-xl p-2.5 border border-[#D9D2C5] text-xs font-semibold text-gray-700 italic">
                  {language === 'hi' ? `आपने पूछा: "${query}"` : language === 'kn' ? `ನೀವು ಕೇಳಿದ್ದು: "${query}"` : `You asked: "${query}"`}
                </div>

                {/* Intent Badge */}
                <div className="inline-block px-2 py-0.5 text-[9px] font-extrabold uppercase rounded bg-gray-200 text-gray-700">
                  {detectedIntent}
                </div>

                {/* Intent Cards */}
                {detectedIntent === 'PRICE' && result.data && (
                  <div className="bg-white rounded-xl p-4 border border-[#D9D2C5] shadow-sm space-y-2">
                    <div className="flex justify-between items-center border-b border-gray-100 pb-1.5">
                      <span className="text-xs font-extrabold text-[#2D5A27]">
                        {result.data.crop} ({result.data.district})
                      </span>
                      <span className="text-[10px] text-gray-400 font-medium">
                        {result.data.date}
                      </span>
                    </div>
                    <div className="py-1">
                      <span className="text-[10px] text-gray-400 font-bold uppercase block">{t('currentPrice')}</span>
                      <span className="text-xl font-black text-[#2D5A27]">
                        ₹{result.data.modal_price} <span className="text-xs font-normal text-gray-500">/ {language === 'hi' ? 'क्विंटल' : language === 'kn' ? 'ಕ್ವಿಂಟಾಲ್' : 'quintal'}</span>
                      </span>
                    </div>
                    <div className="flex justify-between text-xs text-gray-600 font-bold pt-1.5 border-t border-gray-100">
                      <span>{language === 'hi' ? 'न्यूनतम' : language === 'kn' ? 'ಕನಿಷ್ಠ' : 'Min'}: ₹{result.data.min_price}</span>
                      <span>{language === 'hi' ? 'अधिकतम' : language === 'kn' ? 'ಗರಿಷ್ಠ' : 'Max'}: ₹{result.data.max_price}</span>
                    </div>
                    {result.data.trend && (
                      <div className="pt-2 mt-1.5 border-t border-dashed border-gray-200 space-y-1 text-left">
                        <span className="text-[10px] text-gray-400 font-bold uppercase block">
                          {language === 'hi' ? 'भविष्य का रुझान' : language === 'kn' ? 'ಮುಂದಿನ ಪ್ರವೃತ್ತಿ' : 'Future Trend'}
                        </span>
                        <div className="flex items-center gap-1.5 text-xs font-bold py-0.5">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                            result.data.trend === 'rising' ? 'bg-emerald-50 text-emerald-800' :
                            result.data.trend === 'falling' ? 'bg-red-50 text-red-800' :
                            'bg-blue-50 text-blue-800'
                          }`}>
                            {result.data.trend_label}
                          </span>
                        </div>
                        <p className="text-[11px] text-gray-600 font-medium leading-relaxed italic">
                          "{result.data.recommendation}"
                        </p>
                      </div>
                    )}
                    <div className="text-[9px] text-gray-400 font-medium text-right mt-1.5">
                      {language === 'hi' ? 'स्रोत: एगमार्कनेट — data.gov.in ✅' : language === 'kn' ? 'ಮೂಲ: ಅಗ್ರಿಕಲ್ಚರ್ ನೆಟ್ — data.gov.in ✅' : 'Source: Agmarknet — data.gov.in ✅'}
                    </div>
                  </div>
                )}

                {detectedIntent === 'CROP' && result.data && (
                  <div className="bg-white rounded-xl p-4 border border-[#D9D2C5] shadow-sm space-y-3">
                    <div className="border-b border-gray-100 pb-1.5">
                      <span className="text-xs font-extrabold text-[#2D5A27]">
                        {t('cropFormTitle')}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-gray-400 font-bold uppercase block">{language === 'hi' ? 'शीर्ष अनुशंसित फसल' : language === 'kn' ? 'ಅತ್ಯುತ್ತಮ ಶಿಫಾರಸು ಮಾಡಿದ ಬೆಳೆ' : 'Top Recommended Crop'}</span>
                      <span className="text-lg font-black text-[#2D5A27]">
                        {result.data[0]?.crop || "N/A"}
                      </span>
                      <span className="ml-2 inline-block px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-800 bg-emerald-50 rounded">
                        {result.data[0]?.confidence}% {t('confidence')}
                      </span>
                    </div>
                    
                    {result.data.length > 1 && (
                      <div className="space-y-1 pt-2 border-t border-gray-100">
                        <span className="text-[10px] text-gray-400 font-bold uppercase block">{language === 'hi' ? 'अन्य विकल्प' : language === 'kn' ? 'ಇತರ ಆಯ್ಕೆಗಳು' : 'Other Options'}</span>
                        <div className="text-xs font-bold text-gray-700 space-y-0.5">
                          {result.data.slice(1, 3).map((item, idx) => (
                            <div key={idx} className="flex justify-between">
                              <span>• {item.crop}</span>
                              <span className="text-gray-400">{item.confidence}%</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    <div className="text-[9px] text-gray-400 font-medium italic">
                      {language === 'hi' ? 'मिट्टी के मापदंडों के आधार पर' : language === 'kn' ? 'ಮಣ್ಣಿನ ನಿಯತಾಂಕಗಳ ಆಧಾರದ ಮೇಲೆ' : 'Based on soil data parameters'}
                    </div>
                  </div>
                )}

                {detectedIntent === 'WEATHER' && result.data && (
                  <div className="bg-white rounded-xl p-4 border border-[#D9D2C5] shadow-sm space-y-3">
                    <div className="flex justify-between items-center border-b border-gray-100 pb-1.5">
                      <span className="text-xs font-extrabold text-[#2D5A27]">
                        {t('weatherTitle')}
                      </span>
                      <span className="text-[10px] text-gray-400 font-medium">
                        {language === 'hi' ? 'स्रोत: ओपनवेदरमैप' : language === 'kn' ? 'ಮೂಲ: ಓಪನ್‌ವೆದರ್‌ಮ್ಯಾಪ್' : 'Source: OpenWeatherMap'}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <span className="text-[10px] text-gray-400 font-bold uppercase block">{t('temp')}</span>
                        <span className="text-base font-black text-gray-800">
                          {result.data.temp || "28"}°C
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-gray-400 font-bold uppercase block">{t('humidityLabel')}</span>
                        <span className="text-base font-black text-gray-800">
                          {result.data.humidity || "70"}%
                        </span>
                      </div>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-2.5 border border-gray-100">
                      <span className="text-[9px] text-[#2D5A27] font-extrabold uppercase block">{t('weatherAdviceTitle')}</span>
                      <p className="text-xs text-gray-700 font-semibold mt-0.5 italic">
                        "{result.data.advice || 'Good day for general farm maintenance.'}"
                      </p>
                    </div>
                  </div>
                )}

                {detectedIntent === 'SCHEME' && result.data && (
                  <div className="bg-white rounded-xl p-4 border border-[#D9D2C5] shadow-sm space-y-3">
                    <div className="border-b border-gray-100 pb-1.5">
                      <span className="text-xs font-extrabold text-[#2D5A27]">
                        {t('eligibleSchemes')}
                      </span>
                    </div>
                    <div className="space-y-2">
                      {((Array.isArray(result.data) ? result.data : (result.data.schemes || [])).slice(0, 2)).map((scheme, idx) => (
                        <div key={idx} className="bg-gray-50 rounded-lg p-2.5 border border-gray-100 space-y-1">
                          <div className="flex justify-between">
                            <span className="text-xs font-bold text-[#2D5A27]">{scheme.name}</span>
                            <span className="text-[10px] font-extrabold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                              {scheme.benefit}
                            </span>
                          </div>
                          <p className="text-[10px] text-gray-600 leading-snug">{scheme.description}</p>
                          <a
                            href={scheme.link || "https://pmkisan.gov.in"}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[10px] text-[#E07A5F] hover:underline font-extrabold block w-fit pt-0.5"
                          >
                            {t('applyNow')} ↗
                          </a>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {detectedIntent === 'PEST' && (
                  <div className="bg-white rounded-xl p-4 border border-[#D9D2C5] shadow-sm space-y-3 text-center">
                    <p className="text-xs font-semibold text-gray-700 leading-relaxed">
                      {language === 'hi' ? 'फसल रोग का पता लगाने के लिए, कृपया कीट पहचान पृष्ठ पर जाएं और पत्ते की फोटो अपलोड करें।' : language === 'kn' ? 'ಬೆಳೆ ರೋಗವನ್ನು ಪತ್ತೆಹಚ್ಚಲು, ದಯವಿಟ್ಟು ಕೀಟ ಪತ್ತೆ ಪುಟಕ್ಕೆ ಹೋಗಿ ಮತ್ತು ಎಲೆಯ ಫೋಟೋವನ್ನು ಅಪ್ಲೋಡ್ ಮಾಡಿ.' : 'To detect crop disease, please go to the Pest Detection page and upload a leaf photo.'}
                    </p>
                    <button
                      onClick={() => {
                        stopSpeaking();
                        onClose();
                        navigate('/pest');
                      }}
                      className="w-full py-2 bg-[#2D5A27] hover:bg-[#20421C] text-white text-xs font-bold rounded-xl shadow transition-all flex items-center justify-center gap-1"
                    >
                      <span>{t('pestDetection')}</span>
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  </div>
                )}

                {detectedIntent === 'UNKNOWN' && (
                  <div className="bg-white rounded-xl p-4 border border-[#D9D2C5] shadow-sm space-y-2">
                    <p className="text-xs font-semibold text-gray-700">
                      {language === 'hi' ? 'मुझे यह समझ नहीं आया। यह पूछने का प्रयास करें:' : language === 'kn' ? 'ನನಗೆ ಅರ್ಥವಾಗಲಿಲ್ಲ. ಹೀಗೆ ಕೇಳಲು ಪ್ರಯತ್ನಿಸಿ:' : "I didn't understand that. Try asking:"}
                    </p>
                    <ul className="text-xs text-gray-600 space-y-1 font-medium italic pl-1">
                      {language === 'hi' ? (
                        <>
                          <li>• "मांड्या में टमाटर का भाव क्या है?"</li>
                          <li>• "मांड्या की मिट्टी के लिए फसल की सिफारिश करें"</li>
                          <li>• "क्या आज बारिश होगी?"</li>
                          <li>• "पीएम किसान योजना की पात्रता जांचें"</li>
                        </>
                      ) : language === 'kn' ? (
                        <>
                          <li>• "ಮಂಡ್ಯದಲ್ಲಿ ಟೊಮೆಟೊ ಬೆಲೆ ಎಷ್ಟು?"</li>
                          <li>• "ಮಂಡ್ಯ ಮಣ್ಣಿಗೆ ಬೆಳೆ ಶಿಫಾರಸು ಮಾಡಿ"</li>
                          <li>• "ಇಂದು ಮಳೆ ಬರುತ್ತದೆಯೇ?"</li>
                          <li>• "ಪಿಎಂ ಕಿಸಾನ್ ಯೋಜನೆಯ ಅರ್ಹತೆಯನ್ನು ಪರಿಶೀಲಿಸಿ"</li>
                        </>
                      ) : (
                        <>
                          <li>• "What is the price of tomato in Mandya?"</li>
                          <li>• "Recommend a crop for Mandya soil"</li>
                          <li>• "Will it rain today?"</li>
                          <li>• "Check PM Kisan scheme eligibility"</li>
                        </>
                      )}
                    </ul>
                  </div>
                )}

                {/* Spoken Response Text */}
                <div className="flex items-start justify-between bg-white rounded-xl p-3 border border-[#D9D2C5] shadow-sm">
                  <p className="text-xs font-semibold leading-relaxed text-[#2D5A27] flex-1">
                    {result.spokenText}
                  </p>
                  <button
                    onClick={() => speak(result.englishText || result.spokenText, 'en')}
                    className={`ml-2 p-1 text-[#2D5A27] hover:bg-gray-100 rounded-full shrink-0 ${isSpeaking ? 'animate-pulse text-[#E07A5F]' : ''}`}
                    title="Speak again"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex justify-center pt-1">
                  <button
                    onClick={handleReset}
                    className="px-3.5 py-1.5 rounded-lg border border-[#D9D2C5] bg-white text-gray-600 hover:bg-[#EAE4D7] text-[10px] font-bold shadow-sm transition-colors"
                  >
                    {language === 'hi' ? 'दूसरा प्रश्न पूछें' : language === 'kn' ? 'ಇನ್ನೊಂದು ಪ್ರಶ್ನೆ ಕೇಳಿ' : 'Ask another question'}
                  </button>
                </div>
              </div>
            )}

          </div>

          {/* Footer */}
          <div className="border-t border-[#D9D2C5] bg-[#EAE4D7] px-4 py-2 text-center text-[9px] font-bold text-gray-400">
            {language === 'hi' 
              ? 'वॉयस वोस्क (ऑफ़लाइन) द्वारा संचालित | भारत सरकार के एपीआई से डेटा' 
              : language === 'kn'
              ? 'ಧ್ವನಿ ವೋಸ್ಕ್ (ಆಫ್‌ಲೈನ್) ನಿಂದ ಚಾಲಿತವಾಗಿದೆ | ಭಾರತ ಸರ್ಕಾರದ API ಗಳಿಂದ ಮಾಹಿತಿ'
              : 'Voice powered by Vosk (offline) | Data from Govt of India APIs'}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default VoicePanel;
