import axios from 'axios';

/**
 * KisanMitra API Client
 * Connects to the Flask backend via VITE_API_URL env variable.
 * Response interceptors translate backend payloads into the shapes
 * the React components already expect (no component changes needed).
 */
const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL}/api`,
  timeout: 15000,
});

// ─── Response Adapter Interceptor ────────────────────────────────────────────
api.interceptors.response.use(
  (response) => {
    const url   = response.config.url;
    const data  = response.data;

    // /soil/defaults  →  unwrap data envelope, return flat object
    if (url.includes('/soil/defaults')) {
      if (data.success && data.data) {
        response.data = data.data;   // { nitrogen, phosphorus, potassium, ph, temp, humidity, rainfall }
      }
    }

    // /crop/recommend  →  convert single prediction into array of card objects
    else if (url.includes('/crop/recommend')) {
      if (data.success) {
        const CROP_META = {
          Rice:      { temp: '22°C - 32°C', harvestTime: '120–150 Days', soilReq: 'Clayey Loam / Clay',        tips: 'Requires standing water in early stages. Apply nitrogen in three split doses.' },
          Wheat:     { temp: '15°C - 25°C', harvestTime: '110–130 Days', soilReq: 'Silty Loam / Clayey Loam', tips: 'Needs 4–6 irrigations at critical stages. Avoid waterlogging.' },
          Maize:     { temp: '21°C - 27°C', harvestTime: '90–110 Days',  soilReq: 'Sandy Loam / Alluvial',    tips: 'Highly sensitive to waterlogging. Use Zinc micro-nutrients.' },
          Cotton:    { temp: '21°C - 30°C', harvestTime: '150–180 Days', soilReq: 'Deep Black Soil (Regur)',   tips: 'Warm climate and bright sunshine needed. Avoid stagnant water during boll burst.' },
          Sugarcane: { temp: '25°C - 35°C', harvestTime: '300–365 Days', soilReq: 'Deep Loamy / Alluvial',    tips: 'Needs warm temps above 25°C. Ensure adequate irrigation and potash.' },
          Coffee:    { temp: '15°C - 25°C', harvestTime: '180–210 Days', soilReq: 'Laterite / Red Loamy',     tips: 'Grows well in shade. Maintain pH 5–6. Prune to encourage branching.' },
        };

        const predicted = data.predicted_crop;
        const alternatives = data.alternatives || [];
        const allCrops = [predicted, ...alternatives].filter(Boolean);

        response.data = allCrops.map((name, idx) => ({
          name,
          confidence: Math.round(idx === 0 ? (data.confidence || 0.90) * 100 : (data.confidence || 0.90) * 100 - (idx * 8)),
          ...(CROP_META[name] || {
            temp: '20°C - 32°C',
            harvestTime: '90–180 Days',
            soilReq: 'Well-drained Loamy',
            tips: 'Follow local agricultural department guidelines for best results.',
          }),
        }));
      } else {
        // Model not loaded — surface error so UI shows it
        return Promise.reject(new Error(data.message || 'Crop model unavailable'));
      }
    }

    // /pest/detect  →  normalise field names
    else if (url.includes('/pest/detect')) {
      if (data.success) {
        response.data = {
          disease:    data.detected_class || data.disease || 'Unknown',
          confidence: data.confidence ? Math.round(data.confidence * 100) : data.confidence,
          severity:   data.severity || 'Unknown',
          treatment:  data.treatment || 'Consult your local agriculture officer.',
        };
      } else {
        return Promise.reject(new Error(data.message || 'Pest detection unavailable'));
      }
    }

    // /price/current  →  normalise field names
    else if (url.includes('/price/current')) {
      if (data.success && data.data && data.data.length > 0) {
        const record = data.data[0];
        const modalPrice = record.modal_price || record.currentPrice || 0;
        const minPrice   = record.min_price   || record.prevPrice    || 0;
        // Calculate trend as % change between min and modal price
        const trend = minPrice > 0
          ? parseFloat(((modalPrice - minPrice) / minPrice * 100).toFixed(1))
          : 0;
        response.data = {
          crop:         record.commodity || '',
          district:     record.district  || '',
          market:       record.market    || '',
          currentPrice: modalPrice,
          prevPrice:    minPrice,
          trend:        record.trend || trend,
        };
      } else if (data.currentPrice !== undefined) {
        // Already correct shape — pass through
      } else {
        return Promise.reject(new Error(data.message || 'Price data unavailable'));
      }
    }


    // /price/forecast  →  normalise into chart array [{day, price}]
    else if (url.includes('/price/forecast')) {
      if (data.success && Array.isArray(data.forecast)) {
        response.data = data.forecast.map((f, i) => ({
          day:   f.date || `Day ${i + 1}`,
          price: f.predicted_price || f.price || 0,
        }));
      } else if (Array.isArray(data)) {
        // Already correct shape — pass through
      } else {
        return Promise.reject(new Error(data.message || 'Price forecast unavailable'));
      }
    }

    // /weather/forecast  →  normalise into { current, forecast[] }
    else if (url.includes('/weather/forecast')) {
      if (data.success) {
        const forecastList = data.forecast || [];

        // Summarise current conditions from first forecast item
        const first = forecastList[0] || {};
        const WEATHER_STATE_MAP = { Clear: 'Sunny', Clouds: 'Cloudy', Rain: 'Rainy', Drizzle: 'Rainy', Thunderstorm: 'Stormy', Snow: 'Cloudy', Mist: 'Cloudy' };

        const current = {
          temp:     Math.round(first.temperature || 28),
          humidity: first.humidity || 65,
          rainProb: Math.round(first.rain_probability || 30),
          wind:     Math.round(first.wind_speed || 12),
          advice:   data.advisory || 'Weather conditions are suitable for farming.',
        };

        const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
        const forecast7 = forecastList.slice(0, 7).map((f, i) => {
          const desc = (f.weather || '').split(' ').pop();
          return {
            day:      days[i % 7],
            temp:     Math.round(f.temperature || 28),
            state:    WEATHER_STATE_MAP[desc] || 'Sunny',
            rainProb: Math.round(f.rain_probability || 20),
          };
        });

        response.data = { current, forecast: forecast7 };
      } else {
        return Promise.reject(new Error(data.message || 'Weather data unavailable'));
      }
    }

    // /scheme/check  →  flatten results dict into array of scheme cards
    else if (url.includes('/scheme/check')) {
      if (data.success && data.results) {
        const SCHEME_LINKS = {
          pm_kisan: 'https://pmkisan.gov.in/',
          pmfby:    'https://pmfby.gov.in/',
          kcc:      'https://www.nabard.org/',
        };
        response.data = Object.entries(data.results)
          .filter(([, s]) => s.eligible)
          .map(([key, s]) => ({
            name:        s.scheme_name,
            description: [
              ...(s.reasons || []),
              ...(s.notes   || []),
            ].join(' '),
            benefits: s.benefit || s.credit_limit_note || '',
            link:     s.application_link || SCHEME_LINKS[key] || '#',
          }));
      } else if (Array.isArray(data)) {
        // Already correct shape — pass through
      } else {
        response.data = [];
      }
    }

    return response;
  },
  (error) => Promise.reject(error)
);

export default api;
