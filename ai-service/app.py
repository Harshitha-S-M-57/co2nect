import csv
import os
from pathlib import Path

import joblib
import numpy as np
from flask import Flask, jsonify, request
from flask_cors import CORS
from sklearn.ensemble import GradientBoostingRegressor

BASE_DIR = Path(__file__).resolve().parent
PROJECT_DIR = BASE_DIR.parent
MODEL_CANDIDATES = [
    BASE_DIR / 'generated_algae_model.pkl',
    PROJECT_DIR / 'gradient_boosting_algae_model.pkl',
    PROJECT_DIR / 'docs' / 'model_artifacts' / 'hybrid_stacking_outlier_aware_algae_model.pkl',
    PROJECT_DIR / 'docs' / 'model_artifacts' / 'algae_model_pipeline.pkl',
    PROJECT_DIR / 'hybrid_stacking_outlier_aware_algae_model.pkl',
    PROJECT_DIR / 'algaemodel.pkl'
]

FEATURE_ORDER = ['light', 'nitrate', 'iron', 'phosphate', 'temperature', 'ph', 'co2']
# Conversion configuration (count-based credit pipeline)
# Number of algae population count that corresponds to 1 kg biomass
POPULATION_COUNT_PER_BIOMASS_KG = 1000.0
# Number of population count units that yield 1 carbon credit
POPULATION_PER_CREDIT = 1000.0
# CO2 tons represented by a single credit (this project treats credits as a proxy unit)
CO2_TONS_PER_CREDIT = 1.0
TRAINING_DATA = PROJECT_DIR / 'algeas.csv'
TRAINED_MODEL_PATH = BASE_DIR / 'generated_algae_model.pkl'

app = Flask(__name__)
CORS(app)


def load_training_data():
    if not TRAINING_DATA.exists():
        raise FileNotFoundError(f'Training data not found: {TRAINING_DATA}')

    rows = []
    with TRAINING_DATA.open('r', newline='', encoding='utf-8-sig') as csv_file:
        reader = csv.DictReader(csv_file)
        if not reader.fieldnames:
            raise ValueError(f'No columns found in training data: {TRAINING_DATA}')

        normalized_fields = {field.strip().lower(): field for field in reader.fieldnames}
        required_fields = FEATURE_ORDER + ['population']
        missing_fields = [field for field in required_fields if field not in normalized_fields]
        if missing_fields:
            raise ValueError(
                'Training data is missing required columns: ' + ', '.join(missing_fields)
            )

        for row in reader:
            try:
                features = [float(row[normalized_fields[field]]) for field in FEATURE_ORDER]
                target = float(row[normalized_fields['population']])
            except (KeyError, TypeError, ValueError):
                continue
            rows.append((features, target))

    if not rows:
        raise ValueError(f'No usable training rows found in {TRAINING_DATA}')

    X = np.array([row[0] for row in rows], dtype=float)
    y = np.array([row[1] for row in rows], dtype=float)
    return X, y


def train_model_from_csv():
    X, y = load_training_data()
    model = GradientBoostingRegressor(
        n_estimators=350,
        learning_rate=0.05,
        max_depth=3,
        random_state=42
    )
    model.fit(X, y)
    joblib.dump(model, TRAINED_MODEL_PATH, compress=3, protocol=4)
    return model, TRAINED_MODEL_PATH


def load_model():
    load_errors = []
    for candidate in MODEL_CANDIDATES:
        if candidate.exists():
            try:
                return joblib.load(candidate), candidate
            except Exception as exc:
                load_errors.append(f'{candidate}: {exc}')

    try:
        return train_model_from_csv()
    except Exception as exc:
        details = '; '.join(load_errors) if load_errors else 'No compatible model artifacts were found.'
        raise RuntimeError(
            'Failed to load an existing model and failed to retrain from CSV. '
            f'Load errors: {details}'
        ) from exc


MODEL, MODEL_PATH = load_model()


@app.get('/health')
def health():
    return jsonify({
        'ok': True,
        'modelPath': str(MODEL_PATH),
        'features': FEATURE_ORDER
    })


@app.post('/predict/growth')
def predict_growth():
    payload = request.get_json(silent=True) or {}
    try:
        values = [float(payload[name]) for name in FEATURE_ORDER]
    except (KeyError, TypeError, ValueError):
        return jsonify({
            'message': 'Invalid payload. Expected numeric light, nitrate, iron, phosphate, temperature, ph, and co2.'
        }), 400

    sample = np.array([values], dtype=float)
    prediction = MODEL.predict(sample)
    # Historically this pipeline treated the model output as a population count
    # (not direct biomass in kg). To match legacy behaviour (screenshot),
    # interpret the model output as population count and convert to credits.
    value = float(np.asarray(prediction).reshape(-1)[0])

    population_count = max(value, 0.0)
    # derive a biomass estimate for compatibility with older DB fields
    algae_kg = population_count / POPULATION_COUNT_PER_BIOMASS_KG

    # credits are count-based: 1 credit per POPULATION_PER_CREDIT individuals
    credits = population_count / POPULATION_PER_CREDIT

    # CO2 units are represented as a proxy derived from credits
    co2_tons = credits * CO2_TONS_PER_CREDIT

    return jsonify({
        'prediction': round(value, 4),
        'algae_kg': round(algae_kg, 4),
        'co2_tons': round(co2_tons, 4),
        'credits': round(credits, 4),
        'modelPath': str(MODEL_PATH)
    })


@app.get('/metadata')
def metadata():
    return jsonify({
        'modelPath': str(MODEL_PATH),
        'features': FEATURE_ORDER,
        'inputCount': len(FEATURE_ORDER)
    })


if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=True)
