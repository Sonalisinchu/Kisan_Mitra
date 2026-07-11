"""
Mandi Price Service
Fetches data from Agmarknet via data.gov.in API
Implements SQLite cache fallback when API is unavailable
"""
import requests
from datetime import datetime, timedelta
from config import Config
from database.db import db
from database.models import PriceCache

def get_current_prices(commodity, state, district=''):
    """
    Get current mandi prices from Agmarknet API
    Falls back to cached data if API is down
    
    Returns:
    {
        'success': bool,
        'data': [...],
        'source': 'live' or 'cached',
        'message': str
    }
    """
    try:
        # Check if API key is configured
        if Config.DATA_GOV_API_KEY == 'your_key_here':
            return _get_cached_prices(commodity, state, district, 'API key not configured')
        
        # Build API request
        params = {
            'api-key': Config.DATA_GOV_API_KEY,
            'format': 'json',
            'filters[commodity]': commodity,
            'filters[state]': state,
            'limit': 50
        }
        
        if district:
            params['filters[district]'] = district
        
        # Call Government API
        response = requests.get(Config.MANDI_API_URL, params=params, timeout=10)
        
        if response.status_code == 200:
            api_data = response.json()
            records = api_data.get('records', [])
            
            if not records:
                return _get_cached_prices(commodity, state, district, 'No data available from govt API')
            
            # Cache the fresh data
            _cache_prices(records)
            
            return {
                'success': True,
                'data': records,
                'source': 'live',
                'message': 'Data fetched from Agmarknet (data.gov.in)',
                'timestamp': datetime.utcnow().isoformat()
            }
        else:
            return _get_cached_prices(commodity, state, district, f'API returned status {response.status_code}')
            
    except requests.exceptions.RequestException as e:
        return _get_cached_prices(commodity, state, district, f'API connection failed: {str(e)}')
    except Exception as e:
        return _get_cached_prices(commodity, state, district, f'Error: {str(e)}')

def _cache_prices(records):
    """Store govt API response in cache"""
    try:
        for record in records:
            # Check if entry already exists
            existing = PriceCache.query.filter_by(
                commodity=record.get('commodity', ''),
                state=record.get('state', ''),
                district=record.get('district', ''),
                market=record.get('market', ''),
                arrival_date=record.get('arrival_date', '')
            ).first()
            
            if not existing:
                cache_entry = PriceCache(
                    commodity=record.get('commodity', ''),
                    state=record.get('state', ''),
                    district=record.get('district', ''),
                    market=record.get('market', ''),
                    min_price=float(record.get('min_price', 0)),
                    modal_price=float(record.get('modal_price', 0)),
                    max_price=float(record.get('max_price', 0)),
                    arrival_date=record.get('arrival_date', ''),
                    source='agmarknet'
                )
                db.session.add(cache_entry)
        
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        print(f"Cache write error: {str(e)}")

def _get_cached_prices(commodity, state, district, reason):
    """Retrieve prices from cache when API is unavailable"""
    try:
        from sqlalchemy import func

        # Case-insensitive matching for commodity and state
        query = PriceCache.query.filter(
            func.lower(PriceCache.commodity) == commodity.lower(),
            func.lower(PriceCache.state) == state.lower()
        )
        
        if district:
            district_query = query.filter(
                func.lower(PriceCache.district) == district.lower()
            )
            # Get most recent cached data for specific district
            cached = district_query.order_by(PriceCache.cached_at.desc()).limit(50).all()
            
            # Fallback: if no district-specific data, return state-level data
            if not cached:
                cached = query.order_by(PriceCache.cached_at.desc()).limit(50).all()
        else:
            cached = query.order_by(PriceCache.cached_at.desc()).limit(50).all()
        
        if cached:
            cache_age_hours = (datetime.utcnow() - cached[0].cached_at).total_seconds() / 3600
            
            return {
                'success': True,
                'data': [entry.to_dict() for entry in cached],
                'source': 'cached',
                'message': f'Serving cached data. Reason: {reason}',
                'cache_age_hours': round(cache_age_hours, 1),
                'warning': 'Government API unavailable. Showing last known prices.'
            }
        else:
            return {
                'success': False,
                'data': None,
                'source': 'none',
                'message': f'Government API unavailable and no cached data found. Reason: {reason}',
                'error': 'Please try again later when the government API is accessible.'
            }
            
    except Exception as e:
        return {
            'success': False,
            'data': None,
            'source': 'error',
            'message': 'Failed to retrieve data',
            'error': str(e)
        }


def get_available_crops(state, district=''):
    """
    Get list of all crops available in mandi API for a location
    Uses cache to avoid unnecessary API calls
    """
    try:
        # Try to get from cache first
        query = PriceCache.query.filter_by(state=state)
        if district:
            query = query.filter_by(district=district)
        
        cached_commodities = query.with_entities(PriceCache.commodity).distinct().all()
        
        if cached_commodities:
            return {
                'success': True,
                'crops': [c[0] for c in cached_commodities],
                'source': 'cache'
            }
        
        # If no cache, inform user to query specific commodity first
        return {
            'success': False,
            'message': 'No cached data available. Please query a specific commodity first.',
            'crops': []
        }
        
    except Exception as e:
        return {
            'success': False,
            'error': str(e),
            'crops': []
        }
