"""
Weather Forecast Routes
Data from OpenWeatherMap (development) / IMD (production)
GET /api/weather/forecast - Get weather forecast with crop advisory
"""
from flask import Blueprint, request, jsonify
from services.weather_service import get_weather_forecast, get_simulated_forecast
import json
from database.db import db
from database.models import QueryLog

weather_bp = Blueprint('weather', __name__)

# District-to-coordinate lookup for the app's supported districts
DISTRICT_COORDS = {
    'belagavi':   {'lat': 15.8497, 'lon': 74.4977, 'name': 'Belagavi'},
    'haveri':     {'lat': 14.7956, 'lon': 75.4016, 'name': 'Haveri'},
    'pune':       {'lat': 18.5204, 'lon': 73.8567, 'name': 'Pune'},
    'nashik':     {'lat': 19.9975, 'lon': 73.7898, 'name': 'Nashik'},
    'mathura':    {'lat': 27.4924, 'lon': 77.6737, 'name': 'Mathura'},
    'patna':      {'lat': 25.5941, 'lon': 85.1376, 'name': 'Patna'},
    'mandya':     {'lat': 12.5218, 'lon': 76.8951, 'name': 'Mandya'},
    'mysuru':     {'lat': 12.2958, 'lon': 76.6394, 'name': 'Mysuru'},
    'bengaluru':  {'lat': 12.9716, 'lon': 77.5946, 'name': 'Bengaluru'},
    'hassan':     {'lat': 13.0073, 'lon': 76.0996, 'name': 'Hassan'},
    'tumakuru':   {'lat': 13.3379, 'lon': 77.1173, 'name': 'Tumakuru'},
    'dharwad':    {'lat': 15.4589, 'lon': 75.0078, 'name': 'Dharwad'},
    'raichur':    {'lat': 16.2120, 'lon': 77.3439, 'name': 'Raichur'},
    'shivamogga': {'lat': 13.9299, 'lon': 75.5681, 'name': 'Shivamogga'},
}

@weather_bp.route('/forecast', methods=['GET'])
def forecast():
    """
    Get weather forecast and crop-specific advisory

    Query params:
    - district: district name (preferred, resolves to lat/lon)
    - lat: latitude (used if district not supplied)
    - lon: longitude (used if district not supplied)
    - crop: crop name (optional)
    """
    try:
        district = request.args.get('district', '').lower()
        lat = request.args.get('lat')
        lon = request.args.get('lon')
        crop = request.args.get('crop', '')

        # Resolve district to coordinates
        if district and district in DISTRICT_COORDS:
            coords = DISTRICT_COORDS[district]
            lat = coords['lat']
            lon = coords['lon']
        elif lat and lon:
            try:
                lat = float(lat)
                lon = float(lon)
            except ValueError:
                return jsonify({'error': 'Invalid lat/lon format'}), 400
        else:
            return jsonify({'error': 'Provide either district or lat/lon parameters'}), 400

        # Get weather forecast from service
        result = get_weather_forecast(lat, lon, crop)

        # If live API fails, fall back to simulated data
        if not result.get('success'):
            result = get_simulated_forecast(district or 'default', crop)

        # Log query
        log = QueryLog(
            query_type='weather',
            query_data=json.dumps({'district': district, 'lat': lat, 'lon': lon, 'crop': crop}),
            response_status='success' if result.get('success') else 'error'
        )
        db.session.add(log)
        db.session.commit()

        if result.get('success'):
            return jsonify(result), 200
        else:
            return jsonify(result), 503

    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e),
            'message': 'Failed to fetch weather forecast'
        }), 500
