"""
Fox Fuel ML Service - Flask API
Week 7 Implementation

REST API for predictive maintenance ML service.
Runs on port 5000.
"""

from flask import Flask, jsonify, request
from flask_cors import CORS
import logging
from datetime import datetime
import os

from predictor import PredictionService
from ml_trainer import MLTrainer

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='[%(asctime)s] %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Initialize Flask app
app = Flask(__name__)
CORS(app)

# Initialize prediction service
logger.info("Initializing ML Prediction Service...")
predictor = PredictionService()
logger.info("ML Prediction Service ready")


@app.route('/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'service': 'fox-fuel-ml-service',
        'version': '1.0.0',
        'timestamp': datetime.now().isoformat(),
        'models_loaded': predictor.trainer.is_trained
    }), 200


@app.route('/api/predictions/fleet', methods=['GET'])
def fleet_predictions():
    """Get predictive analytics for entire fleet"""
    try:
        logger.info("Generating fleet predictions...")
        result = predictor.predict_fleet()

        if result.get('error'):
            return jsonify(result), 500

        logger.info(f"Fleet predictions generated: {len(result['predictions'])} vehicles")
        return jsonify(result), 200

    except Exception as e:
        logger.error(f"Error generating fleet predictions: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/api/predictions/vehicle/<vehicle_id>', methods=['GET'])
def vehicle_prediction(vehicle_id):
    """Get prediction for specific vehicle"""
    try:
        logger.info(f"Generating prediction for vehicle {vehicle_id}...")
        result = predictor.get_vehicle_prediction(vehicle_id)

        if result.get('error'):
            return jsonify(result), 404 if 'not found' in result['error'].lower() else 500

        logger.info(f"Prediction generated for vehicle {vehicle_id}")
        return jsonify(result), 200

    except Exception as e:
        logger.error(f"Error generating vehicle prediction: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/api/predictions/retrain', methods=['POST'])
def retrain_models():
    """Retrain ML models with latest data"""
    try:
        logger.info("Retraining ML models...")
        result = predictor.retrain_models()

        if result.get('success'):
            logger.info("Models retrained successfully")
            return jsonify(result), 200
        else:
            logger.error(f"Failed to retrain models: {result.get('error')}")
            return jsonify(result), 500

    except Exception as e:
        logger.error(f"Error retraining models: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/api/predictions/metrics', methods=['GET'])
def training_metrics():
    """Get current model training metrics"""
    try:
        metrics = predictor.get_training_metrics()
        return jsonify({
            'metrics': metrics,
            'timestamp': datetime.now().isoformat()
        }), 200

    except Exception as e:
        logger.error(f"Error getting metrics: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/api/predictions/summary', methods=['GET'])
def fleet_summary():
    """Get quick fleet risk summary"""
    try:
        result = predictor.predict_fleet()

        if result.get('error'):
            return jsonify(result), 500

        forecast = result.get('forecast', {})
        predictions = result.get('predictions', [])

        # Calculate additional metrics
        avg_risk = sum(p['failure_risk_score'] for p in predictions) / len(predictions) if predictions else 0
        immediate_action = sum(1 for p in predictions if p['recommended_action'] == 'immediate')

        summary = {
            'total_vehicles': forecast.get('total_vehicles', 0),
            'average_risk_score': round(avg_risk, 1),
            'at_risk_count': forecast.get('at_risk_count', 0),
            'high_priority_count': forecast.get('high_priority_count', 0),
            'immediate_action_needed': immediate_action,
            'predicted_annual_costs': forecast.get('predicted_annual_costs', 0),
            'top_risks': forecast.get('top_risks', []),
            'generated_at': datetime.now().isoformat()
        }

        return jsonify(summary), 200

    except Exception as e:
        logger.error(f"Error generating summary: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/api/predictions/recommendations', methods=['GET'])
def get_recommendations():
    """Get actionable recommendations based on predictions"""
    try:
        result = predictor.predict_fleet()

        if result.get('error'):
            return jsonify(result), 500

        predictions = result.get('predictions', [])

        recommendations = {
            'immediate': [],
            'next_quarter': [],
            'next_year': [],
            'monitor': []
        }

        for pred in predictions:
            action = pred['recommended_action']
            rec = {
                'vehicle_number': pred['vehicle_number'],
                'risk_score': pred['failure_risk_score'],
                'predicted_issue': pred['predicted_failure_type'],
                'estimated_cost': pred['estimated_repair_cost'],
                'months_until_failure': pred['months_until_failure'],
                'risk_factors': pred['risk_factors']
            }
            recommendations[action].append(rec)

        return jsonify({
            'recommendations': recommendations,
            'summary': {
                'immediate_count': len(recommendations['immediate']),
                'next_quarter_count': len(recommendations['next_quarter']),
                'next_year_count': len(recommendations['next_year']),
                'monitor_count': len(recommendations['monitor'])
            },
            'generated_at': datetime.now().isoformat()
        }), 200

    except Exception as e:
        logger.error(f"Error generating recommendations: {e}")
        return jsonify({'error': str(e)}), 500


@app.errorhandler(404)
def not_found(e):
    return jsonify({'error': 'Endpoint not found'}), 404


@app.errorhandler(500)
def server_error(e):
    return jsonify({'error': 'Internal server error'}), 500


if __name__ == '__main__':
    port = int(os.getenv('ML_SERVICE_PORT', 5000))
    debug = os.getenv('ML_DEBUG', 'true').lower() == 'true'

    logger.info(f"Starting Fox Fuel ML Service on port {port}...")
    logger.info(f"API Base URL: http://localhost:{port}/api/predictions")
    logger.info(f"Health check: http://localhost:{port}/health")

    app.run(host='0.0.0.0', port=port, debug=debug)
