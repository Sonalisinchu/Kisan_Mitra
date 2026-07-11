"""
Mandi Price Routes
All data from Government of India Agmarknet API with SQLite cache fallback
GET /api/price/current - Current mandi prices
GET /api/price/forecast - ML price forecast
GET /api/price/all-crops - All available crops for a location
"""
from flask import Blueprint, request, jsonify
from services.mandi_service import get_current_prices, get_available_crops
from ml.price import forecast_price
import json
from database.db import db
from database.models import QueryLog

price_bp = Blueprint('price', __name__)

# District to State mapping helper
DISTRICT_TO_STATE = {
    # ── Karnataka ──────────────────────────────────────────────
    'belagavi': 'Karnataka',
    'belgaum': 'Karnataka',
    'haveri': 'Karnataka',
    'mandya': 'Karnataka',
    'bangalore urban': 'Karnataka',
    'bangalore rural': 'Karnataka',
    'bangalore': 'Karnataka',
    'mysuru': 'Karnataka',
    'hassan': 'Karnataka',
    'tumakuru': 'Karnataka',
    'chitradurga': 'Karnataka',
    'davangere': 'Karnataka',
    'shivamogga': 'Karnataka',
    'bagalkot': 'Karnataka',
    'vijayapura': 'Karnataka',
    'kalaburagi': 'Karnataka',
    'raichur': 'Karnataka',
    'ballari': 'Karnataka',
    'koppal': 'Karnataka',
    'dharwad': 'Karnataka',
    'uttara kannada': 'Karnataka',
    'gadag': 'Karnataka',
    'udupi': 'Karnataka',
    'dakshina kannada': 'Karnataka',
    'chikkamagaluru': 'Karnataka',
    'kodagu': 'Karnataka',
    'chamarajanagar': 'Karnataka',
    'kolar': 'Karnataka',
    'chikkaballapur': 'Karnataka',
    'ramanagara': 'Karnataka',
    'yadgir': 'Karnataka',
    'bidar': 'Karnataka',

    # ── Maharashtra ────────────────────────────────────────────
    'pune': 'Maharashtra',
    'nashik': 'Maharashtra',
    'nagpur': 'Maharashtra',
    'solapur': 'Maharashtra',
    'mumbai': 'Maharashtra',
    'aurangabad': 'Maharashtra',
    'kolhapur': 'Maharashtra',
    'sangli': 'Maharashtra',
    'satara': 'Maharashtra',
    'ahmednagar': 'Maharashtra',

    # ── Uttar Pradesh ──────────────────────────────────────────
    'lucknow': 'Uttar Pradesh',
    'mathura': 'Uttar Pradesh',
    'agra': 'Uttar Pradesh',
    'varanasi': 'Uttar Pradesh',
    'kanpur': 'Uttar Pradesh',
    'allahabad': 'Uttar Pradesh',
    'prayagraj': 'Uttar Pradesh',
    'meerut': 'Uttar Pradesh',
    'bareilly': 'Uttar Pradesh',
    'gorakhpur': 'Uttar Pradesh',

    # ── Bihar ───────────────────────────────────────────────────
    'patna': 'Bihar',
    'muzaffarpur': 'Bihar',
    'gaya': 'Bihar',
    'bhagalpur': 'Bihar',

    # ── Punjab ──────────────────────────────────────────────────
    'ludhiana': 'Punjab',
    'amritsar': 'Punjab',
    'jalandhar': 'Punjab',
    'patiala': 'Punjab',
    'bathinda': 'Punjab',

    # ── Madhya Pradesh ──────────────────────────────────────────
    'indore': 'Madhya Pradesh',
    'bhopal': 'Madhya Pradesh',
    'jabalpur': 'Madhya Pradesh',
    'gwalior': 'Madhya Pradesh',
    'ujjain': 'Madhya Pradesh',

    # ── Rajasthan ──────────────────────────────────────────────
    'jaipur': 'Rajasthan',
    'jodhpur': 'Rajasthan',
    'udaipur': 'Rajasthan',
    'kota': 'Rajasthan',
    'ajmer': 'Rajasthan',
    'alwar': 'Rajasthan',

    # ── Gujarat ────────────────────────────────────────────────
    'ahmedabad': 'Gujarat',
    'rajkot': 'Gujarat',
    'surat': 'Gujarat',
    'vadodara': 'Gujarat',
    'junagadh': 'Gujarat',

    # ── Tamil Nadu ─────────────────────────────────────────────
    'chennai': 'Tamil Nadu',
    'coimbatore': 'Tamil Nadu',
    'madurai': 'Tamil Nadu',
    'salem': 'Tamil Nadu',
    'tiruchirappalli': 'Tamil Nadu',

    # ── Andhra Pradesh ─────────────────────────────────────────
    'guntur': 'Andhra Pradesh',
    'kurnool': 'Andhra Pradesh',
    'visakhapatnam': 'Andhra Pradesh',
    'vijayawada': 'Andhra Pradesh',
    'nellore': 'Andhra Pradesh',

    # ── Telangana ──────────────────────────────────────────────
    'hyderabad': 'Telangana',
    'warangal': 'Telangana',
    'karimnagar': 'Telangana',
    'nizamabad': 'Telangana',

    # ── West Bengal ────────────────────────────────────────────
    'kolkata': 'West Bengal',
    'howrah': 'West Bengal',
    'burdwan': 'West Bengal',
    'siliguri': 'West Bengal',

    # ── Haryana ────────────────────────────────────────────────
    'karnal': 'Haryana',
    'hisar': 'Haryana',
    'panipat': 'Haryana',
    'ambala': 'Haryana',
    'rohtak': 'Haryana',
    'sonipat': 'Haryana',
}


def resolve_state(state, district):
    if state and state.strip():
        return state.strip()
    if not district:
        return 'Karnataka'
    return DISTRICT_TO_STATE.get(district.lower().strip(), 'Karnataka')

@price_bp.route('/current', methods=['GET'])
def current_prices():
    """
    Get current mandi prices from Agmarknet API
    
    Query params:
    - commodity: crop name (required)
    - state: state name (required)
    - district: district name (optional)
    
    Returns live govt data or cached data if API is down
    """
    try:
        commodity = request.args.get('commodity') or request.args.get('crop', '')
        state = request.args.get('state', '')
        district = request.args.get('district', '')
        
        if not commodity:
            return jsonify({'error': 'Missing required parameter: commodity or crop'}), 400
        
        # Resolve state from district if empty
        resolved_state = resolve_state(state, district)
        
        # Get prices from mandi service (handles API + cache)
        result = get_current_prices(commodity, resolved_state, district)
        
        # Log query
        log = QueryLog(
            query_type='price',
            query_data=json.dumps({'commodity': commodity, 'state': resolved_state, 'district': district}),
            response_status=result.get('source', 'unknown')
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
            'status': 'unavailable',
            'message': 'Price data temporarily unavailable. Please try again in a moment.',
            'error_detail': str(e)  # logged but not shown to user
        }), 500

@price_bp.route('/forecast', methods=['GET'])
def price_forecast():
    """
    Get ML-based price forecast for next 7-30 days
    
    Query params:
    - commodity: crop name (required)
    - state: state name (required)
    - days: forecast days (default: 7)
    """
    try:
        commodity = request.args.get('commodity') or request.args.get('crop', '')
        state = request.args.get('state', '')
        district = request.args.get('district', '')
        days = int(request.args.get('days', 7))
        
        if not commodity:
            return jsonify({'error': 'Missing required parameter: commodity or crop'}), 400
        
        # Resolve state from district if empty
        resolved_state = resolve_state(state, district)
        
        # Get forecast from ML model
        result = forecast_price(commodity, resolved_state, days)
        
        # Log query
        log = QueryLog(
            query_type='price_forecast',
            query_data=json.dumps({'commodity': commodity, 'state': resolved_state, 'days': days}),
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
            'status': 'unavailable',
            'message': 'Price data temporarily unavailable. Please try again in a moment.',
            'error_detail': str(e)
        }), 500

@price_bp.route('/all-crops', methods=['GET'])
def all_crops():
    """
    Get list of all available crops for a state/district from govt API
    
    Query params:
    - state: state name (required)
    - district: district name (optional)
    """
    try:
        state = request.args.get('state', '')
        district = request.args.get('district', '')
        
        # Resolve state from district if empty
        resolved_state = resolve_state(state, district)
        
        # Get available crops from mandi service
        result = get_available_crops(resolved_state, district)
        
        if result.get('success'):
            return jsonify(result), 200
        else:
            return jsonify(result), 503
            
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e),
            'message': 'Failed to fetch available crops'
        }), 500
