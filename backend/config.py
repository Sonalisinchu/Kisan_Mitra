"""
KisanMitra Backend Configuration
Loads all environment variables and sets up application config
"""
import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    """Application configuration from environment variables"""
    
    # Flask config
    SECRET_KEY = os.getenv('SECRET_KEY', 'dev-secret-key-change-in-production')
    DEBUG = os.getenv('DEBUG', 'False').lower() == 'true'
    
    # Database
    SQLALCHEMY_DATABASE_URI = os.getenv('DATABASE_URL', 'sqlite:///kisanmitra.db')
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    # Government API Keys
    # Agmarknet mandi prices + crop statistics (both use same data.gov.in key)
    DATA_GOV_API_KEY = os.getenv('DATA_GOV_API_KEY', 'your_key_here')
    
    # Weather API (OpenWeatherMap for development, IMD intended for production)
    OPENWEATHER_KEY = os.getenv('OPENWEATHER_KEY', 'your_key_here')
    
    # API Endpoints - Government of India sources
    MANDI_API_URL = 'https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070'
    CROP_STATS_API_URL = 'https://api.data.gov.in/resource/9d9d8c38-5cca-4f85-a6f9-6f7fcb3c53d2'
    WEATHER_API_URL = 'https://api.openweathermap.org/data/2.5/forecast'
    
    # Cache settings
    CACHE_EXPIRY_HOURS = int(os.getenv('CACHE_EXPIRY_HOURS', '24'))
    
    # ML Model paths
    CROP_MODEL_PATH = os.path.join('ml', 'saved', 'crop_model.pkl')
    PEST_MODEL_PATH = os.path.join('ml', 'saved', 'pest_model.tflite')
    PRICE_MODEL_PATH = os.path.join('ml', 'saved', 'price_model.h5')
    
    # CORS settings
    CORS_ORIGINS = os.getenv('CORS_ORIGINS', 'http://localhost:3000').split(',')
