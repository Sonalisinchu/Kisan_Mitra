"""
Government Scheme Routes
Rule-based eligibility checking for PM-KISAN, PMFBY, KCC
GET /api/scheme/check - Check eligibility for government schemes
"""
from flask import Blueprint, request, jsonify
from services.scheme_service import check_scheme_eligibility
import json
from database.db import db
from database.models import QueryLog

scheme_bp = Blueprint('scheme', __name__)

@scheme_bp.route('/check', methods=['GET'])
def check_eligibility():
    """
    Check eligibility for government schemes
    
    Query params:
    - scheme: scheme name (pm-kisan, pmfby, kcc, or 'all')
    - land_size: land size in acres (required)
    - annual_income: annual income in INR (optional)
    - state: state name (required for PMFBY state-specific rules)
    - crop: crop type (optional for PMFBY)
    
    Returns eligibility status and official application links
    """
    try:
        scheme = request.args.get('scheme', 'all')
        # Accept both 'land_size' (standard) and 'acres' (frontend param name)
        land_size = request.args.get('land_size') or request.args.get('acres')
        annual_income = request.args.get('annual_income')
        state = request.args.get('state', '')
        crop = request.args.get('crop', '')
        # Frontend sends 'category'; map it to scheme if 'scheme' not specified
        category = request.args.get('category', '')

        if not land_size:
            return jsonify({'error': 'Missing required parameter: land_size or acres'}), 400

        try:
            land_size = float(land_size)
            annual_income = float(annual_income) if annual_income else None
        except ValueError:
            return jsonify({'error': 'Invalid number format for land_size or annual_income'}), 400
        
        # Check eligibility using rule-based service
        result = check_scheme_eligibility(
            scheme=scheme,
            land_size=land_size,
            annual_income=annual_income,
            state=state,
            crop=crop
        )
        
        # Log query
        log = QueryLog(
            query_type='scheme',
            query_data=json.dumps({
                'scheme': scheme,
                'land_size': land_size,
                'state': state
            }),
            response_status='success'
        )
        db.session.add(log)
        db.session.commit()
        
        return jsonify(result), 200
            
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e),
            'message': 'Failed to check scheme eligibility'
        }), 500
