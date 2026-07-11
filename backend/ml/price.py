"""
Price Forecast ML Module
Uses LSTM model for time-series price forecasting
Model file: saved/price_model.h5 (to be trained and added later)
"""
import os
import numpy as np
from config import Config
from datetime import datetime, timedelta

# Global model variable
_model = None
_model_loaded = False

def load_model():
    """Load the trained LSTM price forecasting model"""
    global _model, _model_loaded
    
    if _model_loaded:
        return _model
    
    model_path = Config.PRICE_MODEL_PATH
    
    if not os.path.exists(model_path):
        _model_loaded = True
        _model = None
        return None
    
    try:
        import tensorflow as tf
        from tensorflow import keras
        
        _model = keras.models.load_model(model_path)
        _model_loaded = True
        print(f"Price forecasting model loaded successfully from {model_path}")
        return _model
        
    except Exception as e:
        print(f"Error loading price forecasting model: {str(e)}")
        _model = None
        _model_loaded = True
        return None

def forecast_price(commodity, state, days=7):
    """
    Forecast crop prices for next N days using LSTM model
    
    Args:
        commodity: str - crop name
        state: str - state name
        days: int - number of days to forecast (default: 7)
    
    Returns:
    {
        'success': bool,
        'commodity': str,
        'state': str,
        'forecast': [
            {'date': str, 'predicted_price': float},
            ...
        ],
        'trend': str,
        'recommendation': str
    }
    """
    model = load_model()
    
    if model is None:
        # No LSTM model — generate simulated forecast
        import random
        BASE_PRICES = {
            'wheat': 2450, 'rice': 3200, 'cotton': 6800, 'tomato': 1800,
            'potato': 1450, 'maize': 2100, 'sugarcane': 3500, 'coffee': 8500,
        }
        base = BASE_PRICES.get(commodity.lower(), 2500)
        forecast_data = []
        price = base
        for i in range(days):
            price += random.randint(-60, 80)
            d = datetime.utcnow() + timedelta(days=i)
            forecast_data.append({
                'date': d.strftime('%Y-%m-%d'),
                'predicted_price': max(price, 500),
            })

        trend = _analyze_trend(forecast_data)
        recommendation = _generate_recommendation(trend, forecast_data)

        return {
            'success': True,
            'commodity': commodity,
            'state': state,
            'forecast': forecast_data,
            'trend': trend,
            'recommendation': recommendation,
            'note': 'Simulated forecast (model not loaded). Train LSTM model for real predictions.',
        }
    
    try:
        # In production, this would:
        # 1. Fetch historical price data from database/cache
        # 2. Preprocess and normalize the data
        # 3. Create sequences for LSTM input
        # 4. Generate predictions
        # 5. Denormalize predictions to actual price range
        
        # For now, return model not ready message with structure
        return {
            'success': False,
            'message': 'Price forecasting requires historical data',
            'error': 'Model needs historical price data for the commodity and state. Please ensure sufficient cached data exists.',
            'commodity': commodity,
            'state': state,
            'note': 'The model will be functional once adequate historical price data is available in the cache'
        }
        
        # Template for actual implementation:
        # historical_data = _fetch_historical_prices(commodity, state)
        # if len(historical_data) < 30:
        #     return {'success': False, 'error': 'Insufficient historical data'}
        # 
        # sequences = _prepare_sequences(historical_data)
        # predictions = model.predict(sequences)
        # forecast_data = _denormalize_predictions(predictions, days)
        # trend = _analyze_trend(forecast_data)
        # recommendation = _generate_recommendation(trend, forecast_data)
        # 
        # return {
        #     'success': True,
        #     'commodity': commodity,
        #     'state': state,
        #     'forecast': forecast_data,
        #     'trend': trend,
        #     'recommendation': recommendation
        # }
        
    except Exception as e:
        return {
            'success': False,
            'message': 'Error during price forecasting',
            'error': str(e)
        }

def _fetch_historical_prices(commodity, state, days=30):
    """
    Fetch historical prices from database for model input
    This will query PriceCache table for recent price data
    """
    from database.db import db
    from database.models import PriceCache
    
    try:
        prices = PriceCache.query.filter_by(
            commodity=commodity,
            state=state
        ).order_by(
            PriceCache.arrival_date.desc()
        ).limit(days).all()
        
        # Convert to list of modal prices
        price_series = [p.modal_price for p in reversed(prices)]
        return price_series
        
    except Exception as e:
        print(f"Error fetching historical prices: {str(e)}")
        return []

def _prepare_sequences(price_data, lookback=7):
    """
    Prepare sequences for LSTM input
    Uses sliding window approach with specified lookback period
    """
    # Normalize data
    min_price = min(price_data)
    max_price = max(price_data)
    normalized = [(p - min_price) / (max_price - min_price) for p in price_data]
    
    # Create sequences
    sequences = []
    for i in range(len(normalized) - lookback):
        sequences.append(normalized[i:i+lookback])
    
    return np.array(sequences), min_price, max_price

def _denormalize_predictions(predictions, min_price, max_price):
    """Convert normalized predictions back to actual price range"""
    return predictions * (max_price - min_price) + min_price

def _analyze_trend(forecast_data):
    """Analyze if prices are trending up, down, or stable"""
    if len(forecast_data) < 2:
        return "insufficient_data"
    
    prices = [item['predicted_price'] for item in forecast_data]
    first_half_avg = np.mean(prices[:len(prices)//2])
    second_half_avg = np.mean(prices[len(prices)//2:])
    
    change_percent = ((second_half_avg - first_half_avg) / first_half_avg) * 100
    
    if change_percent > 5:
        return "rising"
    elif change_percent < -5:
        return "falling"
    else:
        return "stable"

def _generate_recommendation(trend, forecast_data):
    """Generate selling recommendation based on price trend"""
    if trend == "rising":
        return "Prices are expected to rise. Consider holding stock if storage is available."
    elif trend == "falling":
        return "Prices are expected to fall. Consider selling soon to avoid losses."
    else:
        return "Prices are expected to remain stable. Sell based on your storage capacity and cash flow needs."
