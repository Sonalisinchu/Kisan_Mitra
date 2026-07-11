"""
Crop Recommendation ML Module
Uses Random Forest model for crop recommendation based on soil and climate
Model file: saved/crop_model.pkl (to be trained and added later)
"""
import os
import numpy as np
from config import Config

# Global model variable
_model = None
_model_loaded = False

def load_model():
    """Load the trained Random Forest crop recommendation model"""
    global _model, _model_loaded
    
    if _model_loaded:
        return _model
    
    model_path = Config.CROP_MODEL_PATH
    
    if not os.path.exists(model_path):
        _model_loaded = True  # Mark as attempted
        _model = None
        return None
    
    try:
        import joblib
        _model = joblib.load(model_path)
        _model_loaded = True
        print(f"Crop model loaded successfully from {model_path}")
        return _model
    except Exception as e:
        print(f"Error loading crop model: {str(e)}")
        _model = None
        _model_loaded = True
        return None

def predict_crop(input_data):
    """
    Predict best crop based on soil and climate parameters
    
    Input:
    {
        'N': float,          # Nitrogen
        'P': float,          # Phosphorus
        'K': float,          # Potassium
        'pH': float,         # Soil pH
        'rainfall': float,   # Annual rainfall (mm)
        'temperature': float,# Average temperature (°C)
        'humidity': float    # Average humidity (%)
    }
    
    Returns:
    {
        'success': bool,
        'predicted_crop': str,
        'confidence': float,
        'alternatives': [str],
        'recommendations': str
    }
    """
    model = load_model()
    
    if model is None:
        return {
            'success': False,
            'message': 'Crop recommendation model not loaded',
            'error': 'Model file (crop_model.pkl) not found. Please train and add the model to ml/saved/ directory.',
            'note': 'Train a Random Forest model with features: N, P, K, pH, rainfall, temperature, humidity'
        }
    
    try:
        # Prepare input features in correct order
        features = np.array([[
            input_data['N'],
            input_data['P'],
            input_data['K'],
            input_data['pH'],
            input_data['rainfall'],
            input_data['temperature'],
            input_data['humidity']
        ]])
        
        # Get prediction
        prediction = model.predict(features)[0]
        
        # Get confidence scores if model supports predict_proba
        if hasattr(model, 'predict_proba'):
            probabilities = model.predict_proba(features)[0]
            confidence = float(max(probabilities))
            
            # Get top 3 alternatives
            top_indices = np.argsort(probabilities)[-3:][::-1]
            alternatives = [model.classes_[i] for i in top_indices[1:]]
        else:
            confidence = 1.0
            alternatives = []
        
        # Generate recommendations
        recommendations = _generate_recommendations(prediction, input_data)
        
        return {
            'success': True,
            'predicted_crop': prediction,
            'confidence': round(confidence, 2),
            'alternatives': alternatives,
            'recommendations': recommendations,
            'input_parameters': input_data
        }
        
    except Exception as e:
        return {
            'success': False,
            'message': 'Error during crop prediction',
            'error': str(e)
        }

def _generate_recommendations(crop, soil_data):
    """Generate farming recommendations based on predicted crop and soil data"""
    recommendations = []
    
    # Soil-based recommendations
    if soil_data['pH'] < 6.0:
        recommendations.append(f"Soil is acidic (pH {soil_data['pH']}). Consider lime application to raise pH.")
    elif soil_data['pH'] > 8.0:
        recommendations.append(f"Soil is alkaline (pH {soil_data['pH']}). Consider sulfur application to lower pH.")
    
    if soil_data['N'] < 200:
        recommendations.append("Low nitrogen levels. Apply nitrogen-rich fertilizers or organic compost.")
    if soil_data['P'] < 20:
        recommendations.append("Low phosphorus levels. Apply phosphate fertilizers.")
    if soil_data['K'] < 200:
        recommendations.append("Low potassium levels. Apply potash fertilizers.")
    
    # Crop-specific recommendations
    recommendations.append(f"Recommended crop: {crop}. Check local mandi prices before sowing.")
    
    return " | ".join(recommendations) if recommendations else "Soil conditions are suitable. Proceed with cultivation."
