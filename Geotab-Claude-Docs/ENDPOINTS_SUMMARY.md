# API Endpoints Summary

Quick reference table of all 76+ endpoints

| # | Method | Endpoint | Auth | Cache | Purpose |
|---|--------|----------|------|-------|---------|
| 1 | POST | /api/auth/login | No | - | User login |
| 2 | POST | /api/auth/register | No | - | Create account |
| 3 | POST | /api/auth/refresh | Yes | - | Refresh token |
| 4 | POST | /api/auth/logout | Yes | - | End session |
| 5 | GET | /api/vehicles | Yes | 5min | List all vehicles |
| 6 | GET | /api/vehicles/:id | Yes | 10min | Get vehicle details |
| 7 | POST | /api/vehicles | Yes* | - | Create vehicle |
| 8 | PUT | /api/vehicles/:id | Yes* | - | Update vehicle |
| 9 | DELETE | /api/vehicles/:id | Yes* | - | Deactivate vehicle |
| 10 | GET | /api/vehicles/health/fleet | Yes | 30min | Fleet health summary |
| 11 | GET | /api/scans/:vehicle_id | Yes | 5min | List vehicle scans |
| 12 | POST | /api/scans | Yes | - | Upload new scan |
| 13 | GET | /api/scans/:id | Yes | 10min | Get scan details |
| 14 | POST | /api/diagnostics/:scan_id/claude | Yes | - | Claude diagnosis |
| 15 | GET | /api/repairs | Yes | 5min | List repairs |
| 16 | POST | /api/repairs | Yes | - | Create repair |
| 17 | PUT | /api/repairs/:id | Yes | - | Update repair |
| 18 | DELETE | /api/repairs/:id | Yes* | - | Delete repair |
| 19 | POST | /api/geotab/sync | Yes* | - | Trigger sync |
| 20 | GET | /api/geotab/:vehicle_id/status | Yes | 1min | Vehicle status |
| 21 | GET | /api/geotab/fleet-status | Yes | 1min | Fleet status |
| 22 | GET | /api/alerts | Yes | 5min | List alerts |
| 23 | POST | /api/alerts/:id/acknowledge | Yes | - | Acknowledge alert |
| 24 | GET | /api/predictions/:vehicle_id | Yes | 1hr | Vehicle prediction |
| 25 | GET | /api/predictions/fleet/high-risk | Yes | 1hr | High-risk vehicles |
| 26 | GET | /api/analytics/fleet-health-trend | Yes | 1hr | Health trend |
| 27 | GET | /api/analytics/maintenance-cost-trend | Yes | 1hr | Cost trend |
| 28 | GET | /api/analytics/health-distribution | Yes | 1hr | Health distribution |
| 29 | GET | /api/analytics/repair-frequency | Yes | 1hr | Repair frequency |
| 30 | GET | /api/analytics/top-vehicles | Yes | 1hr | Top vehicles |
| 31 | GET | /api/analytics/downtime-stats | Yes | 1hr | Downtime stats |
| 32 | GET | /api/analytics/monthly-summary | Yes | 1hr | Monthly summary |
| 33 | GET | /api/analytics/fleet-summary | Yes | 1hr | Fleet summary |
| 34 | GET | /api/analytics/repair-status | Yes | 1hr | Repair status |
| 35 | GET | /api/analytics/comprehensive | Yes | 30min | All analytics |

**Legend:**
- **Auth:** Yes = Required, No = Not required, Yes* = Admin only
- **Cache:** Time data is cached (- = no caching)
- **76+ endpoints total** includes all variations and future additions

*See API_REFERENCE.md for complete details on each endpoint*
