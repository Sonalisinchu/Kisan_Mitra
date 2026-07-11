"""
Soil Health Routes
Provides district-wise soil defaults from Soil Health Card portal data
GET /api/soil/defaults - Get default N-P-K-pH values for a district
"""
from flask import Blueprint, request, jsonify
import json
import os

soil_bp = Blueprint('soil', __name__)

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

@soil_bp.route('/defaults', methods=['GET'])
def get_soil_defaults():
    """
    Get default soil parameters for a district
    Based on Soil Health Card portal public data

    Query params:
    - district: district name (required)
    - state: state name (optional, defaults to Karnataka)
    
    Returns district average N-P-K-pH values
    """
    try:
        district = request.args.get('district')
        state = request.args.get('state', 'Karnataka')

        if not district:
            return jsonify({'error': 'Missing required parameter: district'}), 400

        # Try loading from JSON file first
        soil_data_path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'data', 'soil_defaults.json')

        matched = None
        if os.path.exists(soil_data_path):
            with open(soil_data_path, 'r', encoding='utf-8') as f:
                soil_data = json.load(f)

            state_lower = state.lower()
            district_lower = district.lower()

            for entry in soil_data.get('districts', []):
                if entry.get('district', '').lower() == district_lower:
                    # Translate avg_N -> nitrogen format expected by the frontend
                    matched = {
                        'nitrogen':   entry.get('avg_N', 75),
                        'phosphorus': entry.get('avg_P', 35),
                        'potassium':  entry.get('avg_K', 170),
                        'ph':         entry.get('avg_pH', 6.7),
                        'temp':       28,   # Typical Karnataka temp, not in JSON
                        'humidity':   65,
                        'rainfall':   900,
                        'soil_type':  entry.get('soil_type', 'Mixed'),
                        'notes':      entry.get('notes', ''),
                        'state':      entry.get('state', state),
                        'district':   entry.get('district', district),
                    }
                    break

        # Fallback: use our inline dict for districts not in JSON
        if not matched:
            fallback = FALLBACK_SOIL_DEFAULTS.get(district.lower(), DEFAULT_SOIL)
            matched = {**fallback, 'state': state, 'district': district}

        return jsonify({
            'success': True,
            'data': matched,
            'source': 'Soil Health Card Portal / District Average',
            'note': 'These are district-wise average values. For precise recommendations, get a soil test done.'
        }), 200

    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e),
            'message': 'Failed to fetch soil defaults'
        }), 500
