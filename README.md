# Fox Fuel Geotab Fleet Management System

**Enterprise Fleet Management with AI-Powered Diagnostics**

## Quick Start

```bash
# Backend API (Port 3000)
cd fox-fuel-app/backend && npm install && npm start

# Web Dashboard (Port 5173)
cd fox-fuel-app/web && npm install && npm run dev

# Mobile App (Expo)
cd fox-fuel-app/mobile && npm install && npx expo start

# ML Service (Port 5000)
cd fox-fuel-app/ml-service && pip install -r requirements.txt && python app.py
```

## Project Structure

```
GEOTAB_FLEET_MANAGEMENT/
├── fox-fuel-app/           # Main application
│   ├── backend/            # Express.js API (Node.js)
│   ├── web/                # React dashboard (Vite)
│   ├── mobile/             # React Native app (Expo)
│   └── ml-service/         # Python ML predictions
│
├── documentation/          # All project documentation
│   ├── api/                # API reference
│   ├── user-guides/        # User documentation
│   └── operations/         # Deployment & admin guides
│
├── tools/                  # Utilities
│   ├── geotab-connector/   # Geotab data export tool
│   ├── database/           # DB scripts & migrations
│   └── test-data/          # Sample data & Postman
│
├── backups/                # Database backups
└── logs/                   # Application logs
```

## Key Features

- **Fleet Health Monitoring** - Real-time vehicle health scores
- **AI Diagnostics** - Claude-powered fault code analysis
- **Geotab Integration** - Automated telematics sync
- **Predictive Maintenance** - ML-based failure prediction
- **Multi-Platform** - Web, iOS, and Android apps
- **Advanced Analytics** - Charts, exports, and reports

## Documentation

| Category | Location | Description |
|----------|----------|-------------|
| API Reference | `documentation/api/` | Endpoints, authentication, errors |
| User Guides | `documentation/user-guides/` | How to use web & mobile apps |
| Operations | `documentation/operations/` | Deployment, security, admin |

## Status

| Metric | Value |
|--------|-------|
| **Version** | 9.0.0 |
| **Week** | 10 - Advanced Analytics |
| **Progress** | Production Ready |
| **Last Updated** | December 22, 2025 |

See [PROJECT_STATUS.md](PROJECT_STATUS.md) for detailed progress.

## Technology Stack

| Component | Technology |
|-----------|------------|
| Backend | Node.js + Express |
| Database | PostgreSQL + Sequelize |
| Web Frontend | React 18 + Vite + Recharts |
| Mobile | React Native + Expo |
| ML Service | Python + Flask |
| Cache | Redis / Memory |
| Auth | JWT + Bcrypt |

## Environment Setup

Copy `.env.example` to `.env` in each service folder:

```bash
# Backend
cp fox-fuel-app/backend/.env.example fox-fuel-app/backend/.env

# Web
cp fox-fuel-app/web/.env.example fox-fuel-app/web/.env
```

Required environment variables:
- `DATABASE_URL` - PostgreSQL connection string
- `JWT_SECRET` - Authentication secret
- `CLAUDE_API_KEY` - Claude API for diagnostics
- `GEOTAB_*` - Geotab API credentials

## Support

- **Documentation**: See `documentation/` folder
- **Issues**: Report bugs in project tracking system
- **Contact**: Fox Fuel IT Team

---

*Fox Fuel Fleet Management System - Keeping the Fleet Running*
