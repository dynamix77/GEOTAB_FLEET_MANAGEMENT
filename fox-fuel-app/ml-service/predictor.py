"""
Fox Fuel ML Service - Prediction Service
Week 7 Implementation

Generates predictions for fleet vehicles using trained ML models.
"""

import requests
import pandas as pd
import numpy as np
from datetime import datetime
from typing import List, Dict, Optional
from models import VehicleData, PredictionResult, FleetForecast
from ml_trainer import MLTrainer
import logging
import os

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class PredictionService:
    """Generate predictions for fleet vehicles"""

    def __init__(self, backend_url=None):
        self.backend_url = backend_url or os.getenv('BACKEND_URL', 'http://localhost:3000')
        self.trainer = MLTrainer()
        self._load_or_train_models()

    def _load_or_train_models(self):
        """Load existing models or train new ones"""

        if not self.trainer.load_models():
            logger.info("Training new models...")
            self.trainer.train_all_models()
            self.trainer.save_models()

    def fetch_fleet_data(self) -> pd.DataFrame:
        """Fetch current vehicle data from backend API"""

        try:
            response = requests.get(f'{self.backend_url}/api/vehicles', timeout=10)
            response.raise_for_status()
            data = response.json()

            # Handle nested response format: {"count": N, "vehicles": [...]}
            if isinstance(data, dict) and 'vehicles' in data:
                vehicles = data['vehicles']
            elif isinstance(data, list):
                vehicles = data
            else:
                logger.warning("Unexpected response format from API")
                return self._get_mock_fleet_data()

            if not vehicles:
                logger.warning("No vehicles returned from API")
                return pd.DataFrame()

            # Convert to DataFrame and normalize field names
            df = pd.DataFrame(vehicles)

            # Map backend fields to ML features
            field_mapping = {
                'id': 'vehicle_id',
                'number': 'vehicle_number',
                'year': 'year',
                'mileage': 'mileage',
                'healthScore': 'health_score',
                'faultCount': 'fault_count',
                'fuelEfficiency': 'mpg'
            }

            # Rename columns that exist
            rename_map = {k: v for k, v in field_mapping.items() if k in df.columns}
            df = df.rename(columns=rename_map)

            # Convert numeric fields from strings to proper types
            numeric_fields = ['health_score', 'mileage', 'mpg', 'fault_count', 'year']
            for field in numeric_fields:
                if field in df.columns:
                    df[field] = pd.to_numeric(df[field], errors='coerce')

            # Calculate derived features
            current_year = datetime.now().year
            if 'year' in df.columns:
                df['age_years'] = current_year - df['year'].fillna(current_year - 5)
            else:
                df['age_years'] = 5  # Default

            # Set defaults for missing features
            df['repair_count_12m'] = df.get('repair_count_12m', pd.Series([3] * len(df)))
            df['maintenance_cost_12m'] = df.get('maintenance_cost_12m', pd.Series([5000] * len(df)))
            df['downtime_days_12m'] = df.get('downtime_days_12m', pd.Series([5] * len(df)))
            df['fault_count'] = df.get('fault_count', pd.Series([2] * len(df)))
            df['mpg'] = df.get('mpg', pd.Series([6.5] * len(df)))
            df['mileage'] = df.get('mileage', pd.Series([150000] * len(df)))
            df['health_score'] = df.get('health_score', pd.Series([75] * len(df)))

            # Handle None/NaN values
            df = df.fillna({
                'age_years': 5,
                'mileage': 150000,
                'health_score': 75,
                'repair_count_12m': 3,
                'maintenance_cost_12m': 5000,
                'downtime_days_12m': 5,
                'fault_count': 2,
                'mpg': 6.5
            })

            logger.info(f"Fetched {len(vehicles)} vehicles from backend")
            return df

        except requests.exceptions.RequestException as e:
            logger.error(f"Failed to fetch fleet data: {e}")
            # Return mock data for testing
            return self._get_mock_fleet_data()

    def _get_mock_fleet_data(self) -> pd.DataFrame:
        """Generate mock fleet data for testing when backend unavailable"""

        mock_vehicles = [
            {'vehicle_id': '1', 'vehicle_number': '1108', 'age_years': 12, 'mileage': 385000,
             'health_score': 35, 'repair_count_12m': 8, 'maintenance_cost_12m': 18500,
             'downtime_days_12m': 25, 'fault_count': 7, 'mpg': 5.2},
            {'vehicle_id': '2', 'vehicle_number': '117', 'age_years': 8, 'mileage': 245000,
             'health_score': 52, 'repair_count_12m': 5, 'maintenance_cost_12m': 12000,
             'downtime_days_12m': 12, 'fault_count': 4, 'mpg': 6.1},
            {'vehicle_id': '3', 'vehicle_number': '1110', 'age_years': 3, 'mileage': 95000,
             'health_score': 88, 'repair_count_12m': 1, 'maintenance_cost_12m': 3500,
             'downtime_days_12m': 2, 'fault_count': 1, 'mpg': 7.8},
            {'vehicle_id': '4', 'vehicle_number': '1112', 'age_years': 6, 'mileage': 175000,
             'health_score': 71, 'repair_count_12m': 3, 'maintenance_cost_12m': 7500,
             'downtime_days_12m': 6, 'fault_count': 2, 'mpg': 6.8},
            {'vehicle_id': '5', 'vehicle_number': 'T105', 'age_years': 15, 'mileage': 420000,
             'health_score': 28, 'repair_count_12m': 9, 'maintenance_cost_12m': 22000,
             'downtime_days_12m': 35, 'fault_count': 11, 'mpg': 4.5},
            {'vehicle_id': '6', 'vehicle_number': 'T106', 'age_years': 4, 'mileage': 120000,
             'health_score': 82, 'repair_count_12m': 2, 'maintenance_cost_12m': 4200,
             'downtime_days_12m': 3, 'fault_count': 1, 'mpg': 7.2},
            {'vehicle_id': '7', 'vehicle_number': 'T102', 'age_years': 10, 'mileage': 310000,
             'health_score': 45, 'repair_count_12m': 6, 'maintenance_cost_12m': 15000,
             'downtime_days_12m': 18, 'fault_count': 5, 'mpg': 5.5},
            {'vehicle_id': '8', 'vehicle_number': '1115', 'age_years': 2, 'mileage': 55000,
             'health_score': 95, 'repair_count_12m': 0, 'maintenance_cost_12m': 1800,
             'downtime_days_12m': 0, 'fault_count': 0, 'mpg': 8.2},
            {'vehicle_id': '9', 'vehicle_number': '1109', 'age_years': 7, 'mileage': 210000,
             'health_score': 62, 'repair_count_12m': 4, 'maintenance_cost_12m': 9500,
             'downtime_days_12m': 8, 'fault_count': 3, 'mpg': 6.3},
        ]

        logger.warning("Using mock fleet data (backend unavailable)")
        return pd.DataFrame(mock_vehicles)

    def _determine_failure_type(self, row: pd.Series) -> str:
        """Determine most likely failure type based on vehicle characteristics"""

        if row['fault_count'] > 5:
            return 'electrical'
        elif row['age_years'] > 12 and row['mileage'] > 300000:
            return 'engine'
        elif row['repair_count_12m'] > 6:
            return 'transmission'
        elif row['downtime_days_12m'] > 20:
            return 'mechanical'
        elif row['mpg'] < 5:
            return 'fuel_system'
        else:
            return 'general_wear'

    def _determine_risk_factors(self, row: pd.Series, risk_score: float) -> List[str]:
        """Identify contributing risk factors for a vehicle"""

        factors = []

        if row['age_years'] > 10:
            factors.append(f"High age ({row['age_years']:.0f} years)")
        if row['mileage'] > 250000:
            factors.append(f"High mileage ({row['mileage']:,.0f} miles)")
        if row['health_score'] < 50:
            factors.append(f"Low health score ({row['health_score']:.0f})")
        if row['repair_count_12m'] > 5:
            factors.append(f"Frequent repairs ({row['repair_count_12m']:.0f} in 12mo)")
        if row['fault_count'] > 4:
            factors.append(f"Multiple active faults ({row['fault_count']:.0f})")
        if row['downtime_days_12m'] > 15:
            factors.append(f"High downtime ({row['downtime_days_12m']:.0f} days)")
        if row['mpg'] < 5.5:
            factors.append(f"Poor fuel efficiency ({row['mpg']:.1f} MPG)")

        if not factors:
            factors.append("Vehicle in good condition")

        return factors[:5]  # Return top 5 factors

    def _determine_recommended_action(self, risk_score: float, months: int) -> str:
        """Determine recommended action based on risk and timeline"""

        if risk_score > 75 or months <= 3:
            return 'immediate'
        elif risk_score > 55 or months <= 6:
            return 'next_quarter'
        elif risk_score > 35 or months <= 12:
            return 'next_year'
        else:
            return 'monitor'

    def predict_vehicle_failure(self, vehicle_row: pd.Series) -> PredictionResult:
        """Predict failure risk for a single vehicle"""

        try:
            # Prepare features
            features = vehicle_row[self.trainer.feature_names].values.reshape(1, -1)
            features_scaled = self.trainer.scaler.transform(features)

            # Predict failure risk (0-100)
            failure_risk = self.trainer.failure_risk_model.predict(features_scaled)[0]
            failure_risk = max(0, min(100, failure_risk))

            # Predict months to failure
            months = int(self.trainer.months_to_failure_model.predict(features_scaled)[0])
            months = max(1, min(36, months))

            # Predict costs
            estimated_cost = self.trainer.cost_prediction_model.predict(features_scaled)[0]
            estimated_cost = max(500, estimated_cost)

            # Determine failure type and factors
            failure_type = self._determine_failure_type(vehicle_row)
            risk_factors = self._determine_risk_factors(vehicle_row, failure_risk)
            recommended_action = self._determine_recommended_action(failure_risk, months)

            # Calculate confidence based on data quality
            confidence = 0.85
            if vehicle_row['health_score'] < 30 or vehicle_row['health_score'] > 90:
                confidence = 0.90  # More confident at extremes

            result = PredictionResult(
                vehicle_id=str(vehicle_row.get('vehicle_id', vehicle_row.get('id', 'unknown'))),
                vehicle_number=str(vehicle_row.get('vehicle_number', vehicle_row.get('number', 'Unknown'))),
                failure_risk_score=round(failure_risk, 1),
                months_until_failure=months if months <= 24 else None,
                predicted_failure_type=failure_type,
                confidence=round(confidence, 2),
                recommended_action=recommended_action,
                estimated_repair_cost=round(estimated_cost, 2),
                risk_factors=risk_factors
            )

            return result

        except Exception as e:
            logger.error(f"Failed to predict for vehicle: {e}")
            raise

    def predict_fleet(self) -> Dict:
        """Generate predictions for entire fleet"""

        try:
            # Fetch data
            vehicles_df = self.fetch_fleet_data()

            if vehicles_df.empty:
                return {
                    'predictions': [],
                    'forecast': None,
                    'error': 'No vehicle data available'
                }

            # Predict for each vehicle
            predictions = []
            for idx, row in vehicles_df.iterrows():
                try:
                    pred = self.predict_vehicle_failure(row)
                    predictions.append(pred.to_dict())
                except Exception as e:
                    logger.error(f"Failed to predict for vehicle {idx}: {e}")
                    continue

            if not predictions:
                return {
                    'predictions': [],
                    'forecast': None,
                    'error': 'Failed to generate predictions'
                }

            # Sort by risk (highest first)
            predictions.sort(key=lambda x: x['failure_risk_score'], reverse=True)

            # Calculate fleet forecast
            at_risk = sum(1 for p in predictions if p['failure_risk_score'] > 70)
            high_priority = sum(1 for p in predictions if 50 <= p['failure_risk_score'] <= 70)
            normal = len(predictions) - at_risk - high_priority

            total_costs = sum(p['estimated_repair_cost'] for p in predictions)
            top_risks = [p['vehicle_number'] for p in predictions[:3]]

            forecast = FleetForecast(
                forecast_date=datetime.now().isoformat(),
                total_vehicles=len(predictions),
                at_risk_count=at_risk,
                high_priority_count=high_priority,
                normal_count=normal,
                predicted_annual_costs=round(total_costs, 2),
                predicted_replacements_needed=at_risk,
                confidence=0.85,
                top_risks=top_risks
            )

            logger.info(f"Fleet predictions complete: {at_risk} at risk, {high_priority} high priority")

            return {
                'predictions': predictions,
                'forecast': forecast.to_dict(),
                'generated_at': datetime.now().isoformat()
            }

        except Exception as e:
            logger.error(f"Failed to predict fleet: {e}")
            return {
                'predictions': [],
                'forecast': None,
                'error': str(e)
            }

    def get_vehicle_prediction(self, vehicle_id: str) -> Optional[Dict]:
        """Get prediction for a specific vehicle"""

        try:
            vehicles_df = self.fetch_fleet_data()

            # Find vehicle by ID or number
            vehicle = vehicles_df[
                (vehicles_df.get('vehicle_id', pd.Series()) == vehicle_id) |
                (vehicles_df.get('id', pd.Series()) == vehicle_id) |
                (vehicles_df.get('vehicle_number', pd.Series()) == vehicle_id) |
                (vehicles_df.get('number', pd.Series()) == vehicle_id)
            ]

            if vehicle.empty:
                return {'error': f'Vehicle {vehicle_id} not found'}

            pred = self.predict_vehicle_failure(vehicle.iloc[0])
            return pred.to_dict()

        except Exception as e:
            logger.error(f"Failed to get vehicle prediction: {e}")
            return {'error': str(e)}

    def retrain_models(self) -> Dict:
        """Retrain ML models with latest fleet data"""

        try:
            vehicles_df = self.fetch_fleet_data()

            if len(vehicles_df) < 5:
                logger.warning("Insufficient fleet data, using synthetic data for training")
                vehicles_df = None

            metrics = self.trainer.train_all_models(vehicles_df)
            self.trainer.save_models()

            return {
                'success': True,
                'message': 'Models retrained successfully',
                'metrics': metrics
            }

        except Exception as e:
            logger.error(f"Failed to retrain models: {e}")
            return {
                'success': False,
                'error': str(e)
            }

    def get_training_metrics(self) -> Dict:
        """Get current model training metrics"""
        return self.trainer.training_metrics


if __name__ == '__main__':
    # Test prediction service
    service = PredictionService()

    print("\nTesting fleet predictions...")
    result = service.predict_fleet()

    if result.get('forecast'):
        print(f"\nFleet Forecast:")
        print(f"  Total Vehicles: {result['forecast']['total_vehicles']}")
        print(f"  At Risk: {result['forecast']['at_risk_count']}")
        print(f"  High Priority: {result['forecast']['high_priority_count']}")
        print(f"  Normal: {result['forecast']['normal_count']}")
        print(f"  Predicted Annual Costs: ${result['forecast']['predicted_annual_costs']:,.2f}")

    print(f"\nTop 3 High-Risk Vehicles:")
    for pred in result['predictions'][:3]:
        print(f"  {pred['vehicle_number']}: Risk {pred['failure_risk_score']:.0f}/100, "
              f"{pred['months_until_failure'] or '>24'} months, {pred['recommended_action']}")
