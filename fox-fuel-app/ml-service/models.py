"""
Fox Fuel ML Service - Data Models
Week 7 Implementation
"""

from dataclasses import dataclass, asdict
from datetime import datetime
from typing import List, Optional


@dataclass
class VehicleData:
    """Input data for vehicle prediction"""
    vehicle_id: str
    vehicle_number: str
    age_years: float
    mileage: int
    health_score: float
    repair_count_12m: int
    maintenance_cost_12m: float
    downtime_days_12m: int
    fault_count: int
    mpg: float

    def to_dict(self):
        return asdict(self)


@dataclass
class PredictionResult:
    """Prediction output for a single vehicle"""
    vehicle_id: str
    vehicle_number: str
    failure_risk_score: float  # 0-100
    months_until_failure: Optional[int]  # None if >24 months
    predicted_failure_type: str  # 'engine', 'transmission', 'electrical', etc.
    confidence: float  # 0-1
    recommended_action: str  # 'immediate', 'next_quarter', 'next_year', 'monitor'
    estimated_repair_cost: float
    risk_factors: List[str]  # List of contributing factors

    def to_dict(self):
        return asdict(self)


@dataclass
class FleetForecast:
    """Fleet-wide prediction summary"""
    forecast_date: str
    total_vehicles: int
    at_risk_count: int  # failure risk > 70
    high_priority_count: int  # failure risk 50-70
    normal_count: int  # failure risk < 50
    predicted_annual_costs: float
    predicted_replacements_needed: int
    confidence: float
    top_risks: List[str]  # Vehicle numbers with highest risk

    def to_dict(self):
        return asdict(self)


@dataclass
class TrainingMetrics:
    """Metrics from model training"""
    model_name: str
    training_date: str
    samples_used: int
    r2_score: float
    mean_absolute_error: float
    feature_importance: dict

    def to_dict(self):
        return asdict(self)
