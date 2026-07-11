export const classifyIntent = (text, lang = 'en') => {
  const lowercase = text.toLowerCase().trim();
  
  // Define intent keywords mapping for English, Hindi, Kannada
  const keywords = {
    price: ['price', 'rate', 'mandi', 'market', 'भाव', 'दर', 'रुपये', 'कीमत', 'ಬೆಲೆ', 'ದರ', 'ಮಾರುಕಟ್ಟೆ', 'ಖರೀದಿ'],
    weather: ['weather', 'rain', 'forecast', 'temp', 'cloud', 'climate', 'monsoon', 'मौसम', 'बारिश', 'तापमान', 'हवा', 'बादल', 'ಮಳೆ', 'ಹವಾಮಾನ', 'ತಾಪಮಾನ', 'ಮೋಡ'],
    crop: ['crop', 'recommend', 'grow', 'soil', 'ph', 'npk', 'fertilizer', 'फसल', 'मिट्टी', 'उगाएं', 'ಖರೀಫ್', 'ಬೆಳೆ', 'ಮಣ್ಣು', 'ಶಿಫಾರಸು', 'ಗೊಬ್ಬರ'],
    scheme: ['scheme', 'subsidy', 'yojana', 'gov', 'yojna', 'योजना', 'सरकारी', 'सब्सिडी', 'ಯೋಜನೆ', 'ಸಬ್ಸಿಡಿ', 'ಸರ್ಕಾರ'],
    pest: ['pest', 'disease', 'leaf', 'spot', 'rot', 'blight', 'rust', 'insect', 'spray', 'कीड़ा', 'बीमारी', 'रोग', 'झुलसा', 'कीट', 'दवा', 'ರೋಗ', 'ಕೀಟ', 'ಎಲೆ', 'ರೋಗನಿವಾರಣೆ']
  };

  // Classify intent
  let detectedIntent = 'fallback';
  for (const [intent, words] of Object.entries(keywords)) {
    if (words.some(word => lowercase.includes(word))) {
      detectedIntent = intent;
      break;
    }
  }

  // Extract entities: Crops
  const cropMap = {
    wheat: ['wheat', 'wheat', 'गेहूं', 'गेहूँ', 'ಗೋಧಿ'],
    rice: ['rice', 'paddy', 'धान', 'चावल', 'भत्त', 'ಭತ್ತ', 'ಅಕ್ಕಿ'],
    cotton: ['cotton', 'कपास', 'रूई', 'ಹತ್ತಿ'],
    tomato: ['tomato', 'टमाटर', 'ಟೊಮೆಟೊ'],
    potato: ['potato', 'आलू', 'ಆಲೂಗಡ್ಡೆ']
  };
  
  let detectedCrop = 'Wheat'; // default
  for (const [crop, aliases] of Object.entries(cropMap)) {
    if (aliases.some(alias => lowercase.includes(alias))) {
      detectedCrop = crop.charAt(0).toUpperCase() + crop.slice(1);
      break;
    }
  }

  // Extract entities: Districts
  const districtMap = {
    Belagavi: ['belagavi', 'belgaum', 'बेलगावी', 'बेलगाम', 'ಬೆಳಗಾವಿ'],
    Haveri: ['haveri', 'हावेरी', 'ಹಾವೇರಿ'],
    Pune: ['pune', 'पुणे', 'ಪುಣೆ'],
    Nashik: ['nashik', 'नासिक', 'ನಾಸಿಕ್'],
    Mathura: ['mathura', 'मथुरा', 'ಮಥುರಾ'],
    Patna: ['patna', 'पटना', 'ಪಾಟ್ನಾ']
  };

  let detectedDistrict = 'Pune'; // default
  for (const [district, aliases] of Object.entries(districtMap)) {
    if (aliases.some(alias => lowercase.includes(alias))) {
      detectedDistrict = district;
      break;
    }
  }

  return {
    intent: detectedIntent,
    crop: detectedCrop,
    district: detectedDistrict,
    rawText: text
  };
};
