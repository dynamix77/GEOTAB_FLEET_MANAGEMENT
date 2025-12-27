# Fox Fuel Fleet Management System - API Reference

**Complete API Documentation** | 76+ Endpoints | All Secured & Optimized

---

## AUTHENTICATION ENDPOINTS

### POST /api/auth/login

Register and authenticate users.

**Description:** User login with email and password

**Authentication:** Not Required
**Rate Limit:** 5 requests per 15 minutes

**Request:**
```json
{
  "email": "user@foxfuel.com",
  "password": "SecurePassword123!"
}
```

**Response (200 OK):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expiresIn": 3600,
  "user": {
    "id": "uuid-here",
    "email": "user@foxfuel.com",
    "role": "admin"
  }
}
```

**Response (401 Unauthorized):**
```json
{
  "error": "Invalid credentials"
}
```

**Example cURL:**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@foxfuel.com","password":"SecurePassword123!"}'
```

**Notes:** 
- Account locked after 5 failed attempts (30-minute lockout)
- Password must be 12+ characters
- Token expires after 1 hour

---

### POST /api/auth/register

Register new user account.

**Description:** Create new user account with email and password

**Authentication:** Not Required
**Rate Limit:** 10 requests per 15 minutes

**Request:**
```json
{
  "email": "newuser@foxfuel.com",
  "password": "SecurePassword123!",
  "firstName": "John",
  "lastName": "Doe"
}
```

**Response (201 Created):**
```json
{
  "id": "uuid-here",
  "email": "newuser@foxfuel.com",
  "firstName": "John",
  "lastName": "Doe",
  "role": "technician"
}
```

**Response (409 Conflict):**
```json
{
  "error": "Email already registered"
}
```

**Example cURL:**
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email":"newuser@foxfuel.com",
    "password":"SecurePassword123!",
    "firstName":"John",
    "lastName":"Doe"
  }'
```

**Notes:**
- Email must be unique
- Password requirements: 12+ chars, uppercase, lowercase, number, symbol
- Role defaults to 'technician'

---

### POST /api/auth/refresh

Refresh authentication token.

**Description:** Get new token using refresh mechanism

**Authentication:** Required (Bearer token)
**Rate Limit:** 20 requests per 15 minutes

**Response (200 OK):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expiresIn": 3600
}
```

**Example cURL:**
```bash
curl -X POST http://localhost:3000/api/auth/refresh \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

### POST /api/auth/logout

Logout user and invalidate token.

**Description:** End user session and revoke token

**Authentication:** Required (Bearer token)
**Rate Limit:** 10 requests per 15 minutes

**Response (200 OK):**
```json
{
  "message": "Successfully logged out"
}
```

---

## VEHICLE ENDPOINTS

### GET /api/vehicles

List all vehicles in fleet.

**Description:** Retrieve all 9 vehicles with basic information

**Authentication:** Required
**Rate Limit:** 100 requests per 15 minutes
**Cache:** 5 minutes

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": "uuid-1108",
      "number": "1108",
      "type": "tractor",
      "year": 2007,
      "make": "Freightliner",
      "model": "Classic",
      "vin": "1FUJA6CV07LZ43532",
      "mileage": 487230,
      "health_score": 30,
      "fuel_efficiency": 5.2,
      "is_active": true,
      "created_at": "2025-12-20T10:00:00Z",
      "updated_at": "2026-02-14T18:30:00Z"
    },
    {
      "id": "uuid-117",
      "number": "117",
      "type": "straight_truck",
      "year": 2010,
      "make": "International",
      "model": "PayStar",
      "vin": "1HTWGTBN1CU519127",
      "mileage": 445120,
      "health_score": 72,
      "fuel_efficiency": 5.8,
      "is_active": true,
      "created_at": "2025-12-20T10:00:00Z",
      "updated_at": "2026-02-14T18:30:00Z"
    }
  ],
  "count": 9,
  "cached": true
}
```

**Example cURL:**
```bash
curl -X GET http://localhost:3000/api/vehicles \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Notes:**
- Returns all 9 active vehicles
- Sorted by health_score (ascending = most critical first)
- health_score: 0-100 (GREEN: 80+, YELLOW: 60-79, RED: <60)

---

### GET /api/vehicles/:id

Get specific vehicle details.

**Description:** Retrieve detailed information for single vehicle

**Authentication:** Required
**Rate Limit:** 100 requests per 15 minutes
**Cache:** 10 minutes

**Parameters:**
- `id` (path): UUID of vehicle

**Response (200 OK):**
```json
{
  "id": "uuid-1108",
  "number": "1108",
  "type": "tractor",
  "year": 2007,
  "make": "Freightliner",
  "model": "Classic",
  "vin": "1FUJA6CV07LZ43532",
  "mileage": 487230,
  "health_score": 30,
  "fuel_efficiency": 5.2,
  "is_active": true,
  "last_scan_date": "2026-02-14T16:45:00Z",
  "recent_repairs": [
    {
      "id": "repair-001",
      "type": "fuel_system",
      "status": "completed",
      "cost": 450,
      "completed_date": "2026-02-10T14:00:00Z"
    }
  ],
  "recent_scans": [
    {
      "id": "scan-001",
      "scan_date": "2026-02-14T16:45:00Z",
      "fault_code_count": 3
    }
  ]
}
```

**Response (404 Not Found):**
```json
{
  "error": "Vehicle not found"
}
```

**Example cURL:**
```bash
curl -X GET http://localhost:3000/api/vehicles/uuid-1108 \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

### POST /api/vehicles

Create new vehicle record.

**Description:** Add new vehicle to fleet

**Authentication:** Required (Admin only)
**Rate Limit:** 50 requests per 15 minutes

**Request:**
```json
{
  "number": "120",
  "type": "tractor",
  "year": 2025,
  "make": "Freightliner",
  "model": "Cascadia",
  "vin": "1FUJA6CV25LZ43533",
  "mileage": 100,
  "fuel_efficiency": 6.5
}
```

**Response (201 Created):**
```json
{
  "id": "uuid-120",
  "number": "120",
  "type": "tractor",
  "year": 2025,
  "make": "Freightliner",
  "model": "Cascadia",
  "vin": "1FUJA6CV25LZ43533",
  "mileage": 100,
  "health_score": 95,
  "fuel_efficiency": 6.5,
  "is_active": true
}
```

---

### PUT /api/vehicles/:id

Update vehicle information.

**Description:** Modify vehicle details

**Authentication:** Required (Admin only)
**Rate Limit:** 50 requests per 15 minutes

**Request:**
```json
{
  "mileage": 500000,
  "fuel_efficiency": 5.5
}
```

**Response (200 OK):**
```json
{
  "id": "uuid-1108",
  "number": "1108",
  "updated_at": "2026-02-14T20:00:00Z"
}
```

---

### DELETE /api/vehicles/:id

Deactivate vehicle from fleet.

**Description:** Remove vehicle from active service

**Authentication:** Required (Admin only)
**Rate Limit:** 20 requests per 15 minutes

**Response (200 OK):**
```json
{
  "message": "Vehicle deactivated",
  "id": "uuid-1108"
}
```

---

### GET /api/vehicles/health/fleet

Get fleet-wide health summary.

**Description:** Overall fleet health metrics

**Authentication:** Required
**Rate Limit:** 100 requests per 15 minutes
**Cache:** 30 minutes

**Response (200 OK):**
```json
{
  "fleet_health_score": 83.2,
  "total_vehicles": 9,
  "excellent_count": 5,
  "good_count": 4,
  "fair_count": 0,
  "poor_count": 0,
  "at_risk_vehicles": [
    {
      "number": "1108",
      "health_score": 30,
      "reason": "High fault count and age"
    }
  ],
  "average_age": 12.4,
  "highest_risk_vehicle": "1108",
  "cached": true
}
```

---

## SCAN ENDPOINTS

### GET /api/scans/:vehicle_id

Get all scans for vehicle.

**Description:** List all OBD scans for specific vehicle

**Authentication:** Required
**Rate Limit:** 100 requests per 15 minutes

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": "scan-001",
      "vehicle_id": "uuid-1108",
      "scan_date": "2026-02-14T16:45:00Z",
      "scanner_type": "ANCEL_HD120",
      "fault_code_count": 3,
      "uploaded_by": "john@foxfuel.com",
      "freeze_frame_data": {
        "engine_load": "45%",
        "rpm": 1200,
        "temperature": 185
      }
    }
  ],
  "count": 15
}
```

---

### POST /api/scans

Upload new vehicle scan.

**Description:** Submit OBD-II scan results from ANCEL HD120

**Authentication:** Required
**Rate Limit:** 50 requests per 15 minutes

**Request:**
```json
{
  "vehicle_id": "uuid-1108",
  "scanner_type": "ANCEL_HD120",
  "fault_codes": ["P0087", "P0101"],
  "freeze_frame_data": {
    "engine_load": "45%",
    "rpm": 1200,
    "temperature": 185
  },
  "uploaded_by": "john@foxfuel.com"
}
```

**Response (201 Created):**
```json
{
  "id": "scan-001",
  "vehicle_id": "uuid-1108",
  "scan_date": "2026-02-14T16:45:00Z",
  "fault_code_count": 2,
  "status": "pending_diagnosis"
}
```

---

### GET /api/scans/:id

Get specific scan details.

**Description:** Retrieve complete scan information

**Authentication:** Required
**Rate Limit:** 100 requests per 15 minutes

**Response (200 OK):**
```json
{
  "id": "scan-001",
  "vehicle_id": "uuid-1108",
  "scan_date": "2026-02-14T16:45:00Z",
  "scanner_type": "ANCEL_HD120",
  "fault_codes": ["P0087", "P0101"],
  "fault_code_count": 2,
  "freeze_frame_data": {
    "engine_load": "45%",
    "rpm": 1200,
    "temperature": 185
  },
  "diagnostics_completed": true
}
```

---

## DIAGNOSTIC ENDPOINTS

### POST /api/diagnostics/:scan_id/claude

Analyze fault codes with Claude AI.

**Description:** Send OBD codes to Claude for AI-powered diagnosis

**Authentication:** Required
**Rate Limit:** 50 requests per 15 minutes

**Response (200 OK):**
```json
{
  "scan_id": "scan-001",
  "fault_codes": [
    {
      "code": "P0087",
      "description": "Fuel Rail Pressure Too Low",
      "severity": "YELLOW",
      "probable_issue": "Fuel filter restriction or weak fuel pump",
      "claude_diagnosis": "Cold start issue likely fuel system strain. Typical for aged fuel system under cold load.",
      "recommended_action": "Plan fuel filter replacement + pressure test before next route",
      "estimated_cost": 450,
      "timing": "Fix before next shift"
    },
    {
      "code": "P0101",
      "description": "Mass or Volume Air Flow Circuit Range/Performance",
      "severity": "GREEN",
      "probable_issue": "MAF sensor needs cleaning",
      "claude_diagnosis": "Minor air flow sensor issue. Common maintenance item.",
      "recommended_action": "Monitor, schedule cleaning at next service",
      "estimated_cost": 120,
      "timing": "Can wait for scheduled maintenance"
    }
  ],
  "overall_severity": "YELLOW",
  "recommendation": "Schedule fuel system service before next long routes"
}
```

---

## REPAIR ENDPOINTS

### GET /api/repairs

List all repairs.

**Description:** Get all repair records across fleet

**Authentication:** Required
**Rate Limit:** 100 requests per 15 minutes

**Query Parameters:**
- `status`: "planned", "in_progress", "completed"
- `vehicle_id`: Filter by vehicle
- `limit`: Max results (default 25)

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": "repair-001",
      "vehicle_id": "uuid-1108",
      "diagnostic_id": "diagnostic-001",
      "repair_type": "fuel_system",
      "status": "completed",
      "cost": 450,
      "completed_date": "2026-02-10T14:00:00Z",
      "downtime_hours": 4,
      "notes": "Replaced fuel filter, tested pressure"
    }
  ],
  "count": 45,
  "total_cost": 8450
}
```

---

### POST /api/repairs

Create new repair record.

**Description:** Log repair work and costs

**Authentication:** Required
**Rate Limit:** 50 requests per 15 minutes

**Request:**
```json
{
  "vehicle_id": "uuid-1108",
  "diagnostic_id": "diagnostic-001",
  "repair_type": "fuel_system",
  "status": "planned",
  "estimated_cost": 450,
  "notes": "Fuel filter replacement recommended"
}
```

**Response (201 Created):**
```json
{
  "id": "repair-001",
  "vehicle_id": "uuid-1108",
  "status": "planned",
  "created_at": "2026-02-14T20:00:00Z"
}
```

---

### PUT /api/repairs/:id

Update repair record.

**Description:** Update repair status and costs

**Authentication:** Required
**Rate Limit:** 50 requests per 15 minutes

**Request:**
```json
{
  "status": "completed",
  "cost": 450,
  "downtime_hours": 4,
  "completed_date": "2026-02-14T14:00:00Z"
}
```

**Response (200 OK):**
```json
{
  "id": "repair-001",
  "status": "completed",
  "updated_at": "2026-02-14T20:00:00Z"
}
```

---

## GEOTAB SYNC ENDPOINTS

### POST /api/geotab/sync

Trigger manual Geotab data sync.

**Description:** Fetch latest data from Geotab (normally hourly)

**Authentication:** Required (Admin only)
**Rate Limit:** 10 requests per 15 minutes

**Response (200 OK):**
```json
{
  "synced_vehicles": 9,
  "faults_detected": 11,
  "sync_timestamp": "2026-02-14T20:30:00Z",
  "new_faults": [
    {
      "vehicle_number": "1108",
      "fault_code": "P0087",
      "timestamp": "2026-02-14T20:15:00Z"
    }
  ]
}
```

---

### GET /api/geotab/:vehicle_id/status

Get real-time vehicle status from Geotab.

**Description:** Live vehicle location, idle time, speed

**Authentication:** Required
**Rate Limit:** 100 requests per 15 minutes

**Response (200 OK):**
```json
{
  "vehicle_number": "1108",
  "status": "in_service",
  "location": {
    "latitude": 40.7128,
    "longitude": -74.0060,
    "address": "New York, NY"
  },
  "speed": 45,
  "idle_time_minutes": 12,
  "fault_count": 3,
  "last_update": "2026-02-14T20:28:00Z"
}
```

---

### GET /api/geotab/fleet-status

Get status of all vehicles.

**Description:** Real-time fleet overview

**Authentication:** Required
**Rate Limit:** 100 requests per 15 minutes
**Cache:** 1 minute

**Response (200 OK):**
```json
{
  "total_vehicles": 9,
  "in_service": 7,
  "idle": 1,
  "offline": 1,
  "total_faults": 11,
  "vehicles": [
    {
      "number": "1108",
      "status": "in_service",
      "speed": 45,
      "idle_time_minutes": 12,
      "faults": 3
    }
  ],
  "timestamp": "2026-02-14T20:28:00Z"
}
```

---

## ALERT ENDPOINTS

### GET /api/alerts

List all system alerts.

**Description:** Get all fault, offline, and health alerts

**Authentication:** Required
**Rate Limit:** 100 requests per 15 minutes

**Query Parameters:**
- `status`: "new", "acknowledged", "resolved"
- `type`: "fault", "offline", "health_drop"
- `vehicle_id`: Filter by vehicle

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": "alert-001",
      "type": "fault",
      "vehicle_number": "1108",
      "fault_code": "P0087",
      "severity": "YELLOW",
      "message": "Fuel Rail Pressure Too Low",
      "created_at": "2026-02-14T20:15:00Z",
      "status": "new",
      "acknowledged_by": null
    }
  ],
  "count": 23,
  "unacknowledged": 5
}
```

---

### POST /api/alerts/:id/acknowledge

Mark alert as read.

**Description:** Acknowledge alert notification

**Authentication:** Required
**Rate Limit:** 50 requests per 15 minutes

**Response (200 OK):**
```json
{
  "id": "alert-001",
  "status": "acknowledged",
  "acknowledged_by": "john@foxfuel.com",
  "acknowledged_at": "2026-02-14T20:20:00Z"
}
```

---

## ML PREDICTION ENDPOINTS

### GET /api/predictions/:vehicle_id

Get failure predictions for vehicle.

**Description:** ML model predictions for failure risk and timeline

**Authentication:** Required
**Rate Limit:** 100 requests per 15 minutes
**Cache:** 1 hour

**Response (200 OK):**
```json
{
  "vehicle_number": "1108",
  "failure_risk_score": 92,
  "risk_level": "CRITICAL",
  "predicted_months_to_failure": 1.2,
  "predicted_failure_date": "2026-03-21T00:00:00Z",
  "primary_failure_mode": "Fuel System",
  "supporting_factors": [
    "18 years old",
    "487K miles",
    "8 major repairs in 12 months",
    "Recent P0087 fault code"
  ],
  "recommended_action": "Schedule replacement immediately",
  "estimated_repair_cost_if_kept": 2400,
  "model_confidence": 0.94
}
```

---

### GET /api/predictions/fleet/high-risk

Get all high-risk vehicles.

**Description:** Vehicles predicted to fail within 3 months

**Authentication:** Required
**Rate Limit:** 100 requests per 15 minutes

**Response (200 OK):**
```json
{
  "high_risk_vehicles": [
    {
      "vehicle_number": "1108",
      "failure_risk": 92,
      "months_to_failure": 1.2,
      "primary_issue": "Fuel System"
    },
    {
      "vehicle_number": "T102",
      "failure_risk": 68,
      "months_to_failure": 2.8,
      "primary_issue": "Trailer Suspension"
    }
  ],
  "count": 2,
  "recommendation": "Prioritize replacement planning"
}
```

---

## ANALYTICS ENDPOINTS

### GET /api/analytics/fleet-health-trend

Fleet health trend (90 days).

**Description:** Historical fleet health scores

**Authentication:** Required
**Rate Limit:** 100 requests per 15 minutes
**Cache:** 1 hour

**Response (200 OK):**
```json
{
  "data": [
    {
      "date": "2025-11-16",
      "avg_health": 78.2,
      "vehicle_count": 9
    },
    {
      "date": "2025-11-17",
      "avg_health": 78.5,
      "vehicle_count": 9
    },
    {
      "date": "2026-02-14",
      "avg_health": 83.2,
      "vehicle_count": 9
    }
  ],
  "current_trend": "improving",
  "cached": true
}
```

---

### GET /api/analytics/maintenance-cost-trend

Maintenance costs (12 months).

**Description:** Monthly repair spending trends

**Authentication:** Required
**Rate Limit:** 100 requests per 15 minutes
**Cache:** 1 hour

**Response (200 OK):**
```json
{
  "data": [
    {
      "date": "2025-02-01",
      "total_cost": 3200,
      "repair_count": 7,
      "avg_cost": 457
    },
    {
      "date": "2026-02-01",
      "total_cost": 2100,
      "repair_count": 5,
      "avg_cost": 420
    }
  ],
  "total_annual_cost": 45600,
  "trend": "declining"
}
```

---

### GET /api/analytics/top-vehicles

Top 5 vehicles by repair cost.

**Description:** Most expensive vehicles to maintain

**Authentication:** Required
**Rate Limit:** 100 requests per 15 minutes
**Cache:** 1 hour

**Response (200 OK):**
```json
{
  "data": [
    {
      "number": "1108",
      "type": "tractor",
      "year": 2007,
      "repair_count": 18,
      "total_cost": 8450,
      "avg_cost": 469
    }
  ],
  "count": 5
}
```

---

### GET /api/analytics/comprehensive

All analytics data combined.

**Description:** Complete analytics report (heavy query)

**Authentication:** Required
**Rate Limit:** 50 requests per 15 minutes
**Cache:** 30 minutes

**Response (200 OK):**
```json
{
  "health_trend": [...],
  "cost_trend": [...],
  "health_distribution": [...],
  "repair_frequency": [...],
  "top_vehicles": [...],
  "downtime_stats": [...],
  "monthly_summary": [...],
  "generated_at": "2026-02-14T20:30:00Z"
}
```

---

## ERROR RESPONSES

### 400 Bad Request
```json
{
  "error": "Bad Request",
  "message": "Invalid input format",
  "details": {
    "field": "email",
    "issue": "Invalid email format"
  }
}
```

### 401 Unauthorized
```json
{
  "error": "Unauthorized",
  "message": "Token missing or invalid"
}
```

### 403 Forbidden
```json
{
  "error": "Forbidden",
  "message": "Insufficient permissions for this action"
}
```

### 404 Not Found
```json
{
  "error": "Not Found",
  "message": "Resource does not exist"
}
```

### 429 Too Many Requests
```json
{
  "error": "Rate Limit Exceeded",
  "message": "Too many requests. Try again in 15 minutes",
  "retry_after": 900
}
```

### 500 Internal Server Error
```json
{
  "error": "Internal Server Error",
  "message": "An unexpected error occurred"
}
```

---

## RESPONSE HEADERS (ALL RESPONSES)

```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 87
X-RateLimit-Reset: 1645000800
X-Response-Time: 8.6ms
X-Cache-Hit: true
```

---

## BEST PRACTICES

### Authentication
Always include Authorization header:
```
Authorization: Bearer YOUR_JWT_TOKEN
```

### Pagination
Large results support pagination:
```
GET /api/vehicles?limit=10&offset=0
```

### Filtering
Most endpoints support filtering:
```
GET /api/repairs?status=completed&vehicle_id=uuid-1108
```

### Sorting
Request specific ordering:
```
GET /api/repairs?sort=completed_date:desc
```

---

**API Version:** 10.0.0 | **Last Updated:** February 14, 2026 | **Status:** Production Ready
