"""
Fox Fuel ML Service - Model Training
Week 7 Implementation

Trains machine learning models for predictive maintenance:
- Failure Risk Model: Predicts risk score (0-100)
- Months to Failure Model: Predicts time until critical failure
- Cost Prediction Model: Estimates repair/replacement costs
"""

import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.metrics import mean_absolute_error, r2_score
from datetime import datetime
import joblib
import os
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class MLTrainer:
    """Train ML models on fleet data"""

    def __init__(self):
        self.failure_risk_model = None  # Predicts failure risk (0-100)
        self.months_to_failure_model = None  # Predicts months until failure
        self.cost_prediction_model = None  # Predicts repair costs
        self.scaler = StandardScaler()
        self.feature_names = [
            'age_years', 'mileage', 'health_score', 'repair_count_12m',
            'maintenance_cost_12m', 'downtime_days_12m', 'fault_count', 'mpg'
        ]
        self.is_trained = False
        self.training_metrics = {}

    def generate_synthetic_training_data(self, n_samples=500):
        """Generate synthetic training data for initial model training"""

        np.random.seed(42)

        data = {
            'age_years': np.random.uniform(1, 20, n_samples),
            'mileage': np.random.randint(10000, 500000, n_samples),
            'health_score': np.random.uniform(20, 100, n_samples),
            'repair_count_12m': np.random.randint(0, 12, n_samples),
            'maintenance_cost_12m': np.random.uniform(500, 25000, n_samples),
            'downtime_days_12m': np.random.randint(0, 60, n_samples),
            'fault_count': np.random.randint(0, 15, n_samples),
            'mpg': np.random.uniform(4, 12, n_samples)
        }

        df = pd.DataFrame(data)

        # Create realistic correlations
        # Older vehicles tend to have more repairs and lower health
        df.loc[df['age_years'] > 10, 'repair_count_12m'] += np.random.randint(2, 5, (df['age_years'] > 10).sum())
        df.loc[df['age_years'] > 10, 'health_score'] -= np.random.uniform(10, 25, (df['age_years'] > 10).sum())

        # More repairs = higher costs
        df['maintenance_cost_12m'] = df['maintenance_cost_12m'] + (df['repair_count_12m'] * 1500)

        # More faults = more downtime
        df['downtime_days_12m'] = df['downtime_days_12m'] + (df['fault_count'] * 2)

        # Clamp values to realistic ranges
        df['health_score'] = df['health_score'].clip(15, 100)
        df['repair_count_12m'] = df['repair_count_12m'].clip(0, 15)
        df['fault_count'] = df['fault_count'].clip(0, 20)

        logger.info(f"Generated {n_samples} synthetic training samples")
        return df

    def prepare_features(self, vehicles_df):
        """Convert vehicle data to ML features"""

        # Ensure all required features exist
        for feature in self.feature_names:
            if feature not in vehicles_df.columns:
                vehicles_df[feature] = 0

        X = vehicles_df[self.feature_names].copy()

        # Handle missing values
        X = X.fillna(X.median())

        return X

    def calculate_failure_risk_target(self, df):
        """Calculate target failure risk scores based on multiple factors"""

        # Normalize each factor to 0-100 scale
        age_factor = (df['age_years'] / 20 * 100).clip(0, 100)
        repair_factor = (df['repair_count_12m'] / 10 * 100).clip(0, 100)
        health_factor = (100 - df['health_score']).clip(0, 100)
        fault_factor = (df['fault_count'] / 10 * 100).clip(0, 100)
        downtime_factor = (df['downtime_days_12m'] / 30 * 100).clip(0, 100)

        # Weighted combination
        risk_score = (
            age_factor * 0.20 +
            repair_factor * 0.25 +
            health_factor * 0.30 +
            fault_factor * 0.15 +
            downtime_factor * 0.10
        )

        # Add some noise for realism
        noise = np.random.normal(0, 5, len(risk_score))
        risk_score = (risk_score + noise).clip(0, 100)

        return risk_score

    def calculate_months_to_failure_target(self, df):
        """Calculate target months until failure based on health trajectory"""

        def estimate_months(row):
            health = row['health_score']
            age = row['age_years']
            repairs = row['repair_count_12m']
            faults = row['fault_count']

            # Base months from health score
            if health < 30:
                base_months = np.random.randint(1, 4)
            elif health < 50:
                base_months = np.random.randint(3, 8)
            elif health < 65:
                base_months = np.random.randint(6, 14)
            elif health < 80:
                base_months = np.random.randint(12, 20)
            else:
                base_months = np.random.randint(18, 30)

            # Adjust for age
            if age > 15:
                base_months = int(base_months * 0.7)
            elif age > 10:
                base_months = int(base_months * 0.85)

            # Adjust for repair history
            if repairs > 6:
                base_months = int(base_months * 0.75)
            elif repairs > 3:
                base_months = int(base_months * 0.9)

            return max(1, min(36, base_months))

        return df.apply(estimate_months, axis=1)

    def train_failure_risk_model(self, vehicles_df):
        """Train model to predict failure risk (0-100)"""

        try:
            logger.info("Training failure risk model...")

            X = self.prepare_features(vehicles_df)
            y = self.calculate_failure_risk_target(vehicles_df)

            # Scale features
            X_scaled = self.scaler.fit_transform(X)

            # Split data
            X_train, X_test, y_train, y_test = train_test_split(
                X_scaled, y, test_size=0.2, random_state=42
            )

            # Train gradient boosting model
            self.failure_risk_model = GradientBoostingRegressor(
                n_estimators=100,
                max_depth=5,
                learning_rate=0.1,
                random_state=42
            )
            self.failure_risk_model.fit(X_train, y_train)

            # Evaluate
            y_pred = self.failure_risk_model.predict(X_test)
            mae = mean_absolute_error(y_test, y_pred)
            r2 = r2_score(y_test, y_pred)

            # Feature importance
            importance = dict(zip(self.feature_names, self.failure_risk_model.feature_importances_))

            self.training_metrics['failure_risk'] = {
                'model_name': 'failure_risk_model',
                'training_date': datetime.now().isoformat(),
                'samples_used': len(X),
                'r2_score': round(r2, 4),
                'mean_absolute_error': round(mae, 4),
                'feature_importance': {k: round(v, 4) for k, v in importance.items()}
            }

            logger.info(f"Failure risk model trained - R2: {r2:.4f}, MAE: {mae:.4f}")
            return self.failure_risk_model

        except Exception as e:
            logger.error(f"Failed to train failure risk model: {e}")
            raise

    def train_months_to_failure_model(self, vehicles_df):
        """Train model to predict months until failure"""

        try:
            logger.info("Training months to failure model...")

            X = self.prepare_features(vehicles_df)
            y = self.calculate_months_to_failure_target(vehicles_df)

            # Use already-fitted scaler
            X_scaled = self.scaler.transform(X)

            # Split data
            X_train, X_test, y_train, y_test = train_test_split(
                X_scaled, y, test_size=0.2, random_state=42
            )

            # Train random forest model
            self.months_to_failure_model = RandomForestRegressor(
                n_estimators=100,
                max_depth=8,
                random_state=42
            )
            self.months_to_failure_model.fit(X_train, y_train)

            # Evaluate
            y_pred = self.months_to_failure_model.predict(X_test)
            mae = mean_absolute_error(y_test, y_pred)
            r2 = r2_score(y_test, y_pred)

            # Feature importance
            importance = dict(zip(self.feature_names, self.months_to_failure_model.feature_importances_))

            self.training_metrics['months_to_failure'] = {
                'model_name': 'months_to_failure_model',
                'training_date': datetime.now().isoformat(),
                'samples_used': len(X),
                'r2_score': round(r2, 4),
                'mean_absolute_error': round(mae, 4),
                'feature_importance': {k: round(v, 4) for k, v in importance.items()}
            }

            logger.info(f"Months to failure model trained - R2: {r2:.4f}, MAE: {mae:.4f}")
            return self.months_to_failure_model

        except Exception as e:
            logger.error(f"Failed to train months to failure model: {e}")
            raise

    def train_cost_prediction_model(self, vehicles_df):
        """Train model to predict repair/maintenance costs"""

        try:
            logger.info("Training cost prediction model...")

            X = self.prepare_features(vehicles_df)

            # Target: predicted annual costs based on risk factors
            risk_scores = self.calculate_failure_risk_target(vehicles_df)
            base_costs = vehicles_df['maintenance_cost_12m'].values

            # Higher risk = projected higher costs
            y = base_costs * (1 + (risk_scores / 100) * 0.5)

            X_scaled = self.scaler.transform(X)

            X_train, X_test, y_train, y_test = train_test_split(
                X_scaled, y, test_size=0.2, random_state=42
            )

            self.cost_prediction_model = GradientBoostingRegressor(
                n_estimators=80,
                max_depth=4,
                learning_rate=0.1,
                random_state=42
            )
            self.cost_prediction_model.fit(X_train, y_train)

            y_pred = self.cost_prediction_model.predict(X_test)
            mae = mean_absolute_error(y_test, y_pred)
            r2 = r2_score(y_test, y_pred)

            self.training_metrics['cost_prediction'] = {
                'model_name': 'cost_prediction_model',
                'training_date': datetime.now().isoformat(),
                'samples_used': len(X),
                'r2_score': round(r2, 4),
                'mean_absolute_error': round(mae, 4)
            }

            logger.info(f"Cost prediction model trained - R2: {r2:.4f}, MAE: ${mae:.2f}")
            return self.cost_prediction_model

        except Exception as e:
            logger.error(f"Failed to train cost prediction model: {e}")
            raise

    def train_all_models(self, vehicles_df=None):
        """Train all models with provided or synthetic data"""

        if vehicles_df is None or len(vehicles_df) < 50:
            logger.info("Insufficient data, generating synthetic training data...")
            vehicles_df = self.generate_synthetic_training_data(500)

        self.train_failure_risk_model(vehicles_df)
        self.train_months_to_failure_model(vehicles_df)
        self.train_cost_prediction_model(vehicles_df)

        self.is_trained = True
        logger.info("All models trained successfully")

        return self.training_metrics

    def save_models(self, path='./models'):
        """Save trained models to disk"""

        os.makedirs(path, exist_ok=True)

        if self.failure_risk_model:
            joblib.dump(self.failure_risk_model, f'{path}/failure_risk_model.pkl')
        if self.months_to_failure_model:
            joblib.dump(self.months_to_failure_model, f'{path}/months_to_failure_model.pkl')
        if self.cost_prediction_model:
            joblib.dump(self.cost_prediction_model, f'{path}/cost_prediction_model.pkl')

        joblib.dump(self.scaler, f'{path}/scaler.pkl')
        joblib.dump(self.training_metrics, f'{path}/training_metrics.pkl')

        logger.info(f"Models saved to {path}")

    def load_models(self, path='./models'):
        """Load trained models from disk"""

        try:
            self.failure_risk_model = joblib.load(f'{path}/failure_risk_model.pkl')
            self.months_to_failure_model = joblib.load(f'{path}/months_to_failure_model.pkl')
            self.cost_prediction_model = joblib.load(f'{path}/cost_prediction_model.pkl')
            self.scaler = joblib.load(f'{path}/scaler.pkl')
            self.training_metrics = joblib.load(f'{path}/training_metrics.pkl')

            self.is_trained = True
            logger.info(f"Models loaded from {path}")
            return True

        except FileNotFoundError:
            logger.warning(f"No models found at {path}, training required")
            return False
        except Exception as e:
            logger.error(f"Failed to load models: {e}")
            return False


if __name__ == '__main__':
    # Train and save models
    trainer = MLTrainer()
    metrics = trainer.train_all_models()
    trainer.save_models()

    print("\nTraining Complete!")
    print(f"Failure Risk Model R2: {metrics['failure_risk']['r2_score']}")
    print(f"Months to Failure Model R2: {metrics['months_to_failure']['r2_score']}")
    print(f"Cost Prediction Model R2: {metrics['cost_prediction']['r2_score']}")
