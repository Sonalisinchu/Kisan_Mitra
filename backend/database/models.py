"""
Database Models for KisanMitra
All tables: farmers, query_logs, price_cache
"""
from datetime import datetime
from .db import db

class Farmer(db.Model):
    """Farmer registration and profile data"""
    __tablename__ = 'farmers'
    
    id = db.Column(db.Integer, primary_key=True)
    phone = db.Column(db.String(15), unique=True, nullable=False)
    name = db.Column(db.String(100), nullable=False)
    state = db.Column(db.String(50), nullable=False)
    district = db.Column(db.String(50), nullable=False)
    village = db.Column(db.String(100))
    land_size_acres = db.Column(db.Float)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'phone': self.phone,
            'name': self.name,
            'state': self.state,
            'district': self.district,
            'village': self.village,
            'land_size_acres': self.land_size_acres,
            'created_at': self.created_at.isoformat()
        }

class QueryLog(db.Model):
    """Track all API queries for analytics"""
    __tablename__ = 'query_logs'
    
    id = db.Column(db.Integer, primary_key=True)
    farmer_id = db.Column(db.Integer, db.ForeignKey('farmers.id'), nullable=True)
    query_type = db.Column(db.String(50), nullable=False)  # crop, pest, price, weather, scheme
    query_data = db.Column(db.Text)  # JSON string of request parameters
    response_status = db.Column(db.String(20))  # success, error, cached
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'farmer_id': self.farmer_id,
            'query_type': self.query_type,
            'query_data': self.query_data,
            'response_status': self.response_status,
            'timestamp': self.timestamp.isoformat()
        }

class PriceCache(db.Model):
    """
    Cache for Government API responses - Agmarknet mandi prices
    Stores last known valid response to serve when API is down
    """
    __tablename__ = 'price_cache'
    
    id = db.Column(db.Integer, primary_key=True)
    commodity = db.Column(db.String(100), nullable=False)
    state = db.Column(db.String(50), nullable=False)
    district = db.Column(db.String(50), nullable=False)
    market = db.Column(db.String(100), nullable=False)
    min_price = db.Column(db.Float, nullable=False)
    modal_price = db.Column(db.Float, nullable=False)
    max_price = db.Column(db.Float, nullable=False)
    arrival_date = db.Column(db.String(20), nullable=False)  # Date from govt API
    cached_at = db.Column(db.DateTime, default=datetime.utcnow)  # When we cached it
    source = db.Column(db.String(50), default='agmarknet')  # API source identifier
    
    # Composite index for fast lookups
    __table_args__ = (
        db.Index('idx_commodity_location', 'commodity', 'state', 'district'),
    )
    
    def to_dict(self):
        return {
            'commodity': self.commodity,
            'state': self.state,
            'district': self.district,
            'market': self.market,
            'min_price': self.min_price,
            'modal_price': self.modal_price,
            'max_price': self.max_price,
            'arrival_date': self.arrival_date,
            'cached_at': self.cached_at.isoformat(),
            'source': self.source
        }
