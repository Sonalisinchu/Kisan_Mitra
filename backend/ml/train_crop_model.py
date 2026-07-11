import os
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
import joblib

# Create saved directory if it doesn't exist
script_dir = os.path.dirname(os.path.abspath(__file__))
saved_dir = os.path.join(script_dir, 'saved')
os.makedirs(saved_dir, exist_ok=True)

print("Generating synthetic crop data...")
# Features: N, P, K, pH, rainfall, temperature, humidity
crops = {
    'Rice': {'N': (80, 120), 'P': (35, 55), 'K': (35, 55), 'pH': (5.0, 7.5), 'rainfall': (150, 300), 'temperature': (20, 35), 'humidity': (80, 100)},
    'Wheat': {'N': (90, 120), 'P': (40, 60), 'K': (40, 60), 'pH': (6.0, 7.5), 'rainfall': (50, 100), 'temperature': (15, 25), 'humidity': (50, 70)},
    'Maize': {'N': (80, 120), 'P': (40, 60), 'K': (40, 60), 'pH': (5.5, 7.5), 'rainfall': (60, 100), 'temperature': (18, 27), 'humidity': (50, 70)},
    'Cotton': {'N': (100, 130), 'P': (40, 60), 'K': (40, 60), 'pH': (5.8, 8.0), 'rainfall': (60, 110), 'temperature': (22, 35), 'humidity': (70, 85)},
    'Sugarcane': {'N': (110, 150), 'P': (45, 65), 'K': (45, 65), 'pH': (6.5, 7.5), 'rainfall': (110, 150), 'temperature': (25, 35), 'humidity': (80, 95)},
    'Coffee': {'N': (80, 110), 'P': (20, 40), 'K': (20, 40), 'pH': (5.0, 6.0), 'rainfall': (150, 250), 'temperature': (15, 25), 'humidity': (50, 70)}
}

data = []
labels = []

# Generate 500 samples per crop
for crop, ranges in crops.items():
    for _ in range(500):
        sample = [
            np.random.uniform(*ranges['N']),
            np.random.uniform(*ranges['P']),
            np.random.uniform(*ranges['K']),
            np.random.uniform(*ranges['pH']),
            np.random.uniform(*ranges['rainfall']),
            np.random.uniform(*ranges['temperature']),
            np.random.uniform(*ranges['humidity'])
        ]
        data.append(sample)
        labels.append(crop)

X = np.array(data)
y = np.array(labels)

print(f"Data generated. Total samples: {len(X)}")

# Train model
print("Training Random Forest model...")
clf = RandomForestClassifier(n_estimators=100, random_state=42)
clf.fit(X, y)

# Evaluate model
accuracy = clf.score(X, y)
print(f"Model trained with accuracy: {accuracy:.2f}")

# Save model
model_path = os.path.join(saved_dir, 'crop_model.pkl')
joblib.dump(clf, model_path)
print(f"Model saved to {model_path}")
