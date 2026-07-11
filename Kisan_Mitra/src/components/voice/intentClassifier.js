export function classifyIntent(transcript) {
  if (!transcript) return "UNKNOWN";
  
  const text = transcript.toLowerCase();

  // Voice language switches
  if (text.includes("kannada") || text.includes("ಕನ್ನಡ") || text.includes("कन्नड") || text.includes("कन्नड़")) {
    return "LANG_KN";
  }
  if (text.includes("hindi") || text.includes("हिंदी") || text.includes("हिन्दी") || text.includes("ಹಿಂದಿ")) {
    return "LANG_HI";
  }
  if (text.includes("english") || text.includes("ಇಂಗ್ಲಿಷ್") || text.includes("ಇಂಗ್ಲೀಷ್") || text.includes("इंग्लिश") || text.includes("इंग्लिष") || text.includes("अंग्रेजी") || text.includes("अँग्रेजी")) {
    return "LANG_EN";
  }

  const keywords = {
    PRICE: [
      "price", "mandi", "rate", "bhaav", "market", "sell", "cost", "today price", "kitna",
      "भाव", "दाम", "कीमत", "रेट", "मंडी",
      "ಬೆಲೆ", "ದರ", "ರೇಟ್", "ಮಾರುಕಟ್ಟೆ"
    ],
    CROP: [
      "crop", "grow", "plant", "recommend", "sow", "harvest", "which crop", "kya ugao", "yavdu bele", "bele",
      "फसल", "उगाना", "उगाएं", "बोना", "खेती",
      "ಬೆಳೆ", "ಬಿತ್ತನೆ", "ಬೆಳೆಯಬೇಕು"
    ],
    WEATHER: [
      "weather", "rain", "forecast", "temperature", "cloud", "monsoon", "maleya", "baarish", "humidity", "wind",
      "मौसम", "बारिश", "तापमान", "बादल", "वर्षा", "हवा",
      "ಹವಾಮಾನ", "ಮಳೆ", "ತಾಪಮಾನ"
    ],
    SCHEME: [
      "scheme", "yojana", "kisan", "pmkisan", "subsidy", "insurance", "pmfby", "loan", "nabard", "government help", "sarkar",
      "योजना", "स्कीम", "सब्सिडी", "बीमा", "ऋण", "लोन",
      "ಯೋಜನೆ", "ಸಬ್ಸಿಡಿ", "ವಿಮೆ", "ಸಾಲ"
    ],
    PEST: [
      "pest", "disease", "insect", "leaf", "blight", "fungus", "spray", "treatment", "roga", "keeta",
      "कीट", "रोग", "बीमारी", "पत्ती", "दवा", "छिड़काव",
      "ಕೀಟ", "ರೋಗ", "ಔಷಧ", "ಸಿಂಪಡಣೆ"
    ]
  };

  for (const [intent, words] of Object.entries(keywords)) {
    if (words.some(word => text.includes(word))) {
      return intent;
    }
  }

  return "UNKNOWN";
}

export function extractEntities(transcript) {
  if (!transcript) {
    return { crop: "Tomato", district: "Mandya", state: "" };
  }

  const text = transcript.toLowerCase();
  let crop = "Tomato";
  let district = "Mandya";
  let state = "";

  // Comprehensive CROPS_MAP including English, Hindi, and Kannada
  const CROPS_MAP = {
    // English
    'wheat': 'Wheat',
    'rice': 'Rice',
    'cotton': 'Cotton',
    'tomato': 'Tomato',
    'potato': 'Potato',
    'maize': 'Maize',
    'onion': 'Onion',
    'ragi': 'Ragi',
    'sugarcane': 'Sugarcane',
    'groundnut': 'Groundnut',
    'banana': 'Banana',
    'mango': 'Mango',
    'chilli': 'Chilli',
    'turmeric': 'Turmeric',
    'soybean': 'Soybean',
    'jowar': 'Jowar',
    'bajra': 'Bajra',
    
    // Hindi
    'गेहूं': 'Wheat',
    'गेहूँ': 'Wheat',
    'चावल': 'Rice',
    'धान': 'Rice',
    'कपास': 'Cotton',
    'टमाटर': 'Tomato',
    'आलू': 'Potato',
    'मक्का': 'Maize',
    'प्याज': 'Onion',
    'प्याज़': 'Onion',
    'रागी': 'Ragi',
    'गन्ना': 'Sugarcane',
    'मूंगफली': 'Groundnut',
    'केला': 'Banana',
    'आम': 'Mango',
    'मिर्च': 'Chilli',
    'हल्दी': 'Turmeric',
    'सोयाबीन': 'Soybean',
    'ज्वार': 'Jowar',
    'बाजरा': 'Bajra',

    // Kannada
    'ಗೋಧಿ': 'Wheat',
    'ಗೋದಿ': 'Wheat',
    'ಅಕ್ಕಿ': 'Rice',
    'ಭತ್ತ': 'Rice',
    'ಹತ್ತಿ': 'Cotton',
    'ಟೊಮೆಟೊ': 'Tomato',
    'ಟೊಮೇಟೊ': 'Tomato',
    'ಆಲೂಗಡ್ಡೆ': 'Potato',
    'ಆಲೂಗೆಡ್ಡೆ': 'Potato',
    'ಮೆಕ್ಕೆಜೋಳ': 'Maize',
    'ಮೆಕ್ಕೆ ಜೋಳ': 'Maize',
    'ಈರುಳ್ಳಿ': 'Onion',
    'ರಾಗಿ': 'Ragi',
    'ಕಬ್ಬು': 'Sugarcane',
    'ಕಡಲೆಕಾಯಿ': 'Groundnut',
    'ಬಾಳೆಹಣ್ಣು': 'Banana',
    'ಬಾಳೆ ಹಣ್ಣು': 'Banana',
    'ಮಾವಿನಹಣ್ಣು': 'Mango',
    'ಮೆಣಸಿನಕಾಯಿ': 'Chilli',
    'ಅರಿಶಿನ': 'Turmeric',
    'ಸೋಯಾಬೀನ್': 'Soybean',
    'ಜೋಳ': 'Jowar',
    'ಸಜ್ಜೆ': 'Bajra'
  };

  // Comprehensive DISTRICTS_MAP including English, Hindi, and Kannada
  const DISTRICTS_MAP = {
    // ── Karnataka ──
    'belagavi': 'Belagavi',
    'belgaum': 'Belagavi',
    'haveri': 'Haveri',
    'mandya': 'Mandya',
    'mysuru': 'Mysuru',
    'mysore': 'Mysuru',
    'bengaluru': 'Bengaluru',
    'bangalore': 'Bengaluru',
    'hassan': 'Hassan',
    'tumkuru': 'Tumakuru',
    'tumkur': 'Tumakuru',
    'dharwad': 'Dharwad',
    'raichur': 'Raichur',
    'shivamogga': 'Shivamogga',
    'shimoga': 'Shivamogga',

    // ── Maharashtra ──
    'pune': 'Pune',
    'nashik': 'Nashik',
    'nagpur': 'Nagpur',
    'solapur': 'Solapur',
    'mumbai': 'Mumbai',

    // ── Uttar Pradesh ──
    'lucknow': 'Lucknow',
    'mathura': 'Mathura',
    'agra': 'Agra',
    'varanasi': 'Varanasi',

    // ── Bihar ──
    'patna': 'Patna',
    'muzaffarpur': 'Muzaffarpur',

    // ── Punjab ──
    'ludhiana': 'Ludhiana',
    'amritsar': 'Amritsar',

    // ── Madhya Pradesh ──
    'indore': 'Indore',
    'bhopal': 'Bhopal',

    // ── Rajasthan ──
    'jaipur': 'Jaipur',
    'jodhpur': 'Jodhpur',

    // ── Gujarat ──
    'ahmedabad': 'Ahmedabad',
    'rajkot': 'Rajkot',

    // ── Tamil Nadu ──
    'chennai': 'Chennai',
    'coimbatore': 'Coimbatore',

    // ── Andhra Pradesh ──
    'guntur': 'Guntur',
    'kurnool': 'Kurnool',

    // ── Telangana ──
    'hyderabad': 'Hyderabad',

    // ── West Bengal ──
    'kolkata': 'Kolkata',

    // ── Haryana ──
    'karnal': 'Karnal',
    'hisar': 'Hisar',

    // ── Hindi district names ──
    'बेलगावी': 'Belagavi',
    'बेलगाम': 'Belagavi',
    'हावेरी': 'Haveri',
    'पुणे': 'Pune',
    'नासिक': 'Nashik',
    'नागपुर': 'Nagpur',
    'सोलापुर': 'Solapur',
    'पटना': 'Patna',
    'मुजफ्फरपुर': 'Muzaffarpur',
    'मांड्या': 'Mandya',
    'मैसूर': 'Mysuru',
    'मैसुरु': 'Mysuru',
    'बेंगलुरु': 'Bengaluru',
    'बैंगलोर': 'Bengaluru',
    'हासन': 'Hassan',
    'तुमकुर': 'Tumakuru',
    'तुमकुरु': 'Tumakuru',
    'धारवाड़': 'Dharwad',
    'रायचूर': 'Raichur',
    'शिमोगा': 'Shivamogga',
    'शिवमोगा': 'Shivamogga',
    'लखनऊ': 'Lucknow',
    'मथुरा': 'Mathura',
    'आगरा': 'Agra',
    'वाराणसी': 'Varanasi',
    'लुधियाना': 'Ludhiana',
    'अमृतसर': 'Amritsar',
    'इंदौर': 'Indore',
    'भोपाल': 'Bhopal',
    'जयपुर': 'Jaipur',
    'जोधपुर': 'Jodhpur',
    'अहमदाबाद': 'Ahmedabad',
    'राजकोट': 'Rajkot',
    'चेन्नई': 'Chennai',
    'कोयंबटूर': 'Coimbatore',
    'गुंटूर': 'Guntur',
    'कुरनूल': 'Kurnool',
    'हैदराबाद': 'Hyderabad',
    'कोलकाता': 'Kolkata',
    'करनाल': 'Karnal',
    'हिसार': 'Hisar',
    'मुंबई': 'Mumbai',

    // ── Kannada district names ──
    'ಬೆಳಗಾವಿ': 'Belagavi',
    'ಹಾವೇರಿ': 'Haveri',
    'ಪುಣೆ': 'Pune',
    'ನಾಸಿಕ್': 'Nashik',
    'ಪಟ್ನಾ': 'Patna',
    'ಮಂಡ್ಯ': 'Mandya',
    'ಮೈಸೂರು': 'Mysuru',
    'ಬೆಂಗಳೂರು': 'Bengaluru',
    'ಹಾಸನ': 'Hassan',
    'ತುಮಕೂರು': 'Tumakuru',
    'ಧಾರವಾಡ': 'Dharwad',
    'ರಾಯಚೂರು': 'Raichur',
    'ಶಿವಮೊಗ್ಗ': 'Shivamogga',
    'ಲಖನೌ': 'Lucknow',
    'ಹೈದರಾಬಾದ್': 'Hyderabad',
    'ಕೋಲ್ಕತ್ತಾ': 'Kolkata',
    'ಚೆನ್ನೈ': 'Chennai'
  };

  // State names map — auto-resolve state from voice query
  const STATES_MAP = {
    'karnataka': 'Karnataka',
    'maharashtra': 'Maharashtra',
    'uttar pradesh': 'Uttar Pradesh',
    'up': 'Uttar Pradesh',
    'bihar': 'Bihar',
    'punjab': 'Punjab',
    'madhya pradesh': 'Madhya Pradesh',
    'mp': 'Madhya Pradesh',
    'rajasthan': 'Rajasthan',
    'gujarat': 'Gujarat',
    'tamil nadu': 'Tamil Nadu',
    'andhra pradesh': 'Andhra Pradesh',
    'telangana': 'Telangana',
    'west bengal': 'West Bengal',
    'haryana': 'Haryana',
    // Hindi
    'कर्नाटक': 'Karnataka',
    'महाराष्ट्र': 'Maharashtra',
    'उत्तर प्रदेश': 'Uttar Pradesh',
    'बिहार': 'Bihar',
    'पंजाब': 'Punjab',
    'मध्य प्रदेश': 'Madhya Pradesh',
    'राजस्थान': 'Rajasthan',
    'गुजरात': 'Gujarat',
    'तमिलनाडु': 'Tamil Nadu',
    'आंध्र प्रदेश': 'Andhra Pradesh',
    'तेलंगाना': 'Telangana',
    'पश्चिम बंगाल': 'West Bengal',
    'हरियाणा': 'Haryana',
    // Kannada
    'ಕರ್ನಾಟಕ': 'Karnataka',
    'ಮಹಾರಾಷ್ಟ್ರ': 'Maharashtra',
  };

  // District-to-state resolution for the voice assistant
  const DISTRICT_STATE = {
    'Belagavi': 'Karnataka', 'Haveri': 'Karnataka', 'Mandya': 'Karnataka',
    'Mysuru': 'Karnataka', 'Bengaluru': 'Karnataka', 'Hassan': 'Karnataka',
    'Tumakuru': 'Karnataka', 'Dharwad': 'Karnataka', 'Raichur': 'Karnataka',
    'Shivamogga': 'Karnataka',
    'Pune': 'Maharashtra', 'Nashik': 'Maharashtra', 'Nagpur': 'Maharashtra',
    'Solapur': 'Maharashtra', 'Mumbai': 'Maharashtra',
    'Lucknow': 'Uttar Pradesh', 'Mathura': 'Uttar Pradesh',
    'Agra': 'Uttar Pradesh', 'Varanasi': 'Uttar Pradesh',
    'Patna': 'Bihar', 'Muzaffarpur': 'Bihar',
    'Ludhiana': 'Punjab', 'Amritsar': 'Punjab',
    'Indore': 'Madhya Pradesh', 'Bhopal': 'Madhya Pradesh',
    'Jaipur': 'Rajasthan', 'Jodhpur': 'Rajasthan',
    'Ahmedabad': 'Gujarat', 'Rajkot': 'Gujarat',
    'Chennai': 'Tamil Nadu', 'Coimbatore': 'Tamil Nadu',
    'Guntur': 'Andhra Pradesh', 'Kurnool': 'Andhra Pradesh',
    'Hyderabad': 'Telangana',
    'Kolkata': 'West Bengal',
    'Karnal': 'Haryana', 'Hisar': 'Haryana',
  };

  // Find crop
  for (const [key, val] of Object.entries(CROPS_MAP)) {
    if (text.includes(key)) {
      crop = val;
      break;
    }
  }

  // Find district
  for (const [key, val] of Object.entries(DISTRICTS_MAP)) {
    if (text.includes(key)) {
      district = val;
      break;
    }
  }

  // Find state — explicit mention takes priority
  for (const [key, val] of Object.entries(STATES_MAP)) {
    if (text.includes(key)) {
      state = val;
      break;
    }
  }

  // Auto-resolve state from district if not explicitly mentioned
  if (!state && DISTRICT_STATE[district]) {
    state = DISTRICT_STATE[district];
  }

  return { crop, district, state };
}
