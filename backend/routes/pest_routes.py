"""
Pest Detection Routes
POST /api/pest/detect - Detect pest/disease from leaf image
GET  /api/pest/detect - Simulated detection (no image, for frontend demo)
"""
from flask import Blueprint, request, jsonify
from ml.pest import detect_pest
import json
import base64
from database.db import db
from database.models import QueryLog

pest_bp = Blueprint('pest', __name__)

@pest_bp.route('/detect', methods=['GET', 'POST'])
def detect():
    """
    Detect pest or disease from leaf image.
    GET  → runs simulated detection (no image needed)
    POST → expects base64 image in JSON body
    """
    try:
        crop_type = None

        if request.method == 'GET':
            # Simulated detection — pass None image_data to trigger fallback
            crop_type = request.args.get('crop_type')
            result = detect_pest(None, crop_type)
        else:
            data = request.get_json()
            if not data or 'image' not in data:
                return jsonify({'error': 'Missing required field: image'}), 400

            try:
                image_data = base64.b64decode(data['image'])
            except Exception:
                return jsonify({'error': 'Invalid base64 image data'}), 400

            crop_type = data.get('crop_type')
            result = detect_pest(image_data, crop_type)

        # Log query
        log = QueryLog(
            query_type='pest',
            query_data=json.dumps({'crop_type': crop_type, 'method': request.method}),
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
            'message': 'Failed to process pest detection'
        }), 500
