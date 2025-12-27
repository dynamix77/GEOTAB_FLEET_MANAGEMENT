# Deployment Status

**Last Updated:** December 22, 2025

## Services Overview

| Service | Port | Status | Technology |
|---------|------|--------|------------|
| Backend API | 3000 | Running | Node.js + Express |
| Web Dashboard | 5173 | Running | React + Vite |
| Mobile App | - | Development | React Native + Expo |
| ML Service | 5000 | Running | Python + Flask |
| Database | 5432 | Running | PostgreSQL |

## Backend API

```
URL: http://localhost:3000
Health Check: http://localhost:3000/health
API Base: http://localhost:3000/api
Version: 9.0.0
```

### Enabled Features
- Helmet security headers
- CORS protection
- Rate limiting (100 req/15 min)
- Input sanitization
- JWT authentication
- Gzip compression
- Response caching

### Background Jobs
| Job | Interval | Status |
|-----|----------|--------|
| Geotab Sync | 60 minutes | Active |
| Alert Detection | 10 minutes | Active |

## Web Dashboard

```
URL: http://localhost:5173
Build: Production-ready (Vite)
Bundle Size: ~200KB (main) + 125KB (analytics)
```

### Features
- Responsive design (Tailwind CSS)
- Lazy-loaded components
- PWA service worker
- Session caching
- Export (CSV/JSON)

## Database

```
Type: PostgreSQL
Tables: 13 models
Indexes: Optimized
Pooling: Max 5 connections
```

### Models
- Vehicle, User, Scan, Diagnostic
- ClaudeDiagnosis, Repair, GeotabSync
- TractorTrailerPairing, CapitalProject
- Notification, NotificationPreference
- PushSubscription, EmailQueue

## ML Service

```
URL: http://localhost:5000
Health Check: http://localhost:5000/health
Framework: Flask
```

### Endpoints
- `/api/predictions/fleet` - Fleet predictions
- `/api/predictions/vehicle/:id` - Vehicle prediction
- `/api/predictions/recommendations` - Action items

## Environment Requirements

### Backend
```env
PORT=3000
DATABASE_URL=postgresql://user:pass@localhost:5432/foxfuel
JWT_SECRET=your-jwt-secret
JWT_REFRESH_SECRET=your-refresh-secret
CLAUDE_API_KEY=your-claude-api-key
GEOTAB_SERVER=my.geotab.com
GEOTAB_DATABASE=your-database
GEOTAB_USERNAME=your-username
GEOTAB_PASSWORD=your-password
```

### Web Frontend
```env
VITE_API_URL=http://localhost:3000/api
```

## Quick Start Commands

```bash
# Start all services
cd fox-fuel-app/backend && npm start &
cd fox-fuel-app/web && npm run dev &
cd fox-fuel-app/ml-service && python app.py &

# Check health
curl http://localhost:3000/health
curl http://localhost:5000/health
```

## Production Deployment

### Backend
1. Set `NODE_ENV=production`
2. Use PM2 for process management
3. Configure reverse proxy (nginx)
4. Enable HTTPS/SSL

### Web
1. Run `npm run build`
2. Serve `dist/` folder
3. Configure CDN (optional)

### Database
1. Use managed PostgreSQL
2. Enable backups
3. Configure SSL connection

## Monitoring

| Metric | Location |
|--------|----------|
| API Logs | `logs/` folder |
| Response Times | Console output |
| Cache Stats | `/health` endpoint |
| Job Status | Server startup logs |

---

**Status: PRODUCTION READY**
