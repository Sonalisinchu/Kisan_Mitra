"""
KisanMitra Backend - Flask Application Entry Point
AI-powered platform for Indian farmers
"""
from flask import Flask, jsonify, request, Response
import requests as http_requests
from flask_cors import CORS
from config import Config
from database.db import db, init_db

def create_app():
    """Application factory pattern"""
    app = Flask(__name__)
    app.config.from_object(Config)
    
    # Enable CORS for frontend communication
    CORS(app, origins=Config.CORS_ORIGINS)
    
    # Initialize database
    db.init_app(app)
    
    # Register blueprints
    from routes.crop_routes import crop_bp
    from routes.pest_routes import pest_bp
    from routes.price_routes import price_bp
    from routes.weather_routes import weather_bp
    from routes.scheme_routes import scheme_bp
    from routes.soil_routes import soil_bp
    
    app.register_blueprint(crop_bp, url_prefix='/api/crop')
    app.register_blueprint(pest_bp, url_prefix='/api/pest')
    app.register_blueprint(price_bp, url_prefix='/api/price')
    app.register_blueprint(weather_bp, url_prefix='/api/weather')
    app.register_blueprint(scheme_bp, url_prefix='/api/scheme')
    app.register_blueprint(soil_bp, url_prefix='/api/soil')
    
    # Root endpoint to prevent 404
    @app.route('/')
    def index():
        return jsonify({
            'message': 'Welcome to KisanMitra Backend API. Access /health to check status.',
            'endpoints': ['/api/crop', '/api/pest', '/api/price', '/api/weather', '/api/scheme', '/api/soil']
        })
        
    # Health check endpoint
    @app.route('/health')
    def health():
        return jsonify({
            'status': 'healthy',
            'service': 'KisanMitra Backend',
            'version': '1.0.0'
        })

    # Google TTS proxy using gTTS — proper Google TTS with Kannada/Hindi support
    @app.route('/api/tts')
    def tts_proxy():
        import io
        from gtts import gTTS
        text = request.args.get('text', '').strip()
        lang = request.args.get('lang', 'en')
        if not text:
            return jsonify({'error': 'No text provided'}), 400
        text = text[:500]
        # Map language codes: kn=Kannada, hi=Hindi, en=English
        lang_map = {'kn': 'kn', 'hi': 'hi', 'en': 'en', 'en-IN': 'en'}
        tts_lang = lang_map.get(lang, 'en')
        try:
            tts = gTTS(text=text, lang=tts_lang, slow=False)
            mp3_fp = io.BytesIO()
            tts.write_to_fp(mp3_fp)
            mp3_fp.seek(0)
            return Response(
                mp3_fp.getvalue(),
                mimetype='audio/mpeg',
                headers={'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-cache'}
            )
        except Exception as e:
            print(f'[TTS] gTTS error: {e}')
            return jsonify({'error': str(e)}), 500

    # Create database tables
    with app.app_context():
        init_db()
        _seed_price_cache()
    
    return app


def _seed_price_cache():
    """Populate initial mandi price data. Ensures all default crops exist in cache."""
    from database.models import PriceCache
    from datetime import datetime

    SEED = [
        # ── Karnataka ──────────────────────────────────────────────
        ('Wheat',      'Karnataka', 'Belagavi',  'Belagavi APMC',  2300, 2450, 2550),
        ('Wheat',      'Karnataka', 'Haveri',    'Haveri APMC',    2280, 2410, 2500),
        ('Rice',       'Karnataka', 'Belagavi',  'Belagavi APMC',  3000, 3200, 3350),
        ('Rice',       'Karnataka', 'Mandya',    'Mandya APMC',    3100, 3300, 3500),
        ('Cotton',     'Karnataka', 'Belagavi',  'Belagavi APMC',  6500, 6800, 7000),
        ('Cotton',     'Karnataka', 'Haveri',    'Haveri APMC',    6600, 6900, 7100),
        ('Tomato',     'Karnataka', 'Mandya',    'Mandya APMC',    1800, 2300, 2600),
        ('Maize',      'Karnataka', 'Haveri',    'Haveri APMC',    1900, 2100, 2250),
        ('Jowar',      'Karnataka', 'Belagavi',  'Belagavi APMC',  2700, 2900, 3050),
        ('Onion',      'Karnataka', 'Haveri',    'Haveri APMC',    1600, 1900, 2200),
        ('Groundnut',  'Karnataka', 'Belagavi',  'Belagavi APMC',  5200, 5500, 5800),
        ('Soybean',    'Karnataka', 'Belagavi',  'Belagavi APMC',  4100, 4400, 4650),
        ('Potato',     'Karnataka', 'Belagavi',  'Belagavi APMC',  1250, 1400, 1550),
        ('Sugarcane',  'Karnataka', 'Mandya',    'Mandya APMC',    3100, 3350, 3500),
        ('Bajra',      'Karnataka', 'Haveri',    'Haveri APMC',    2100, 2300, 2450),

        # ── Maharashtra ────────────────────────────────────────────
        ('Wheat',      'Maharashtra', 'Pune',    'Pune APMC',      2400, 2550, 2650),
        ('Rice',       'Maharashtra', 'Pune',    'Pune APMC',      3200, 3400, 3550),
        ('Tomato',     'Maharashtra', 'Nashik',  'Nashik APMC',    1700, 2200, 2500),
        ('Tomato',     'Maharashtra', 'Pune',    'Pune APMC',      1600, 2100, 2400),
        ('Onion',      'Maharashtra', 'Nashik',  'Nashik APMC',    1400, 1750, 2100),
        ('Onion',      'Maharashtra', 'Pune',    'Pune APMC',      1500, 1800, 2050),
        ('Cotton',     'Maharashtra', 'Nagpur',  'Nagpur APMC',    6400, 6750, 7000),
        ('Soybean',    'Maharashtra', 'Nagpur',  'Nagpur APMC',    4200, 4500, 4700),
        ('Soybean',    'Maharashtra', 'Pune',    'Pune APMC',      4100, 4350, 4600),
        ('Sugarcane',  'Maharashtra', 'Solapur', 'Solapur APMC',   3000, 3250, 3400),
        ('Jowar',      'Maharashtra', 'Solapur', 'Solapur APMC',   2800, 3000, 3150),
        ('Groundnut',  'Maharashtra', 'Nashik',  'Nashik APMC',    5100, 5400, 5700),
        ('Potato',     'Maharashtra', 'Pune',    'Pune APMC',      1300, 1450, 1600),
        ('Maize',      'Maharashtra', 'Nashik',  'Nashik APMC',    1850, 2050, 2200),
        ('Bajra',      'Maharashtra', 'Pune',    'Pune APMC',      2000, 2200, 2350),
        ('Wheat',      'Maharashtra', 'Nashik',  'Nashik APMC',    2350, 2500, 2600),
        ('Rice',       'Maharashtra', 'Nagpur',  'Nagpur APMC',    3150, 3350, 3500),

        # ── Uttar Pradesh ──────────────────────────────────────────
        ('Wheat',      'Uttar Pradesh', 'Lucknow',  'Lucknow APMC',  2350, 2500, 2600),
        ('Wheat',      'Uttar Pradesh', 'Mathura',  'Mathura APMC',  2300, 2480, 2580),
        ('Wheat',      'Uttar Pradesh', 'Agra',     'Agra APMC',     2320, 2490, 2590),
        ('Rice',       'Uttar Pradesh', 'Lucknow',  'Lucknow APMC',  3100, 3300, 3450),
        ('Rice',       'Uttar Pradesh', 'Varanasi', 'Varanasi APMC', 3050, 3250, 3400),
        ('Potato',     'Uttar Pradesh', 'Agra',     'Agra APMC',     1100, 1300, 1450),
        ('Potato',     'Uttar Pradesh', 'Lucknow',  'Lucknow APMC',  1150, 1350, 1500),
        ('Sugarcane',  'Uttar Pradesh', 'Lucknow',  'Lucknow APMC',  3200, 3450, 3600),
        ('Onion',      'Uttar Pradesh', 'Mathura',  'Mathura APMC',  1350, 1650, 1950),
        ('Tomato',     'Uttar Pradesh', 'Lucknow',  'Lucknow APMC',  1500, 1900, 2200),
        ('Maize',      'Uttar Pradesh', 'Varanasi', 'Varanasi APMC', 1800, 2000, 2150),
        ('Bajra',      'Uttar Pradesh', 'Agra',     'Agra APMC',     1950, 2150, 2300),

        # ── Bihar ───────────────────────────────────────────────────
        ('Rice',       'Bihar', 'Patna',       'Patna APMC',       2850, 3050, 3200),
        ('Potato',     'Bihar', 'Patna',       'Patna APMC',       1200, 1350, 1500),
        ('Wheat',      'Bihar', 'Patna',       'Patna APMC',       2250, 2400, 2550),
        ('Wheat',      'Bihar', 'Muzaffarpur', 'Muzaffarpur APMC', 2200, 2380, 2500),
        ('Maize',      'Bihar', 'Muzaffarpur', 'Muzaffarpur APMC', 1750, 1950, 2100),
        ('Onion',      'Bihar', 'Patna',       'Patna APMC',       1500, 1800, 2100),
        ('Tomato',     'Bihar', 'Patna',       'Patna APMC',       1400, 1800, 2100),
        ('Rice',       'Bihar', 'Muzaffarpur', 'Muzaffarpur APMC', 2900, 3100, 3250),

        # ── Punjab ──────────────────────────────────────────────────
        ('Wheat',      'Punjab', 'Ludhiana',  'Ludhiana APMC',  2400, 2550, 2700),
        ('Wheat',      'Punjab', 'Amritsar',  'Amritsar APMC',  2380, 2530, 2680),
        ('Rice',       'Punjab', 'Ludhiana',  'Ludhiana APMC',  3200, 3400, 3600),
        ('Rice',       'Punjab', 'Amritsar',  'Amritsar APMC',  3150, 3380, 3550),
        ('Cotton',     'Punjab', 'Ludhiana',  'Ludhiana APMC',  6700, 7000, 7200),
        ('Potato',     'Punjab', 'Ludhiana',  'Ludhiana APMC',  1100, 1250, 1400),
        ('Maize',      'Punjab', 'Ludhiana',  'Ludhiana APMC',  1900, 2100, 2300),
        ('Sugarcane',  'Punjab', 'Ludhiana',  'Ludhiana APMC',  3300, 3500, 3700),

        # ── Madhya Pradesh ──────────────────────────────────────────
        ('Wheat',      'Madhya Pradesh', 'Indore',  'Indore APMC',  2350, 2500, 2650),
        ('Wheat',      'Madhya Pradesh', 'Bhopal',  'Bhopal APMC',  2300, 2470, 2600),
        ('Soybean',    'Madhya Pradesh', 'Indore',  'Indore APMC',  4300, 4600, 4850),
        ('Soybean',    'Madhya Pradesh', 'Bhopal',  'Bhopal APMC',  4250, 4550, 4800),
        ('Cotton',     'Madhya Pradesh', 'Indore',  'Indore APMC',  6500, 6850, 7050),
        ('Onion',      'Madhya Pradesh', 'Indore',  'Indore APMC',  1400, 1700, 2000),
        ('Rice',       'Madhya Pradesh', 'Bhopal',  'Bhopal APMC',  3000, 3200, 3400),
        ('Maize',      'Madhya Pradesh', 'Indore',  'Indore APMC',  1850, 2050, 2200),
        ('Jowar',      'Madhya Pradesh', 'Indore',  'Indore APMC',  2600, 2800, 2950),

        # ── Rajasthan ──────────────────────────────────────────────
        ('Wheat',      'Rajasthan', 'Jaipur',   'Jaipur APMC',   2300, 2480, 2600),
        ('Wheat',      'Rajasthan', 'Jodhpur',  'Jodhpur APMC',  2280, 2450, 2580),
        ('Bajra',      'Rajasthan', 'Jaipur',   'Jaipur APMC',   2100, 2300, 2500),
        ('Bajra',      'Rajasthan', 'Jodhpur',  'Jodhpur APMC',  2050, 2250, 2450),
        ('Groundnut',  'Rajasthan', 'Jaipur',   'Jaipur APMC',   5000, 5300, 5600),
        ('Maize',      'Rajasthan', 'Jaipur',   'Jaipur APMC',   1800, 2000, 2150),
        ('Onion',      'Rajasthan', 'Jaipur',   'Jaipur APMC',   1350, 1650, 1950),
        ('Tomato',     'Rajasthan', 'Jaipur',   'Jaipur APMC',   1500, 1900, 2200),

        # ── Gujarat ────────────────────────────────────────────────
        ('Cotton',     'Gujarat', 'Ahmedabad', 'Ahmedabad APMC', 6600, 6900, 7100),
        ('Cotton',     'Gujarat', 'Rajkot',    'Rajkot APMC',    6550, 6850, 7050),
        ('Groundnut',  'Gujarat', 'Rajkot',    'Rajkot APMC',    5100, 5400, 5700),
        ('Wheat',      'Gujarat', 'Ahmedabad', 'Ahmedabad APMC', 2350, 2500, 2650),
        ('Onion',      'Gujarat', 'Ahmedabad', 'Ahmedabad APMC', 1400, 1700, 2000),
        ('Rice',       'Gujarat', 'Ahmedabad', 'Ahmedabad APMC', 3100, 3300, 3500),
        ('Bajra',      'Gujarat', 'Rajkot',    'Rajkot APMC',    2050, 2250, 2400),

        # ── Tamil Nadu ─────────────────────────────────────────────
        ('Rice',       'Tamil Nadu', 'Chennai',    'Chennai APMC',    3200, 3450, 3600),
        ('Rice',       'Tamil Nadu', 'Coimbatore', 'Coimbatore APMC', 3150, 3400, 3550),
        ('Sugarcane',  'Tamil Nadu', 'Coimbatore', 'Coimbatore APMC', 3200, 3400, 3600),
        ('Tomato',     'Tamil Nadu', 'Chennai',    'Chennai APMC',    1600, 2000, 2300),
        ('Onion',      'Tamil Nadu', 'Chennai',    'Chennai APMC',    1500, 1800, 2100),
        ('Groundnut',  'Tamil Nadu', 'Coimbatore', 'Coimbatore APMC', 5200, 5500, 5800),
        ('Cotton',     'Tamil Nadu', 'Coimbatore', 'Coimbatore APMC', 6500, 6800, 7000),
        ('Maize',      'Tamil Nadu', 'Coimbatore', 'Coimbatore APMC', 1850, 2050, 2200),

        # ── Andhra Pradesh ─────────────────────────────────────────
        ('Rice',       'Andhra Pradesh', 'Guntur',  'Guntur APMC',  3100, 3300, 3500),
        ('Rice',       'Andhra Pradesh', 'Kurnool', 'Kurnool APMC', 3050, 3250, 3400),
        ('Cotton',     'Andhra Pradesh', 'Guntur',  'Guntur APMC',  6600, 6900, 7100),
        ('Groundnut',  'Andhra Pradesh', 'Kurnool', 'Kurnool APMC', 5100, 5400, 5700),
        ('Tomato',     'Andhra Pradesh', 'Guntur',  'Guntur APMC',  1500, 1900, 2200),
        ('Onion',      'Andhra Pradesh', 'Kurnool', 'Kurnool APMC', 1400, 1700, 2000),
        ('Jowar',      'Andhra Pradesh', 'Kurnool', 'Kurnool APMC', 2700, 2900, 3050),

        # ── Telangana ──────────────────────────────────────────────
        ('Rice',       'Telangana', 'Hyderabad', 'Hyderabad APMC', 3150, 3350, 3500),
        ('Cotton',     'Telangana', 'Hyderabad', 'Hyderabad APMC', 6550, 6850, 7050),
        ('Maize',      'Telangana', 'Hyderabad', 'Hyderabad APMC', 1900, 2100, 2250),
        ('Tomato',     'Telangana', 'Hyderabad', 'Hyderabad APMC', 1550, 1950, 2250),
        ('Onion',      'Telangana', 'Hyderabad', 'Hyderabad APMC', 1450, 1750, 2050),
        ('Soybean',    'Telangana', 'Hyderabad', 'Hyderabad APMC', 4200, 4500, 4700),

        # ── West Bengal ────────────────────────────────────────────
        ('Rice',       'West Bengal', 'Kolkata', 'Kolkata APMC', 3100, 3300, 3450),
        ('Potato',     'West Bengal', 'Kolkata', 'Kolkata APMC', 1150, 1300, 1450),
        ('Onion',      'West Bengal', 'Kolkata', 'Kolkata APMC', 1500, 1800, 2100),
        ('Tomato',     'West Bengal', 'Kolkata', 'Kolkata APMC', 1600, 2000, 2300),
        ('Wheat',      'West Bengal', 'Kolkata', 'Kolkata APMC', 2350, 2500, 2650),

        # ── Haryana ────────────────────────────────────────────────
        ('Wheat',      'Haryana', 'Karnal', 'Karnal APMC', 2400, 2550, 2700),
        ('Wheat',      'Haryana', 'Hisar',  'Hisar APMC',  2380, 2530, 2680),
        ('Rice',       'Haryana', 'Karnal', 'Karnal APMC', 3200, 3400, 3600),
        ('Cotton',     'Haryana', 'Hisar',  'Hisar APMC',  6600, 6900, 7100),
        ('Bajra',      'Haryana', 'Hisar',  'Hisar APMC',  2050, 2250, 2400),
        ('Sugarcane',  'Haryana', 'Karnal', 'Karnal APMC', 3300, 3500, 3700),
        ('Maize',      'Haryana', 'Karnal', 'Karnal APMC', 1900, 2100, 2250),
    ]

    added = 0
    for commodity, state, district, market, min_p, modal_p, max_p in SEED:
        existing = PriceCache.query.filter_by(
            commodity=commodity,
            state=state,
            district=district,
            market=market
        ).first()
        
        if not existing:
            entry = PriceCache(
                commodity=commodity, state=state, district=district, market=market,
                min_price=min_p, modal_price=modal_p, max_price=max_p,
                arrival_date=datetime.utcnow().strftime('%Y-%m-%d'), source='seed'
            )
            db.session.add(entry)
            added += 1

    if added > 0:
        db.session.commit()
        print(f"Seeded {added} new price cache entries")

if __name__ == '__main__':
    app = create_app()
    app.run(host='0.0.0.0', port=5000, debug=Config.DEBUG)
