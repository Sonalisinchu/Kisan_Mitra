"""
Database initialization and helper functions
SQLAlchemy instance and utilities
"""
from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()

def init_db():
    """Create all database tables"""
    db.create_all()
    print("Database tables created successfully")
