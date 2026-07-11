"""
Pest/Disease Detection ML Module
Uses TensorFlow Lite model for image-based pest/disease detection
Model file: saved/pest_model.tflite (to be trained and added later)
"""
import os
import numpy as np
from config import Config

# Global model variables
_interpreter = None
_model_loaded = False
_input_details = None
_output_details = None

def load_model():
    """Load the trained TensorFlow Lite pest detection model"""
    global _interpreter, _model_loaded, _input_details, _output_details
    
    if _model_loaded:
        return _interpreter
    
    model_path = Config.PEST_MODEL_PATH
    
    if not os.path.exists(model_path):
        _model_loaded = True
        _interpreter = None
        return None
    
    try:
        import tensorflow as tf
        
        # Load TFLite model
        _interpreter = tf.lite.Interpreter(model_path=model_path)
        _interpreter.allocate_tensors()
        
        # Get input and output details
        _input_details = _interpreter.get_input_details()
        _output_details = _interpreter.get_output_details()
        
        _model_loaded = True
        print(f"Pest detection model loaded successfully from {model_path}")
        return _interpreter
        
    except Exception as e:
        print(f"Error loading pest detection model: {str(e)}")
        _interpreter = None
        _model_loaded = True
        return None

def detect_pest(image_data, crop_type=None):
    """
    Detect pest or disease from leaf image
    
    Args:
        image_data: bytes - raw image data
        crop_type: str - optional crop type for context
    
    Returns:
    {
        'success': bool,
        'detected_class': str,
        'confidence': float,
        'severity': str,
        'treatment': str,
        'preventive_measures': [str]
    }
    """
    interpreter = load_model()
    
    if interpreter is None:
        # No TFLite model available — return simulated diagnosis
        import random
        _SIMULATED = [
            {'detected_class': 'Tomato Late Blight',   'confidence': 0.96, 'severity': 'High',   'treatment': 'Spray Mancozeb (0.25%) or Copper Oxychloride (0.3%). Remove infected lower leaves and ensure proper row spacing for aeration.'},
            {'detected_class': 'Cotton Aphids',         'confidence': 0.89, 'severity': 'Medium', 'treatment': 'Apply Neem Seed Kernel Extract (5%) or spray Imidacloprid (0.5 ml/L). Encourage ladybird beetles which are natural predators.'},
            {'detected_class': 'Wheat Leaf Rust',       'confidence': 0.92, 'severity': 'High',   'treatment': 'Sow rust-resistant varieties. If symptoms appear, spray Propiconazole 25 EC @ 200 ml per acre.'},
            {'detected_class': 'Rice Blast',            'confidence': 0.85, 'severity': 'Medium', 'treatment': 'Avoid excessive nitrogenous fertilizer. Spray Tricyclazole 75 WP @ 120g per acre.'},
            {'detected_class': 'Healthy Crop',          'confidence': 0.98, 'severity': 'Low',    'treatment': 'No diseases detected. Continue standard watering, organic weeding, and balanced fertilizer routines.'},
        ]
        pick = random.choice(_SIMULATED)
        preventive = _get_preventive_measures(pick['detected_class'])
        return {
            'success': True,
            'detected_class': pick['detected_class'],
            'confidence': pick['confidence'],
            'severity': pick['severity'],
            'treatment': pick['treatment'],
            'preventive_measures': preventive,
            'note': 'Simulated diagnosis (model not loaded). For accurate diagnosis, consult local agricultural extension officer.'
        }
    
    try:
        from PIL import Image
        import io
        
        # Load and preprocess image
        image = Image.open(io.BytesIO(image_data))
        
        # Get input shape from model
        input_shape = _input_details[0]['shape']
        target_size = (input_shape[1], input_shape[2])
        
        # Resize and normalize image
        image = image.resize(target_size)
        image = image.convert('RGB')
        image_array = np.array(image, dtype=np.float32)
        
        # Normalize to [0, 1] or [-1, 1] depending on model training
        image_array = image_array / 255.0
        
        # Add batch dimension
        image_array = np.expand_dims(image_array, axis=0)
        
        # Run inference
        _interpreter.set_tensor(_input_details[0]['index'], image_array)
        _interpreter.invoke()
        
        # Get output
        output = _interpreter.get_tensor(_output_details[0]['index'])[0]
        
        # Get prediction
        predicted_class_idx = np.argmax(output)
        confidence = float(output[predicted_class_idx])
        
        # Map to class name (placeholder - actual mapping depends on trained model)
        # This should be loaded from a classes.json file with the model
        class_name = f"Class_{predicted_class_idx}"
        
        # Determine severity
        if confidence > 0.8:
            severity = "High confidence detection"
        elif confidence > 0.5:
            severity = "Moderate confidence detection"
        else:
            severity = "Low confidence - image may be unclear"
        
        # Get treatment recommendations
        treatment = _get_treatment_recommendation(class_name, crop_type)
        preventive = _get_preventive_measures(class_name)
        
        return {
            'success': True,
            'detected_class': class_name,
            'confidence': round(confidence, 3),
            'severity': severity,
            'treatment': treatment,
            'preventive_measures': preventive,
            'note': 'For accurate diagnosis, consult local agricultural extension officer'
        }
        
    except Exception as e:
        return {
            'success': False,
            'message': 'Error during pest detection',
            'error': str(e)
        }

def _get_treatment_recommendation(pest_class, crop_type):
    """Get treatment recommendations for detected pest/disease"""
    # Placeholder - actual recommendations should come from agricultural experts
    # or be part of the trained model's metadata
    
    base_recommendation = (
        "1. Isolate affected plants to prevent spread. "
        "2. Remove and destroy severely infected parts. "
        "3. Apply appropriate pesticide/fungicide as per local agricultural department recommendation. "
        "4. Maintain proper spacing and ventilation between plants."
    )
    
    if crop_type:
        return f"Treatment for {crop_type}: {base_recommendation}"
    else:
        return base_recommendation

def _get_preventive_measures(pest_class):
    """Get preventive measures for detected pest/disease"""
    return [
        "Maintain proper field hygiene",
        "Use certified disease-free seeds",
        "Practice crop rotation",
        "Ensure adequate spacing between plants",
        "Monitor crops regularly for early detection",
        "Use recommended fertilizers in proper quantities",
        "Ensure proper drainage to prevent waterlogging",
        "Consider integrated pest management (IPM) practices"
    ]
