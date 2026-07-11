"""
Weather Service
Fetches weather data from OpenWeatherMap (development) / IMD (production)
Provides crop-specific advisory based on forecast
"""
import requests
from config import Config
from datetime import datetime

def get_weather_forecast(lat, lon, crop=''):
    """
    Get 5-day weather forecast with crop advisory
    
    Returns:
    {
        'success': bool,
        'forecast': [...],
        'advisory': str,
        'source': str
    }
    """
    try:
        # Check if API key is configured
        if Config.OPENWEATHER_KEY == 'your_key_here':
            return {
                'success': False,
                'message': 'Weather API key not configured. Please add OPENWEATHER_KEY to .env file.',
                'note': 'For production, integrate with IMD (India Meteorological Department) API'
            }
        
        # Call OpenWeatherMap API
        params = {
            'lat': lat,
            'lon': lon,
            'appid': Config.OPENWEATHER_KEY,
            'units': 'metric'  # Celsius
        }
        
        response = requests.get(Config.WEATHER_API_URL, params=params, timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            forecast_list = data.get('list', [])
            
            # Process forecast data
            processed_forecast = []
            for item in forecast_list[:8]:  # Next 24 hours (3-hour intervals)
                processed_forecast.append({
                    'datetime': item['dt_txt'],
                    'temperature': item['main']['temp'],
                    'feels_like': item['main']['feels_like'],
                    'humidity': item['main']['humidity'],
                    'weather': item['weather'][0]['description'],
                    'rain_probability': item.get('pop', 0) * 100,  # Probability of precipitation
                    'wind_speed': item['wind']['speed']
                })
            
            # Generate crop-specific advisory
            advisory = _generate_advisory(processed_forecast, crop)
            
            return {
                'success': True,
                'forecast': processed_forecast,
                'advisory': advisory,
                'location': data.get('city', {}),
                'source': 'OpenWeatherMap',
                'note': 'Production version will use IMD (India Meteorological Department) API',
                'timestamp': datetime.utcnow().isoformat()
            }
        else:
            return {
                'success': False,
                'message': f'Weather API returned status {response.status_code}',
                'error': 'Unable to fetch weather data. Please try again later.'
            }
            
    except requests.exceptions.RequestException as e:
        return {
            'success': False,
            'message': 'Weather API connection failed',
            'error': str(e)
        }
    except Exception as e:
        return {
            'success': False,
            'message': 'Failed to process weather data',
            'error': str(e)
        }

def _generate_advisory(forecast, crop):
    """
    Generate crop-specific farming advisory based on weather forecast
    """
    if not forecast:
        return "Weather data unavailable."
    
    # Calculate averages
    avg_temp = sum(f['temperature'] for f in forecast) / len(forecast)
    avg_humidity = sum(f['humidity'] for f in forecast) / len(forecast)
    rain_prob = max(f['rain_probability'] for f in forecast)
    
    advisory = []
    
    # Temperature advisory
    if avg_temp > 35:
        advisory.append("High temperature expected. Ensure adequate irrigation.")
        if crop.lower() in ['wheat', 'potato', 'peas']:
            advisory.append(f"⚠️ {crop} is sensitive to heat stress. Consider evening irrigation.")
    elif avg_temp < 10:
        advisory.append("Low temperature expected. Protect sensitive crops from frost.")
    
    # Rainfall advisory
    if rain_prob > 70:
        advisory.append(f"High chance of rain ({rain_prob:.0f}%). Delay pesticide/fertilizer application.")
        advisory.append("Ensure proper drainage to prevent waterlogging.")
    elif rain_prob > 40:
        advisory.append(f"Moderate rain chance ({rain_prob:.0f}%). Plan field activities accordingly.")
    else:
        advisory.append("Low rainfall expected. Schedule irrigation if needed.")
    
    # Humidity advisory
    if avg_humidity > 80:
        advisory.append("High humidity - increased risk of fungal diseases. Monitor crops closely.")
        if crop:
            advisory.append(f"Consider preventive fungicide application for {crop}.")
    
    # Crop-specific advice
    if crop:
        crop_advice = _get_crop_specific_advice(crop, avg_temp, rain_prob)
        if crop_advice:
            advisory.append(crop_advice)
    
    return " | ".join(advisory) if advisory else "Weather conditions are favorable for farming activities."

def _get_crop_specific_advice(crop, temp, rain_prob):
    """Crop-specific weather advice"""
    crop_lower = crop.lower()
    
    # Rice
    if crop_lower in ['rice', 'paddy']:
        if rain_prob < 30 and temp > 30:
            return "Rice: Maintain water level in fields. High temperature may increase water requirements."
        if rain_prob > 60:
            return "Rice: Good conditions for paddy. Ensure fields are ready for water retention."
    
    # Cotton
    elif crop_lower == 'cotton':
        if temp > 35:
            return "Cotton: High temperature favorable for growth. Monitor for pests."
        if rain_prob > 70:
            return "Cotton: Excessive rain may affect flowering. Ensure drainage."
    
    # Wheat
    elif crop_lower == 'wheat':
        if temp > 30:
            return "Wheat: High temperature may reduce yield. Consider light irrigation."
        if rain_prob > 50:
            return "Wheat: Rain during grain filling stage - monitor for diseases."
    
    # Sugarcane
    elif crop_lower == 'sugarcane':
        if temp < 20:
            return "Sugarcane: Low temperature may slow growth. Growth optimal above 25°C."
    
    return None


# ---------------------------------------------------------------------------
# Simulated fallback  (used when API key is missing / API is down)
# ---------------------------------------------------------------------------

_SIM_WEATHER = {
    'belagavi':   {'temp': 28, 'humidity': 75, 'rainProb': 80, 'wind': 14, 'advice': 'High rain probability. Postpone pesticide spray. Clear drainage channels.'},
    'haveri':     {'temp': 31, 'humidity': 68, 'rainProb': 20, 'wind': 12, 'advice': 'Moderate humidity. Good for applying organic fertilizers.'},
    'pune':       {'temp': 29, 'humidity': 62, 'rainProb': 15, 'wind': 10, 'advice': 'Dry clear weather. Excellent time for harvesting.'},
    'nashik':     {'temp': 28, 'humidity': 58, 'rainProb': 10, 'wind': 11, 'advice': 'Optimal conditions. Pruning and fruit thinning can be carried out safely.'},
    'mathura':    {'temp': 36, 'humidity': 45, 'rainProb':  5, 'wind': 15, 'advice': 'Extreme heat. Water crops early morning or late evening to prevent heat shock.'},
    'patna':      {'temp': 30, 'humidity': 82, 'rainProb': 90, 'wind': 18, 'advice': 'Heavy showers predicted. Store harvested crops in covered spaces immediately.'},
    'mandya':     {'temp': 27, 'humidity': 72, 'rainProb': 45, 'wind':  9, 'advice': 'Moderate rain chance. Plan field activities accordingly.'},
    'mysuru':     {'temp': 26, 'humidity': 70, 'rainProb': 55, 'wind': 10, 'advice': 'Weather conditions are favorable for farming activities.'},
    'bengaluru':  {'temp': 25, 'humidity': 65, 'rainProb': 60, 'wind': 11, 'advice': 'Moderate rain chance. Plan field activities accordingly.'},
    'hassan':     {'temp': 24, 'humidity': 78, 'rainProb': 70, 'wind':  8, 'advice': 'High humidity - increased risk of fungal diseases. Monitor crops closely.'},
    'tumakuru':   {'temp': 30, 'humidity': 55, 'rainProb': 25, 'wind': 13, 'advice': 'Good day for spraying crops.'},
    'dharwad':    {'temp': 29, 'humidity': 73, 'rainProb': 65, 'wind': 12, 'advice': 'High rain probability. Postpone pesticide spray. Clear drainage channels.'},
    'raichur':    {'temp': 34, 'humidity': 48, 'rainProb': 10, 'wind': 16, 'advice': 'High temperature expected. Ensure adequate irrigation.'},
    'shivamogga': {'temp': 26, 'humidity': 80, 'rainProb': 75, 'wind':  7, 'advice': 'High humidity - increased risk of fungal diseases. Monitor crops closely.'},
    'default':    {'temp': 29, 'humidity': 65, 'rainProb': 30, 'wind': 12, 'advice': 'Normal dry conditions. Keep soil moisture at regular levels.'},
}

import random as _random

def get_simulated_forecast(district='default', crop=''):
    """
    Return a simulated 7-day weather forecast when the live API is unavailable.
    Produces the same response envelope as get_weather_forecast() on success.
    """
    key = district.lower() if district else 'default'
    d = _SIM_WEATHER.get(key, _SIM_WEATHER['default'])

    days   = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    states = ['Sunny', 'Cloudy', 'Rainy', 'Stormy']

    forecast = []
    for i in range(7):
        state = _random.choice(states)
        rain = _random.randint(60, 95) if state in ('Rainy', 'Stormy') else _random.randint(0, 25)
        forecast.append({
            'datetime':        f'Day {i+1}',
            'temperature':     d['temp'] + _random.randint(-2, 3),
            'feels_like':      d['temp'] + _random.randint(-3, 2),
            'humidity':        d['humidity'],
            'weather':         state,
            'rain_probability': rain,
            'wind_speed':      d['wind'],
        })

    advisory = d['advice']
    if crop:
        advisory += f' | Monitor {crop} closely during this period.'

    return {
        'success':   True,
        'forecast':  forecast,
        'advisory':  advisory,
        'source':    'Simulated (API key not configured)',
        'timestamp': datetime.utcnow().isoformat(),
    }

