# FOX FUEL FLEET MANAGEMENT APP — PROJECT SETUP

## 📋 PROJECT OVERVIEW

**Project Name:** Fox Fuel Fleet Management System  
**Owner:** Jonathan Fox, VP & GM  
**Company:** Fox Fuel Co. (fuel distribution, PA/NJ)  
**Status:** Ready to Build  
**Start Date:** December 20, 2025  
**Target Launch:** March 31, 2026  

---

## 🎯 PROJECT MISSION

Build a private, branded fleet management application that:
- Monitors 9 active trucks in real-time (via Geotab integration)
- Captures OBD-II & J1939 diagnostic codes (via ANCEL HD120 scanner)
- Runs automatic AI diagnostics (via Claude API)
- Tracks maintenance history and repairs
- Predicts maintenance needs
- Generates fleet analytics and reports
- Works on mobile (iPhone/Android) and web (desktop)

**Result:** Complete control of fleet health, $4,700-8,500/month savings, zero surprise breakdowns.

---

## 📊 FLEET SPECIFICATIONS

### **9 Active Vehicles (In Service)**

**Tank Trucks (3):**
- Vehicle 117: International 2010, 4400 gal, OBD-II + J1939
- Vehicle 118: Kenworth T370 2019, 4500 gal, OBD-II
- Vehicle 119: Kenworth T480 2024, 4400 gal, OBD-II

**Tractors (3):**
- Vehicle 1110: Kenworth 2023, OBD-II
- Vehicle 1108: Freightliner 2007, J1939 only
- Vehicle 1112: Freightliner Cascadia 2015, OBD-II + J1939

**Trailers (3):**
- T102: Allied 1991, 6400 gal, no diagnostics
- T105: Fruehauf 2001, 9200 gal, no diagnostics
- T106: Polar 1999, 9400 gal, no diagnostics

**Diagnostic Coverage:**
- OBD-II (16-pin): 5 vehicles (117, 118, 119, 1110, 1112)
- J1939 (9-pin): 2 vehicles (1108, 117, 1112)
- Both ports: 3 vehicles (117, 1112, and others with dual ports)
- No diagnostics: 3 trailers

---

## 🛠️ TECH STACK (DIY Build Path)

### **Frontend**
- **Mobile App:** React Native + Expo
  - iOS & Android support
  - Works offline
  - Bluetooth scanner integration
  - Real-time updates

- **Web Dashboard:** React + Tailwind CSS
  - Fleet overview
  - Analytics & reports
  - Repair tracking
  - Historical data

### **Backend**
- **API Server:** Node.js + Express
- **Database:** PostgreSQL
- **Diagnostics Engine:** Claude API integration
- **Authentication:** JWT tokens
- **Data Storage:** Encrypted at rest

### **Integrations**
- **Geotab API:** Real-time truck monitoring & fault reports
- **ANCEL HD120:** OBD-II & J1939 code capture
- **Claude API:** Automatic fault code diagnosis
- **Email/Notifications:** Twilio or SendGrid

### **Hosting**
- **Frontend:** Vercel ($0-20/month)
- **Backend:** Heroku or Railway ($0-50/month)
- **Database:** Supabase or AWS RDS ($0-25/month)
- **Domain:** Custom domain ($12/year)
- **SSL:** Free via Let's Encrypt

### **Development Tools**
- **Version Control:** GitHub
- **Code Editor:** VS Code
- **Database Management:** pgAdmin or DBeaver
- **API Testing:** Postman
- **Project Management:** Notion/GitHub Projects

---

## 📱 APP FEATURES (MVP → Full)

### **Phase 1: MVP (Weeks 1-8)**

**Mobile Features:**
- [ ] Truck list with status (green/yellow/red)
- [ ] Scanner integration (ANCEL HD120)
- [ ] Manual scan result upload
- [ ] View recent scans
- [ ] View diagnostic reports

**Web Dashboard:**
- [ ] Fleet health overview
- [ ] Vehicle detail pages
- [ ] Scan history
- [ ] Repair tracking (basic)
- [ ] Geotab fault integration

**Backend:**
- [ ] User authentication
- [ ] Truck database management
- [ ] Scan storage
- [ ] Claude API integration for diagnostics
- [ ] Geotab API integration

### **Phase 2: Enhanced (Weeks 9-12)**

**Mobile Features:**
- [ ] Offline mode (local code storage)
- [ ] Real-time notifications
- [ ] Repair scheduling
- [ ] Cost tracking

**Web Dashboard:**
- [ ] Advanced analytics
- [ ] Monthly reports
- [ ] Predictive maintenance alerts
- [ ] Cost/ROI tracking
- [ ] Fleet trends

**Backend:**
- [ ] Automated Geotab data sync
- [ ] Scheduled diagnostics
- [ ] Alert system
- [ ] Data archival

### **Phase 3: Advanced (Weeks 13+)**

**Mobile Features:**
- [ ] Team access (Rich, Wendy)
- [ ] Photo uploads (repair evidence)
- [ ] Work order generation

**Web Dashboard:**
- [ ] Custom reports
- [ ] API for integrations
- [ ] Mobile app store deployment
- [ ] Multi-user permissions

**Backend:**
- [ ] Role-based access control
- [ ] Audit logging
- [ ] Advanced search
- [ ] Data export (Excel, PDF)

---

## 💾 DATABASE SCHEMA

### **Core Tables**

**vehicles**
```sql
- id (primary key)
- number (117, 118, etc)
- make_model (International, Kenworth, etc)
- year
- vehicle_type (Tank Truck, Tractor, Trailer)
- vin
- license_plate
- total_capacity (gallons)
- compartments
- has_obd2 (boolean)
- has_j1939 (boolean)
- status (in_service, out_of_service)
- created_at
- updated_at
```

**scans**
```sql
- id (primary key)
- vehicle_id (foreign key)
- scan_date
- scan_type (obd2, j1939)
- fault_codes (JSON array)
- raw_data (JSON)
- uploaded_by (user_id)
- created_at
```

**fault_codes**
```sql
- id (primary key)
- code (P0171, P0300, etc)
- description
- severity (red, yellow, green)
- is_critical (boolean)
- typical_causes (text array)
- estimated_cost (range)
```

**diagnostics**
```sql
- id (primary key)
- scan_id (foreign key)
- vehicle_id (foreign key)
- claude_diagnosis (JSON)
- recommended_action (text)
- parts_needed (array)
- estimated_cost
- estimated_time
- urgency (critical, high, medium, low)
- created_at
```

**repairs**
```sql
- id (primary key)
- vehicle_id (foreign key)
- diagnostic_id (foreign key)
- status (pending, in_progress, completed, failed)
- shop_name
- scheduled_date
- completed_date
- actual_cost
- work_performed (text)
- parts_installed (array)
- notes
- created_at
- updated_at
```

**geotab_syncs**
```sql
- id (primary key)
- sync_date
- vehicle_id (foreign key)
- total_faults
- fault_summary (JSON)
- raw_response (JSON)
- created_at
```

---

## 🔌 API ENDPOINTS (Backend)

### **Authentication**
- `POST /auth/register` — Create account
- `POST /auth/login` — User login
- `POST /auth/logout` — User logout
- `POST /auth/refresh` — Refresh token

### **Vehicles**
- `GET /api/vehicles` — List all vehicles
- `GET /api/vehicles/:id` — Get vehicle detail
- `POST /api/vehicles` — Add new vehicle
- `PUT /api/vehicles/:id` — Update vehicle
- `GET /api/vehicles/:id/health` — Vehicle health status

### **Scans**
- `POST /api/scans` — Upload new scan
- `GET /api/scans` — List all scans
- `GET /api/scans/:id` — Get scan detail
- `GET /api/vehicles/:id/scans` — Scans for specific vehicle

### **Diagnostics**
- `POST /api/diagnostics` — Request Claude diagnosis
- `GET /api/diagnostics/:id` — Get diagnostic report
- `GET /api/vehicles/:id/diagnostics` — Diagnostic history

### **Repairs**
- `POST /api/repairs` — Log repair
- `GET /api/repairs` — List all repairs
- `PUT /api/repairs/:id` — Update repair status
- `GET /api/repairs/:id/cost-tracking` — Repair costs

### **Geotab Integration**
- `GET /api/geotab/sync` — Manual sync (triggers weekly pull)
- `GET /api/geotab/status` — Last sync status
- `GET /api/geotab/reports/:vehicle_id` — Vehicle fault history

### **Analytics**
- `GET /api/analytics/fleet-health` — Overall fleet status
- `GET /api/analytics/monthly-costs` — Cost tracking
- `GET /api/analytics/downtime` — Downtime analysis
- `GET /api/analytics/patterns` — Fault patterns

---

## 🔐 Security Requirements

### **Data Protection**
- [ ] All API calls require authentication
- [ ] SSL/TLS encryption in transit
- [ ] Database encryption at rest
- [ ] Password hashing (bcrypt)
- [ ] Rate limiting on API endpoints
- [ ] CORS properly configured

### **Access Control**
- [ ] User roles (owner, operator, viewer)
- [ ] Multi-user support
- [ ] Audit logging of all actions
- [ ] Session management
- [ ] API key rotation

### **Data Privacy**
- [ ] GDPR compliance (if applicable)
- [ ] Data backup (daily)
- [ ] Data retention policy
- [ ] No sensitive data in logs
- [ ] Secure error handling

---

## 📊 Integration Specifications

### **Geotab API**
- **Authentication:** OAuth2 with Geotab credentials
- **Data Pull:** Weekly (every Monday morning)
- **Reports Used:** Advanced Engine Fault Report
- **Data Stored:** Raw fault report + parsed summary
- **Frequency:** Once per week
- **Status Check:** Dashboard shows last sync time

### **Claude API**
- **Model:** claude-sonnet-4-20250514
- **Usage:** Automatic diagnosis when scan uploaded
- **Max Tokens:** 2,000 per request
- **Cost Control:** Track API usage, budget cap at $500/month
- **Error Handling:** Graceful fallback if API unavailable
- **Caching:** Store diagnostics for 30 days

### **ANCEL HD120 Scanner**
- **Connection:** USB or Bluetooth (if supported)
- **Data Format:** OBD-II codes + J1939 codes
- **Export:** Manual export via USB to Excel
- **Mobile Integration:** User uploads screenshot or types codes
- **Database Storage:** Store raw code data
- **Validation:** Check code format before storing

---

## 📈 Success Metrics

### **MVP Success (8 weeks)**
- [ ] Mobile app scans one vehicle
- [ ] Codes upload to database
- [ ] Claude provides diagnosis
- [ ] Web dashboard shows fleet list
- [ ] Can track 2-3 repairs

### **Phase 1 Success (12 weeks)**
- [ ] All 9 trucks scannable
- [ ] Weekly Geotab syncs working
- [ ] 80% code uptime
- [ ] 20 scans completed
- [ ] 5+ repairs tracked

### **Year 1 Success**
- [ ] Zero emergency breakdowns
- [ ] All fleet data in system
- [ ] Preventive maintenance scheduled 4 weeks ahead
- [ ] 40% reduction in emergency repair costs
- [ ] 8%+ improvement in fleet uptime
- [ ] $4,000+/month average savings

---

## 📅 PROJECT TIMELINE

### **Month 1: Foundation (Weeks 1-4)**

**Week 1:** Setup & Mobile Shell
- [ ] Project setup (GitHub, environment)
- [ ] Database design complete
- [ ] Mobile app skeleton
- [ ] Truck list screen
- **Deliverable:** App showing truck list

**Week 2:** Scanner Integration
- [ ] ANCEL HD120 connection (manual upload)
- [ ] Scan result screen
- [ ] Code storage in database
- **Deliverable:** Can scan and store codes

**Week 3:** Backend Setup
- [ ] Node.js API server
- [ ] PostgreSQL database
- [ ] User authentication
- [ ] Basic CRUD endpoints
- **Deliverable:** API running, can store/retrieve data

**Week 4:** Mobile-Backend Connection
- [ ] Mobile app connects to API
- [ ] Data sync between app and server
- [ ] Scan upload functionality
- **Deliverable:** End-to-end scan upload working

### **Month 2: Intelligence (Weeks 5-8)**

**Week 5:** Claude Integration
- [ ] Claude API setup
- [ ] Diagnosis generation on scan upload
- [ ] Store diagnostics in database
- [ ] Display on mobile
- **Deliverable:** Upload codes → get diagnosis

**Week 6:** Geotab Integration
- [ ] Geotab API connection
- [ ] Weekly fault report pull
- [ ] Parse and store data
- [ ] Show in mobile app
- **Deliverable:** App pulls Geotab data weekly

**Week 7:** Dashboard & Alerts
- [ ] Web dashboard layout
- [ ] Fleet health view
- [ ] Problem vehicle alerts
- [ ] Recommendations for scanning
- **Deliverable:** Web version working

**Week 8:** Repair Tracking
- [ ] Log repairs in database
- [ ] Track costs
- [ ] Status updates
- [ ] History view
- **Deliverable:** Complete repair workflow

### **Month 3: Deploy (Weeks 9-12)**

**Week 9:** Web Dashboard Enhanced
- [ ] Full analytics page
- [ ] Monthly reports
- [ ] Cost tracking
- [ ] Historical data
- **Deliverable:** Professional dashboard

**Week 10:** J1939 Support
- [ ] HD120 J1939 code handling
- [ ] Code routing logic
- [ ] Testing with Vehicle 1108
- **Deliverable:** Can scan all trucks (OBD-II + J1939)

**Week 11:** Testing & Polish
- [ ] All features tested
- [ ] Bug fixes
- [ ] Performance optimization
- [ ] Security review
- **Deliverable:** Production-ready

**Week 12:** Deployment
- [ ] Domain setup
- [ ] SSL certificate
- [ ] Deploy to Vercel/Heroku
- [ ] Database backup setup
- [ ] Documentation
- **Deliverable:** Live app at custom domain

---

## 👥 Team Structure

**Jonathan Fox (VP & GM)**
- Product owner
- Decision maker
- Provides domain knowledge
- Tests/validates features
- Manages deployment

**Claude (AI Developer)**
- Technical architect
- Code generation
- Debugging & troubleshooting
- Documentation
- Integration guidance

**Mechanic/Shop (External)**
- Validates diagnostics
- Provides feedback
- Tests equipment integration

---

## 📦 Deliverables Checklist

### **By End of Week 4:**
- [ ] GitHub repository setup
- [ ] Database schema designed and created
- [ ] Mobile app showing truck list
- [ ] Can manually upload OBD codes

### **By End of Week 8:**
- [ ] Scanner codes → Diagnosis pipeline working
- [ ] Geotab integration pulling weekly data
- [ ] Web dashboard with fleet health
- [ ] Repair tracking functional

### **By End of Week 12:**
- [ ] Mobile app (iOS/Android ready)
- [ ] Web dashboard
- [ ] All 9 trucks scannable (OBD-II + J1939)
- [ ] Claude diagnostics automated
- [ ] Geotab synced weekly
- [ ] Live at foxfuelapp.com (or custom domain)

---

## 🚀 Go-Live Plan

### **2 Weeks Before Launch**
- [ ] Full system testing
- [ ] User manual written
- [ ] Team training
- [ ] Backup procedures verified
- [ ] Support documentation

### **Launch Day**
- [ ] Cut over from weekly reports
- [ ] All team members access app
- [ ] First full week of scans
- [ ] Monitor for issues
- [ ] Collect feedback

### **Post-Launch (Month 1)**
- [ ] Bug fixes (if any)
- [ ] Performance monitoring
- [ ] Feature refinements
- [ ] Team feedback incorporation

---

## 💰 Budget Summary

| Item | Cost | Notes |
|------|------|-------|
| ANCEL HD120 Scanner | $150 | Already ordered |
| Hosting (monthly) | $50 | Vercel + Heroku + DB |
| Domain name (annual) | $12 | Custom domain |
| Claude API (monthly) | $100 | Diagnostics ~50-100 per month |
| **Total Startup** | **$162** | One-time + first month |
| **Monthly Recurring** | **$150** | After first month |

**ROI:** First month savings from prevented breakdowns = $3,000-5,000

---

## 📚 Documentation to Create

- [ ] Project README
- [ ] API documentation
- [ ] Database schema documentation
- [ ] Deployment guide
- [ ] User manual (mobile)
- [ ] User manual (web)
- [ ] Admin guide
- [ ] Architecture diagram
- [ ] Troubleshooting guide

---

## ✅ READY TO BUILD

**This document represents complete project setup.**

**Next steps:**
1. Create Claude Project
2. Move this conversation to project
3. Week 1: Start with mobile app foundation
4. Build iteratively with feedback

**You have:**
- ✅ Clear requirements
- ✅ Tech stack decided
- ✅ Timeline defined
- ✅ Budget approved
- ✅ Team identified
- ✅ Success metrics defined
- ✅ Hardware ordered (HD120)

**Everything needed to build a professional fleet app.**

---

*Project Setup Created: December 20, 2025*  
*Status: Ready for Development*
