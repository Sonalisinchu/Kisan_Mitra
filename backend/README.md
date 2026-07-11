# KisanMitra Backend

AI-powered platform for Indian farmers - Backend API service built with Flask.

## 🌾 Overview

KisanMitra backend provides REST APIs for:
- **Crop Recommendation** - AI-based crop suggestions using soil and climate data
- **Pest Detection** - Image-based pest and disease identification
- **Mandi Prices** - Real-time crop prices from Government of India Agmarknet API
- **Price Forecasting** - ML-based price predictions
- **Weather Forecast** - Weather data with crop-specific advisory
- **Government Schemes** - Eligibility checker for PM-KISAN, PMFBY, KCC
- **Soil Health** - District-wise soil parameter defaults

## 📁 Project Structure

```
backend/
├── app.py                 # Flask application entry point
├── config.py              # Configuration and environment variables
├── requirements.txt       # Python dependencies
├── .env.example          # Environment variables template
│
├── routes/               # API route handlers
│   ├── crop_routes.py    # Crop recommendation endpoints
│   ├── pest_routes.py    # Pest detection endpoints
│   ├── price_routes.py   # Mandi price endpoints
│   ├── weather_routes.py # Weather forecast endpoints
│   ├── scheme_routes.py  # Government scheme endpoints
│   └── soil_routes.py    # Soil data endpoints
│
├── services/             # Business logic and external API integration
│   ├── mandi_service.py  # Agmarknet API + cache fallback
│   ├── weather_service.py # Weather API + crop advisory
│   └── scheme_service.py  # Government scheme eligibility rules
│
├── ml/                   # Machine Learning modules
│   ├── crop.py          # Crop recommendation model (Random Forest)
│   ├── pest.py          # Pest detection model (TFLite CNN)
│   ├── price.py         # Price forecasting model (LSTM)
│   └── saved/           # Trained model files (add later)
│       └── .gitkeep
│
├── database/            # Database models and initialization
│   ├── db.py           # SQLAlchemy instance
│   └── models.py       # Database models (Farmer, QueryLog, PriceCache)
│
└── data/               # Reference data files
    └── soil_defaults.json # District-wise soil parameters from Soil Health Card portal
```

## 🔧 Setup Instructions

### 1. Prerequisites
- Python 3.8 or higher
- pip (Python package manager)
- Virtual environment (recommended)

### 2. Installation

```bash
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On Linux/Mac:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

### 3. Configuration

```bash
# Copy environment template
copy .env.example .env

# Edit .env file and add your API keys:
# - DATA_GOV_API_KEY: Get from https://data.gov.in
# - OPENWEATHER_KEY: Get from https://openweathermap.org/api
```

### 4. Run the Application

```bash
# Run Flask development server
python app.py

# Server will start on http://localhost:5000
```

## 🔑 Government API Keys

### 1. Data.gov.in API Key
- **Source**: Agmarknet mandi prices + crop statistics
- **Register**: https://data.gov.in
- **Free tier**: Available
- **Add to .env**: `DATA_GOV_API_KEY=your_actual_key`

### 2. OpenWeatherMap API Key
- **Source**: Weather forecasts (development)
- **Register**: https://openweathermap.org/api
- **Free tier**: 1000 calls/day
- **Add to .env**: `OPENWEATHER_KEY=your_actual_key`
- **Note**: Production deployment should use IMD (India Meteorological Department) API

## 📊 API Endpoints

### Health Check
```
GET /health
```

### Crop Recommendation
```
POST /api/crop/recommend
Body: {
  "N": 240, "P": 45, "K": 195, "pH": 6.8,
  "rainfall": 800, "temperature": 25, "humidity": 65,
  "state": "Karnataka", "district": "Bangalore Urban"
}
```

### Pest Detection
```
POST /api/pest/detect
Body: {
  "image": "base64_encoded_image_string",
  "crop_type": "Rice"
}
```

### Mandi Prices
```
GET /api/price/current?commodity=Rice&state=Karnataka&district=Bangalore
GET /api/price/forecast?commodity=Rice&state=Karnataka&days=7
GET /api/price/all-crops?state=Karnataka
```

### Weather Forecast
```
GET /api/weather/forecast?lat=12.9716&lon=77.5946&crop=Rice
```

### Government Schemes
```
GET /api/scheme/check?scheme=all&land_size=2.5&state=Karnataka
```

### Soil Defaults
```
GET /api/soil/defaults?state=Karnataka&district=Bangalore Urban
```

## 🤖 Machine Learning Models

### Models Required (Train and add to `ml/saved/` directory):

1. **Crop Recommendation Model** (`crop_model.pkl`)
   - Algorithm: Random Forest
   - Features: N, P, K, pH, rainfall, temperature, humidity
   - Train on agricultural datasets (Kaggle, ICAR data)

2. **Pest Detection Model** (`pest_model.tflite`)
   - Algorithm: CNN (MobileNet/EfficientNet)
   - Format: TensorFlow Lite
   - Train on plant disease image datasets

3. **Price Forecasting Model** (`price_model.h5`)
   - Algorithm: LSTM
   - Format: Keras/TensorFlow
   - Train on historical mandi price time-series data

**Note**: Models are NOT included. Endpoints return "model not loaded" until trained models are added.

## 💾 Database

### SQLite Database Schema

**Tables:**

1. **farmers** - Farmer registration data
   - id, phone, name, state, district, village, land_size_acres, created_at

2. **query_logs** - API usage analytics
   - id, farmer_id, query_type, query_data, response_status, timestamp

3. **price_cache** - Cached government API responses
   - id, commodity, state, district, market, min_price, modal_price, max_price, arrival_date, cached_at, source

### Cache Fallback Strategy

All government API calls implement cache fallback:
1. Try to fetch from live government API
2. If API fails/unavailable → serve last cached response
3. If no cache exists → return clear error message
4. **Never return fake/hardcoded data**

## 🌐 Government Data Sources

### 1. Mandi Prices
- **Source**: Agmarknet via data.gov.in
- **URL**: https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070
- **Data**: Daily commodity prices, arrivals by market

### 2. Crop Statistics
- **Source**: Ministry of Agriculture via data.gov.in
- **URL**: https://api.data.gov.in/resource/9d9d8c38-5cca-4f85-a6f9-6f7fcb3c53d2
- **Data**: State-wise crop production statistics

### 3. Soil Health
- **Source**: Soil Health Card Portal (soilhealth.dac.gov.in)
- **Data**: District-wise average N-P-K-pH values (pre-loaded from public reports)
- **File**: `data/soil_defaults.json`

### 4. Government Schemes
- **PM-KISAN**: https://pmkisan.gov.in
- **PMFBY**: https://pmfby.gov.in
- **KCC**: https://www.nabard.org
- **Implementation**: Rule-based eligibility from official guidelines

## 🚀 Production Deployment

### Recommended Setup:
- **Server**: Ubuntu 20.04+ / AWS EC2 / Google Cloud
- **WSGI Server**: Gunicorn
- **Reverse Proxy**: Nginx
- **Database**: PostgreSQL (replace SQLite in production)
- **Weather API**: Switch from OpenWeatherMap to IMD API

### Run with Gunicorn:
```bash
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```

## 📝 Development Notes

### Code Quality
- All code is well-commented for viva/presentation
- No hardcoded data - all from government sources or cache
- Proper error handling with clear messages
- RESTful API design

### Testing
- Test each endpoint with and without API keys
- Test cache fallback by disconnecting network
- Test with valid/invalid input data
- Test ML endpoints (will show "model not loaded" until models added)

## 🔐 Security Notes

- Never commit `.env` file (API keys)
- Use environment variables for all secrets
- Validate all user inputs
- Use HTTPS in production
- Keep dependencies updated

## 📞 Support

For government API issues:
- Data.gov.in support: https://data.gov.in/help
- OpenWeatherMap support: https://openweathermap.org/faq

## 📄 License

Educational project for farmer assistance platform.

---

**Team**: Ensure all team members can explain:
1. How government API integration works
2. Cache fallback mechanism
3. ML model integration (structure, even if not trained)
4. Database schema and relationships
5. API endpoint functionality
