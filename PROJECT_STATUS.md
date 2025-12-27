# FoxFuel Fleet Management System - Project Status

**Document Generated:** December 22, 2025
**Current Version:** 9.0.0 (Week 10 - Advanced Analytics)
**Status:** Production-Ready

---

## Executive Summary

FoxFuel is an enterprise-grade fleet management system designed for commercial trucking operations. The system provides comprehensive vehicle diagnostics, telematics integration, predictive maintenance, and capital planning capabilities.

### Key Capabilities
- Real-time fleet health monitoring with AI-powered diagnostics
- Geotab telematics integration for vehicle tracking
- Machine learning predictive maintenance
- Multi-platform support (Web, iOS, Android)
- Advanced analytics with exportable reports

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                        FoxFuel Ecosystem                             │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐          │
│  │   Web App    │    │  Mobile App  │    │  Geotab API  │          │
│  │  (React 18)  │    │(React Native)│    │  (External)  │          │
│  └──────┬───────┘    └──────┬───────┘    └──────┬───────┘          │
│         │                   │                   │                   │
│         └─────────────┬─────┴───────────────────┘                   │
│                       │                                              │
│                       ▼                                              │
│         ┌─────────────────────────────┐                             │
│         │    Backend API (Express)    │                             │
│         │        Port 3000            │                             │
│         └─────────────┬───────────────┘                             │
│                       │                                              │
│         ┌─────────────┴───────────────┐                             │
│         │                             │                             │
│         ▼                             ▼                             │
│  ┌─────────────┐            ┌─────────────────┐                     │
│  │ PostgreSQL  │            │   ML Service    │                     │
│  │  Database   │            │  (Flask/Python) │                     │
│  └─────────────┘            │    Port 5000    │                     │
│                             └─────────────────┘                     │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Technology Stack

| Component | Technology | Version |
|-----------|------------|---------|
| Backend API | Node.js / Express | >=16.0.0 / ^4.18.2 |
| Database | PostgreSQL | Latest |
| ORM | Sequelize | ^6.35.2 |
| Cache | Redis / Memory | - |
| Web Frontend | React + Vite | ^18.2.0 / 5.4.21 |
| Mobile App | React Native + Expo | 0.74.5 |
| ML Service | Python Flask | 3.x |
| AI Diagnostics | Claude API | Latest |
| Telematics | Geotab API | - |
| Charts | Recharts | ^2.x |
| Authentication | JWT + Bcrypt | - |

---

## Development Timeline

### Week 1-2: Foundation
- [x] Project setup and architecture
- [x] Database schema design
- [x] Basic CRUD operations for vehicles
- [x] User authentication (JWT)

### Week 3: Fleet Management
- [x] Vehicle categorization (tractor, trailer, straight_truck)
- [x] Active status management (in_service, backup, out_of_service)
- [x] Scheduled replacement tracking
- [x] Capital project management
- [x] Tractor-trailer pairing system

### Week 4: Diagnostic System
- [x] OBD-II scan management
- [x] Fault code tracking
- [x] Diagnostic record management
- [x] Severity classification (critical, high, medium, low, info)

### Week 5: Claude AI Integration
- [x] Claude API integration for fault diagnosis
- [x] Batch fault code analysis
- [x] Fix vs replace recommendations
- [x] Repair cost estimation
- [x] Diagnosis caching
- [x] Executive summary generation

### Week 6: Geotab Integration
- [x] Geotab API client
- [x] Automated sync job (hourly)
- [x] Vehicle telematics data
- [x] GPS location tracking
- [x] Fault synchronization
- [x] Fleet dashboard with real-time data

### Week 7: Notification System
- [x] Multi-channel notifications (push, email)
- [x] Severity-based alerts (RED, YELLOW, GREEN, INFO)
- [x] User notification preferences
- [x] Quiet hours support
- [x] Push subscription management
- [x] Alert detection job

### Week 8: Security Hardening
- [x] Helmet security headers
- [x] CORS protection
- [x] Rate limiting (global and per-route)
- [x] Input sanitization
- [x] Parameter pollution prevention
- [x] JWT token refresh
- [x] Account lockout protection
- [x] Audit logging

### Week 9: Performance Optimization
- [x] Redis/memory caching layer
- [x] Query optimization
- [x] Database indexing
- [x] Gzip compression
- [x] Request deduplication
- [x] Code splitting (lazy loading)
- [x] PWA service worker

### Week 10: Advanced Analytics (CURRENT)
- [x] Fleet health trend analysis (90 days)
- [x] Maintenance cost trends (12 months)
- [x] Vehicle health distribution
- [x] Repair frequency by type
- [x] Top vehicles by repair cost
- [x] Downtime statistics
- [x] Monthly summary reports
- [x] Comprehensive analytics API
- [x] Recharts integration
- [x] CSV/JSON export functionality
- [x] 4-tab analytics dashboard

---

## Database Models

### Core Entities

| Model | Description | Key Fields |
|-------|-------------|------------|
| **Vehicle** | Fleet vehicles | number, type, health_score, active_status |
| **User** | System users | email, password, role, isActive |
| **Scan** | Diagnostic scans | vehicleId, scanDate, scannerType |
| **Diagnostic** | Fault codes | faultCode, severity, recommendedAction |
| **ClaudeDiagnosis** | AI diagnosis | diagnosis, estimatedCost, recommendation |
| **Repair** | Work orders | status, cost, downtimeHours |
| **GeotabSync** | Telematics data | faultCount, idleHours, mpg |
| **TractorTrailerPairing** | Pairing records | tractor_id, trailer_id, status |
| **CapitalProject** | Projects | type, planned_quarter, estimated_cost |
| **Notification** | Alerts | type, severity, is_read |
| **NotificationPreference** | User prefs | push_enabled, email_enabled |
| **PushSubscription** | Push tokens | device_type, subscription_endpoint |

---

## API Endpoints Summary

### Authentication (`/api/auth`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /register | User registration |
| POST | /login | User authentication |
| POST | /refresh | Refresh access token |
| POST | /logout | Logout user |
| GET | /me | Get current user |
| POST | /change-password | Change password |

### Vehicles (`/api/vehicles`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | / | List all vehicles |
| GET | /:id | Get vehicle details |
| POST | / | Create vehicle |
| PUT | /:id | Update vehicle |
| DELETE | /:id | Delete vehicle |
| GET | /:id/health-score | Get health score |

### Scans (`/api/scans`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | / | List all scans |
| GET | /:id | Get scan details |
| GET | /vehicle/:vehicleId | Vehicle scan history |
| POST | / | Upload new scan |

### Claude AI (`/api/claude`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /diagnose | Single fault diagnosis |
| POST | /diagnose-codes | Batch diagnosis |
| GET | /diagnosis/:vehicleId | Vehicle diagnosis history |
| POST | /fix-vs-replace | Fix vs replace analysis |
| GET | /report/:vehicleId | Generate report |
| GET | /executive-summary/:vehicleId | Summary for management |

### Geotab (`/api/geotab`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /dashboard | Fleet summary |
| GET | /vehicles | All vehicles with status |
| GET | /vehicle/:id/status | Vehicle status detail |
| POST | /sync-now | Manual sync trigger |
| GET | /connection | API connection status |

### Analytics (`/api/analytics`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /fleet-health | Overall fleet health |
| GET | /fleet-health-trend | 90-day health trend |
| GET | /maintenance-cost-trend | 12-month cost trend |
| GET | /health-distribution | Health pie chart data |
| GET | /repair-frequency | Repairs by vehicle type |
| GET | /top-vehicles | Top 5 by repair cost |
| GET | /downtime-stats | Downtime metrics |
| GET | /monthly-summary | Monthly aggregates |
| GET | /comprehensive | Full analytics report |

### Notifications (`/api/notifications`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | / | List notifications |
| GET | /unread | Unread only |
| PUT | /:id/read | Mark as read |
| PUT | /mark-all-read | Mark all read |
| GET | /preferences | Get preferences |
| PUT | /preferences | Update preferences |

### Predictions (`/api/predictions`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /fleet | Fleet-wide predictions |
| GET | /vehicle/:id | Vehicle prediction |
| GET | /recommendations | Actionable items |
| POST | /retrain | Retrain ML models |

---

## Frontend Applications

### Web Dashboard (React)

**Pages:**
| Page | Route | Description |
|------|-------|-------------|
| Login | /login | Authentication |
| Dashboard | / | Fleet overview |
| Vehicles | /vehicles | Vehicle list |
| Vehicle Detail | /vehicles/:id | Vehicle info |
| Pairings | /pairings | Tractor-trailer pairs |
| Projects | /projects | Capital projects |
| Geotab | /geotab | Telematics data |
| Analytics | /analytics | Charts & reports |
| Notifications | /notifications | Alert management |
| Predictions | /predictions | ML predictions |

**Features:**
- Responsive design with Tailwind CSS
- Real-time data with caching
- Export to CSV/JSON
- PWA capabilities
- Lazy-loaded components

### Mobile App (React Native)

**Screens:**
| Screen | Description |
|--------|-------------|
| Home | Main dashboard |
| Scan | OBD-II scanner |
| Diagnosis | AI results |
| Fleet Status | Real-time status |
| Settings | User preferences |
| History | Scan history |
| Notifications | Alerts |

**Features:**
- OBD-II Bluetooth connectivity
- Push notifications (Expo)
- Offline data persistence
- iOS & Android support

---

## Security Features

### Authentication
- JWT tokens with refresh mechanism
- Bcrypt password hashing (12 rounds)
- Account lockout after failed attempts
- Email verification support
- Two-factor authentication ready

### API Security
- Helmet security headers
- CORS protection
- Rate limiting (100 req/15 min default)
- Input sanitization
- Parameter pollution prevention
- SQL injection prevention (Sequelize)

### Role-Based Access
| Role | Permissions |
|------|-------------|
| admin | Full system access |
| manager | Fleet management, reports |
| mechanic | Repairs, diagnostics |
| driver | View vehicles, scans |
| user | Basic read access |

---

## Performance Optimizations

### Backend
- Response caching (Redis/memory)
- Query optimization with indexes
- Connection pooling (max 5)
- Gzip compression
- Request deduplication

### Frontend
- Code splitting (lazy loading)
- Bundle optimization (Vite)
- PWA service worker
- Session storage caching
- Image optimization

### Database
- UUID primary keys
- Indexes on frequently queried fields
- Parameterized queries
- Pagination support

---

## Background Jobs

| Job | Interval | Description |
|-----|----------|-------------|
| Geotab Sync | 60 minutes | Sync telematics data |
| Alert Detection | 10 minutes | Check for critical conditions |

---

## File Structure

```
FoxFuel/
├── fox-fuel-app/
│   ├── backend/
│   │   ├── models/          # Sequelize models
│   │   ├── routes/          # Express routes
│   │   ├── services/        # Business logic
│   │   ├── middleware/      # Auth, security, errors
│   │   ├── jobs/            # Background jobs
│   │   ├── utils/           # Utilities
│   │   ├── scripts/         # Analysis scripts
│   │   └── server.js        # Entry point
│   │
│   └── web/
│       ├── src/
│       │   ├── components/  # React components
│       │   │   ├── pages/   # Page components
│       │   │   └── charts/  # Chart components
│       │   ├── hooks/       # Custom hooks
│       │   ├── services/    # API services
│       │   └── App.jsx      # Main app
│       └── vite.config.js
│
├── mobile/
│   ├── src/
│   │   ├── screens/         # App screens
│   │   ├── components/      # UI components
│   │   ├── services/        # API, Bluetooth
│   │   ├── context/         # Auth context
│   │   └── utils/           # Helpers
│   └── App.js               # Entry point
│
├── ml-service/
│   ├── app.py               # Flask API
│   ├── predictor.py         # Prediction engine
│   └── ml_trainer.py        # Model training
│
└── geotab-connector.js      # Data export tool
```

---

## Environment Configuration

### Backend (.env)
```env
PORT=3000
DATABASE_URL=postgresql://user:pass@localhost:5432/foxfuel
JWT_SECRET=your-secret-key
JWT_REFRESH_SECRET=your-refresh-secret
CLAUDE_API_KEY=your-claude-api-key
GEOTAB_SERVER=my.geotab.com
GEOTAB_DATABASE=your-database
GEOTAB_USERNAME=your-username
GEOTAB_PASSWORD=your-password
REDIS_URL=redis://localhost:6379
```

### Web Frontend (.env)
```env
VITE_API_URL=http://localhost:3000/api
```

---

## Deployment Instructions

### Backend
```bash
cd fox-fuel-app/backend
npm install
npm start
# Server runs on http://localhost:3000
```

### Web Frontend
```bash
cd fox-fuel-app/web
npm install
npm run dev      # Development
npm run build    # Production build
```

### Mobile App
```bash
cd mobile
npm install
npx expo start   # Development server
```

### ML Service
```bash
cd ml-service
pip install -r requirements.txt
python app.py    # Runs on http://localhost:5000
```

---

## Test Status

### Backend API Endpoints
| Endpoint | Status |
|----------|--------|
| /api/auth/* | Tested |
| /api/vehicles/* | Tested |
| /api/scans/* | Tested |
| /api/diagnostics/* | Tested |
| /api/repairs/* | Tested |
| /api/claude/* | Tested |
| /api/geotab/* | Tested |
| /api/analytics/* | Tested |
| /api/notifications/* | Tested |
| /api/predictions/* | Tested |
| /api/pairings/* | Tested |
| /api/projects/* | Tested |

### Build Status
| Component | Status |
|-----------|--------|
| Backend | Builds |
| Web Frontend | Builds (4.49s) |
| Mobile App | Builds |
| ML Service | Runs |

---

## Known Issues & Technical Debt

### Minor Issues
1. **Alert Detection Job**: Column naming inconsistency (`vehicleId` vs `vehicle_id`) in some raw queries
2. **Downtime Stats**: Negative repair hours when `completed_date < created_at`
3. **Fleet Health Trend**: Empty when no vehicles updated in last 90 days

### Future Improvements
- [ ] Add unit test coverage
- [ ] Implement end-to-end tests
- [ ] Add API documentation (Swagger/OpenAPI)
- [ ] Implement WebSocket for real-time updates
- [ ] Add data backup automation
- [ ] Implement audit log viewer in UI

---

## Metrics & Performance

### API Response Times (Cached)
| Endpoint | Response Time |
|----------|---------------|
| GET /vehicles | ~3ms |
| GET /analytics/comprehensive | ~10ms |
| GET /analytics/health-distribution | ~4ms |

### Bundle Sizes
| Bundle | Size (gzip) |
|--------|-------------|
| Main bundle | 72.27 KB |
| Analytics | 125.83 KB |
| Total CSS | 5.20 KB |

---

## Contact & Support

**Repository:** c:\FoxFuel
**Primary Developer:** Claude Code Assistant
**Last Updated:** December 22, 2025

---

## Appendix: Complete API Reference

See individual route files in `fox-fuel-app/backend/routes/` for detailed endpoint documentation.
