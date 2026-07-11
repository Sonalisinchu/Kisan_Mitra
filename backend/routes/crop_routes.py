"""
Crop Recommendation Routes
POST /api/crop/recommend - Get AI crop recommendations based on soil and weather
"""
from flask import Blueprint, request, jsonify
from ml.crop import predict_crop
import json
from database.db import db
from database.models import QueryLog

from routes.price_routes import resolve_state

crop_bp = Blueprint('crop', __name__)

def get_district_soil_defaults(district, state='Karnataka'):
    # Fallback soil defaults for districts not in our JSON dataset
    FALLBACK_SOIL_DEFAULTS = {
        'pune':    {'nitrogen': 90,  'phosphorus': 45, 'potassium': 210, 'ph': 7.2, 'temp': 27, 'humidity': 65, 'rainfall': 800,  'soil_type': 'Black Loam'},
        'nashik':  {'nitrogen': 95,  'phosphorus': 48, 'potassium': 220, 'ph': 6.9, 'temp': 26, 'humidity': 60, 'rainfall': 750,  'soil_type': 'Black Loam'},
        'mathura': {'nitrogen': 60,  'phosphorus': 30, 'potassium': 150, 'ph': 8.0, 'temp': 32, 'humidity': 50, 'rainfall': 600,  'soil_type': 'Alluvial'},
        'patna':   {'nitrogen': 80,  'phosphorus': 40, 'potassium': 180, 'ph': 7.0, 'temp': 29, 'humidity': 80, 'rainfall': 1200, 'soil_type': 'Alluvial'},
        'haveri':  {'nitrogen': 78,  'phosphorus': 38, 'potassium': 180, 'ph': 6.5, 'temp': 30, 'humidity': 70, 'rainfall': 950,  'soil_type': 'Black and Red'},
        'belagavi':{'nitrogen': 85,  'phosphorus': 42, 'potassium': 195, 'ph': 6.8, 'temp': 28, 'humidity': 75, 'rainfall': 1100, 'soil_type': 'Black and Red'},
    }
    DEFAULT_SOIL = {'nitrogen': 75, 'phosphorus': 35, 'potassium': 170, 'ph': 6.7, 'temp': 28, 'humidity': 65, 'rainfall': 900, 'soil_type': 'Mixed'}
    
    if not district:
        return DEFAULT_SOIL
        
    import os
    soil_data_path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'data', 'soil_defaults.json')
    if os.path.exists(soil_data_path):
        try:
            with open(soil_data_path, 'r', encoding='utf-8') as f:
                soil_data = json.load(f)
            district_lower = district.lower().strip()
            for entry in soil_data.get('districts', []):
                if entry.get('district', '').lower().strip() == district_lower:
                    return {
                        'nitrogen':   entry.get('avg_N', 75),
                        'phosphorus': entry.get('avg_P', 35),
                        'potassium':  entry.get('avg_K', 170),
                        'ph':         entry.get('avg_pH', 6.7),
                        'temp':       28,
                        'humidity':   65,
                        'rainfall':   900
                    }
        except Exception:
            pass
            
    fallback = FALLBACK_SOIL_DEFAULTS.get(district.lower().strip(), DEFAULT_SOIL)
    return {
        'nitrogen': fallback.get('nitrogen', 75),
        'phosphorus': fallback.get('phosphorus', 35),
        'potassium': fallback.get('potassium', 170),
        'ph': fallback.get('ph', 6.7),
        'temp': fallback.get('temp', 28),
        'humidity': fallback.get('humidity', 65),
        'rainfall': fallback.get('rainfall', 900)
    }

@crop_bp.route('/recommend', methods=['GET', 'POST'])
def recommend_crop():
    """
    Recommend best crops based on soil parameters and location
    
    Supports GET (with query parameters) and POST (with JSON body)
    """
    try:
        if request.method == 'GET':
            # Map frontend lowercase parameters to expected uppercase model keys
            data = {
                'N': request.args.get('nitrogen'),
                'P': request.args.get('phosphorus'),
                'K': request.args.get('potassium'),
                'pH': request.args.get('ph'),
                'rainfall': request.args.get('rainfall'),
                'temperature': request.args.get('temp'),
                'humidity': request.args.get('humidity'),
                'state': request.args.get('state', ''),
                'district': request.args.get('district', '')
            }
            # Convert expected numeric parameters to floats
            for field in ['N', 'P', 'K', 'pH', 'rainfall', 'temperature', 'humidity']:
                if data[field] is not None:
                    try:
                        data[field] = float(data[field])
                    except ValueError:
                        return jsonify({'error': f'Invalid format for parameter {field}'}), 400
        else:
            data = request.get_json() or {}
        
        # Auto-fill missing required fields using district defaults
        if (data.get('N') is None or data.get('P') is None or data.get('K') is None or
            data.get('pH') is None or data.get('rainfall') is None or data.get('temperature') is None or
            data.get('humidity') is None):
            
            district = data.get('district') or request.args.get('district') or ''
            state = data.get('state') or request.args.get('state') or ''
            
            # Try to resolve state if empty
            resolved_state = resolve_state(state, district)
            
            if district:
                defaults = get_district_soil_defaults(district, resolved_state)
                # Map them back into data
                if data.get('N') is None: data['N'] = defaults['nitrogen']
                if data.get('P') is None: data['P'] = defaults['phosphorus']
                if data.get('K') is None: data['K'] = defaults['potassium']
                if data.get('pH') is None: data['pH'] = defaults['ph']
                if data.get('temperature') is None: data['temperature'] = defaults['temp']
                if data.get('humidity') is None: data['humidity'] = defaults['humidity']
                if data.get('rainfall') is None: data['rainfall'] = defaults['rainfall']
        
        # Validate required fields
        required_fields = ['N', 'P', 'K', 'pH', 'rainfall', 'temperature', 'humidity']
        for field in required_fields:
            if data.get(field) is None:
                return jsonify({'error': f'Missing required field: {field}'}), 400
        
        # Get crop prediction from ML model
        result = predict_crop(data)
        
        # Log query
        log = QueryLog(
            query_type='crop',
            query_data=json.dumps(data),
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
            'message': 'Failed to process crop recommendation'
        }), 500
