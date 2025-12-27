# FOX FUEL STANDALONE FLEET APP — COMPLETE BUILD STRATEGY

## 🎯 WHAT YOU'RE BUILDING

A **private, branded fleet management app** that:
- Connects to your Geotab data (real-time)
- Stores your truck database
- Captures OBD scanner data (9-pin diesel + OBD-II)
- Runs diagnostics with Claude AI backend
- Tracks repairs and maintenance
- Shows fleet health dashboard
- Works on mobile + web

**Result:** Your entire fleet monitoring system in one app you control.

---

## 📊 SYSTEM ARCHITECTURE

```
┌──────────────────────────────────────────────────────────────┐
│              FOX FUEL FLEET APP (Your Private App)           │
├──────────────────────────────────────────────────────────────┤
│                                                               │
│  FRONTEND (What you see)                                     │
│  ├─ Web Dashboard (desktop)                                  │
│  ├─ Mobile App (iPhone/Android)                              │
│  └─ Scanner Interface (phone with OBD scanner)               │
│                                                               │
│  BACKEND (What runs it)                                      │
│  ├─ Database (your trucks, fault history, repairs)           │
│  ├─ Geotab Integration (real-time fault data)               │
│  ├─ Claude AI API (diagnostics engine)                       │
│  └─ API Layer (connects everything)                          │
│                                                               │
│  DATA SOURCES                                                │
│  ├─ Geotab (truck monitoring)                                │
│  ├─ ANCEL Scanner (OBD codes)                                │
│  └─ J1939 Adapter (diesel 9-pin data)                        │
│                                                               │
└──────────────────────────────────────────────────────────────┘
```

---

## 🔧 TWO BUILD PATHS

### **PATH A: Professional Build (Fastest, Full Features)**
- **Timeline:** 4-8 weeks
- **Cost:** $8,000-15,000
- **Who:** Hire developer
- **Result:** Production-ready app, all features

### **PATH B: DIY Build (Slower, Learn as you go)**
- **Timeline:** 3-6 months
- **Cost:** $0-2,000 (tools only)
- **Who:** You build with Claude Code
- **Result:** Functional app, you understand every line

**RECOMMENDATION FOR YOU:** Start with Path B (DIY) because:
1. You're technical (built Power Query, Excel systems, etc.)
2. You control everything
3. You can iterate with me directly
4. Lower risk (you don't pay if you change direction)
5. You learn the system deeply

I'll guide you through the entire build. Let me show you both paths.

---

## 📱 PATH A: PROFESSIONAL BUILD (Outsourced)

### **Architecture**
```
FRONTEND
├─ React Native (mobile app for iPhone/Android)
├─ React Web (browser dashboard)
└─ Real-time UI updates

BACKEND
├─ Node.js/Express (API server)
├─ PostgreSQL (database)
├─ Authentication (secure login)
└─ Claude API integration

INTEGRATIONS
├─ Geotab API (truck data stream)
├─ ANCEL Scanner API (Bluetooth codes)
├─ J1939 Gateway (diesel 9-pin data)
└─ Cloud hosting (AWS/Azure)
```

### **What You Get**
- Mobile app (works offline)
- Web dashboard (full analytics)
- Real-time truck status
- Automatic Geotab syncing
- Scan result upload + diagnostics
- Repair tracking
- Fleet analytics
- User management (you + team)

### **Development Timeline**
**Week 1-2:** Requirements, design, database schema  
**Week 3-4:** Backend API development  
**Week 5-6:** Frontend development (web)  
**Week 7:** Mobile app development  
**Week 8:** Testing, deployment, training  

### **Estimated Costs**
- Developer: $120-200/hour × 320 hours = $8,000-15,000
- Hosting (yearly): $200-500
- Geotab API access: Included (you have it)
- Claude API: ~$20-50/month

### **Where to Find Developers**
- Upwork (search "Geotab API integration")
- Toptal (vetted freelancers)
- Local tech agencies
- College interns (lower cost option)

### **Spec to Give Developer**
I can write a complete technical specification (25 pages) that a developer could build from. You'd give them this spec + they build it.

---

## 💻 PATH B: DIY BUILD (What I Recommend for You)

You build the app iteratively with me. Here's the strategy:

### **Phase 1: Core Mobile App (Weeks 1-2)**
Build a simple but functional mobile app using:
- **React Native** (runs on iPhone + Android)
- **Expo** (development platform, removes complexity)
- **Claude Code** + me as your pair programmer

**What it does:**
- Truck list view
- Manual data entry for OBD scans
- Scanner code upload
- Submit for diagnostics

**Time:** 40 hours (you + me pair programming)
**Cost:** $0
**Result:** Functional MVP (minimum viable product)

### **Phase 2: Backend API (Weeks 3-4)**
Build the server that powers the app:
- **Node.js/Express** (or Python)
- **PostgreSQL** database
- **Claude API** integration

**What it does:**
- Store truck data
- Store fault history
- Run diagnostics via Claude
- Track repairs

**Time:** 30 hours
**Cost:** $0 (self-hosted option) or $50/month (cloud)

### **Phase 3: Geotab Integration (Weeks 5-6)**
Connect your app to Geotab data:
- **Geotab API** (real-time truck data)
- Automatic weekly report import
- Fleet status dashboard

**What it does:**
- Pull Geotab data automatically
- Show trucks in app
- Flag problems automatically

**Time:** 20 hours
**Cost:** $0

### **Phase 4: J1939 Diesel Scanner (Weeks 7-8)**
Add diesel 9-pin support:
- **J1939 OBD-II adapter** (hardware)
- Scanner app integration
- Code interpretation

**What it does:**
- Scan diesel trucks directly
- Capture 9-pin data
- Upload to app
- Diagnose

**Time:** 15 hours
**Cost:** $150-300 (9-pin adapter hardware)

### **Phase 5: Dashboard & Analytics (Weeks 9-10)**
Build the web dashboard:
- Fleet health view
- Repair history
- Cost tracking
- Predictive alerts

**Time:** 25 hours
**Cost:** $0

---

## 🛠️ DETAILED DIY BUILD PATH (What I'd Guide You Through)

### **YOUR TECH STACK**

**Frontend (what users see):**
- React Native + Expo (mobile app)
- React + Tailwind (web dashboard)

**Backend (what runs it):**
- Node.js + Express (API)
- PostgreSQL (database)
- Claude API (diagnostics)

**Hosting:**
- Vercel (frontend) — $0-20/month
- Heroku (backend) — $0-50/month
- Supabase (database) — $0-25/month
- Total: $0-95/month

**Why this stack for you:**
- JavaScript everywhere (one language)
- Fast to learn if you know Excel/VBA
- Excellent documentation
- Low-cost hosting
- Scales up easily

---

## 📲 WHAT THE APP LOOKS LIKE

### **MOBILE APP (iPhone/Android)**

**Home Screen:**
```
FOX FUEL FLEET STATUS — Dec 20, 2025

🟢 Vehicles OK: 7
🟡 Vehicles to Monitor: 1
🔴 Vehicles Critical: 0

QUICK ACTIONS:
[Scan New Vehicle]  [View Fleet]  [View Reports]

RECENT ACTIVITY:
Vehicle 117 — Scanned today
  P0171 (Fuel too lean) ← Critical
  Status: Fixed, monitoring
  Last service: Dec 27

Vehicle 118 — Scanned Dec 23
  P0700 (Transmission) ← Medium
  Status: Monitoring
  Shop visit: Pending

FLEET HEALTH: 94% uptime
```

**Scanner Screen (when scanning):**
```
SCANNING VEHICLE 117
Connecting to scanner...
[Connected]

ACTIVE CODES:
☐ P0171 - Fuel System Too Lean
☐ P0300 - Random Misfire
☐ P0101 - MAF Sensor Error
☐ P0430 - Catalyst Efficiency

[SEND TO CLAUDE FOR DIAGNOSIS]
```

**Diagnostics Screen:**
```
VEHICLE 117 DIAGNOSTIC REPORT
Scanned: Dec 20, 2025 @ 3:45 PM

🔴 PRIMARY ISSUE: P0171
Fuel system running too lean
Cause: Fuel injectors/filter/pump
Cost: $300-800
Urgency: THIS WEEK

🔴 SECONDARY: P0300
Random misfires (caused by P0171)
Will clear after fuel fix

🟡 MONITOR: P0101
MAF sensor issue
May need service

ACTION:
[CALL MECHANIC]  [SCHEDULE REPAIR]  [MARK FIXED]
```

**Fleet Dashboard:**
```
FOX FUEL OPERATIONS DASHBOARD

FLEET OVERVIEW:
Total vehicles: 9
In service: 9
Out of service: 0
Average uptime: 94%

VEHICLE STATUS:
✅ 117 — International 2010 — Fuel service completed
✅ 118 — Kenworth 2019 — Monitoring transmission
✅ 119 — Kenworth 2024 — Green
✅ 1110 — Kenworth tractor — Green
✅ 1108 — Freightliner tractor — Green
✅ 1112 — Freightliner Cascadia — Green
✅ T102 — Allied trailer — Green
✅ T105 — Fruehauf trailer — Green
✅ T106 — Polar trailer — Green

NEXT SCANS DUE:
□ Vehicle 118 — Jan 3
□ Vehicle 1110 — Jan 10 (preventive)
```

**Web Dashboard (Desktop):**
```
Fox Fuel Fleet Analytics — January 2026

MONTHLY METRICS:
Total scans: 8
Problems found: 5
Problems fixed: 4
Money saved: $5,720

FAULT BREAKDOWN (by vehicle):
Vehicle 117: 89 faults (was 3,618, DOWN 97%) ✅
Vehicle 118: 42 faults (was 1,719, DOWN 97%) ✅
Vehicle 119: 12 faults (normal)
Vehicle 1110: 15 faults (normal)
...

REPAIRS COMPLETED:
Vehicle 117 — Fuel service — $480 — Dec 27
Vehicle 118 — Transmission diagnostic — $150 — Pending

PREDICTED UPCOMING ISSUES:
⚠️ Vehicle 1110 — Transmission warning (0-4 weeks)
   Recommendation: Schedule preventive service week of Jan 20
   Estimated cost: $800-1200
   Prevents: ~$8000 emergency

COST SUMMARY:
Repairs completed: $480
Preventive maintenance: $0
Emergencies prevented: $11,000+
Net savings this month: $10,520
```

---

## 🔌 DIESEL 9-PIN SUPPORT (J1939)

Your trucks have **two diagnostic connectors:**

### **OBD-II (16-pin)**
- Standard on modern diesel trucks
- What ANCEL scanner reads
- Available on: Trucks 2008+
- Data: Engine, emissions, transmission

### **J1939 (9-pin)**
- Heavy-duty diesel standard
- Older trucks (1996-2008)
- More detailed info on: Engine, PTO, brakes, suspension
- Vehicles: Your older Freightliners, possibly some others

### **What You Need**

**For OBD-II:** ANCEL BD310 scanner ($80) — already planned

**For J1939 (9-pin):** Add a J1939 adapter
- Options:
  1. **Bluetooth J1939 Adapter** ($200-400)
     - Connects to 9-pin port
     - Sends data to phone via Bluetooth
     - Works with most heavy-duty trucks
  2. **JETI Diagnostics Scanner** ($300-500)
     - Professional grade
     - Reads both OBD-II and J1939
     - Industry standard
  3. **DIY Option:** Build your own J1939 reader ($50)
     - Requires some electronics knowledge
     - Connects to Raspberry Pi
     - Open source

### **Recommended Setup**

**Option A (Simple):**
- ANCEL BD310 scanner ($80) for modern trucks
- Bluetooth J1939 adapter ($300) for older trucks
- Total: $380
- Covers all your fleet

**Option B (Professional):**
- JETI Diagnostics Scanner ($400)
- Does both OBD-II and J1939
- More features
- Total: $400

**MY RECOMMENDATION:** Option A (ANCEL + J1939 adapter)
- Lower total cost
- Simpler to use
- Works with your app easily

### **In Your App**

When you scan:
1. Select vehicle
2. Select scanner type (ANCEL or J1939)
3. Plug in
4. Hit scan
5. Upload codes to app
6. App sends to Claude for diagnosis

**One app, both scanner types, seamless integration.**

---

## 🚀 THE DIY BUILD ROADMAP (What I'll Guide You Through)

### **MONTH 1: Foundation**

**Week 1:** Setup + Mobile App Shell
- You install Node.js, React Native, Expo
- I help you set up project structure
- Build basic app navigation
- Create truck list screen
- **Time:** 8-10 hours
- **Result:** App that shows truck list

**Week 2:** Scanner Integration
- Add ANCEL Bluetooth connection
- Build scan screen
- Capture OBD codes
- Store codes locally on phone
- **Time:** 8-10 hours
- **Result:** App can scan vehicles and show codes

**Week 3:** Backend Setup
- Create Node.js API server
- Set up PostgreSQL database
- Create database schema (trucks, scans, repairs)
- **Time:** 8-10 hours
- **Result:** Server running, can store data

**Week 4:** Connect Mobile to Backend
- Mobile app sends scan data to server
- Server stores it
- Mobile app retrieves truck list from server
- **Time:** 6-8 hours
- **Result:** Functional data sync

### **MONTH 2: Intelligence**

**Week 5:** Claude Integration
- Set up Claude API in your backend
- When scan uploaded, automatically call Claude
- Claude diagnoses the codes
- Store diagnosis in database
- **Time:** 8-10 hours
- **Result:** Automatic diagnostics on scan upload

**Week 6:** Geotab Integration
- Connect to Geotab API
- Pull weekly fault reports automatically
- Parse fault data
- Store in database
- **Time:** 10-12 hours
- **Result:** App syncs with Geotab

**Week 7:** Dashboard Alerts
- App shows which vehicles flagged in Geotab
- Shows diagnostic results from Claude
- Recommends which to scan
- **Time:** 8-10 hours
- **Result:** Smart recommendations

**Week 8:** Repair Tracking
- Log when you start repairs
- Track costs
- Mark when complete
- See repair history
- **Time:** 6-8 hours
- **Result:** Complete maintenance database

### **MONTH 3: Polish + Deploy**

**Week 9:** Web Dashboard
- Build React web dashboard
- Show fleet status
- Show analytics
- Show repair history
- **Time:** 12-15 hours
- **Result:** Web version of app

**Week 10:** J1939 Support
- Add J1939 adapter support
- App detects which scanner type
- Routes to correct handler
- **Time:** 8-10 hours
- **Result:** Both scanner types work

**Week 11:** Testing + Bug Fixes
- You test every feature
- I help fix issues
- Optimize performance
- **Time:** 10-12 hours
- **Result:** Solid, working app

**Week 12:** Deploy to Cloud
- Set up Vercel (frontend)
- Set up Heroku (backend)
- Get SSL certificate
- Domain name setup
- **Time:** 4-6 hours
- **Result:** Live app you can use

### **MONTH 4: Advanced Features**

**Week 13-16:** Optional Additions
- User authentication (secure login)
- Team access (let Rich, Wendy access)
- Notification system (alerts on new problems)
- Predictive maintenance scheduling
- Mobile app store deployment
- **Time:** 20-30 hours
- **Result:** Enterprise-grade features

---

## 💰 COST BREAKDOWN (DIY PATH)

### **One-Time Costs**
```
ANCEL BD310 Scanner:           $80
J1939 Adapter:                 $300
MacBook/PC (if needed):        $0 (you have one)
Domain name (yearly):          $12

TOTAL: $392
```

### **Monthly Costs**
```
Hosting (Vercel):              $0-20
Hosting (Heroku):              $0-50
Database (Supabase):           $0-25
Claude API usage:              $20-100 (per diagnosis)

TOTAL: $20-195/month
```

### **Your Time (DIY)**
```
Month 1 (foundation):          40 hours
Month 2 (intelligence):        40 hours
Month 3 (deploy):              40 hours
Month 4+ (maintenance):        5 hours/month

TOTAL: 120+ hours upfront
```

### **Cost Comparison**

| Item | Professional | DIY |
|------|--------------|-----|
| Upfront cost | $8,000-15,000 | $400 |
| Monthly hosting | $200-500 | $20-200 |
| Your time | 0 hours | 120 hours |
| Speed to launch | 2 months | 3-4 months |
| Control | Limited | Complete |
| Learning | None | Deep |
| Customization | Expensive | Free |

---

## 🎯 I CAN BUILD THIS WITH YOU

### **Here's What I Provide**

✅ **Complete technical guidance** — I teach you each step
✅ **Code generation** — I write the code, you understand it
✅ **Debugging help** — Things break, I help fix
✅ **Architecture design** — How everything fits together
✅ **Integration with Claude** — Seamless AI diagnostics
✅ **Best practices** — Industry-standard approach
✅ **Documentation** — So you can maintain it

### **Here's What You Provide**

✅ **Time** — 120 hours over 4 months (30 hours/month)
✅ **Willingness to learn** — New tech but I teach it
✅ **Feedback** — "This feature doesn't work, fix it"
✅ **Hosting payment** — $20-200/month
✅ **Scanner hardware** — $380 total

---

## 🔍 REAL TIMELINE EXAMPLE

**Today (Week 0):** You decide to build
- Order ANCEL scanner + J1939 adapter
- Download Node.js, VS Code
- Create GitHub account
- Takes 2 hours

**Week 1:** First mobile app
- I write code, you run it
- App shows truck list
- You see something work
- 10 hours, result: working prototype

**Week 2:** Scanner works
- You plug in ANCEL
- App talks to scanner
- Shows codes on phone
- You're amazed it works
- 10 hours, result: functional MVP

**Week 3-4:** Backend + data storage
- Codes save to database
- App syncs with server
- You can upload codes and they're stored
- 16 hours

**Week 5:** Claude integration
- You upload codes
- Server calls Claude API
- Diagnosis appears in app
- You get automated diagnostics
- 10 hours, result: incredible

**Week 6:** Geotab connection
- App pulls Geotab data
- Shows problem vehicles
- Recommends scans
- System works together
- 12 hours

**Week 7-8:** Everything else
- Repairs tracked
- Dashboard built
- Web version works
- J1939 support added
- 20 hours

**Week 9-12:** Deploy to cloud
- App lives on internet
- You access from phone or web
- Works from anywhere
- Professional system
- 15 hours

**TOTAL: 120 hours over 12 weeks (10 hours/week)**

By week 12, you have a production app that rivals professional fleet management systems.

---

## 📦 WHAT YOU OWN

**With DIY approach:**
- ✅ Complete source code (yours, on GitHub)
- ✅ All data stays on your server
- ✅ No subscription to 3rd party (besides Claude API)
- ✅ Can hire someone to maintain it later
- ✅ Can add features yourself
- ✅ Control everything

**With professional approach:**
- ✅ Built faster (2 months vs 3 months)
- ✅ More features initially
- ❌ Depends on developer
- ❌ Expensive to change
- ❌ Data on someone's server potentially

---

## 🎓 WHY THIS IS PERFECT FOR YOU

You've already proven you can:
- ✅ Build complex Excel systems (Power Query)
- ✅ Think systematically (process design)
- ✅ Learn technical skills (Geotab, OBD, diagnostics)
- ✅ Execute detailed projects (fleet automation)

**Building this app is the next step.**

You're basically going from:
- Excel dashboards → Web dashboards
- Manual processes → Automated workflows
- Static data → Real-time integration

Same thinking, different medium.

---

## 🚀 MY RECOMMENDATION

**Start with DIY Path B:**

1. **This month:** Order scanners, learn basics
2. **Month 1:** Build mobile app foundation (10 hours/week)
3. **Month 2:** Add backend + Claude integration (10 hours/week)
4. **Month 3:** Deploy to cloud + add features (10 hours/week)
5. **Month 4+:** You have a production app

**By March 2026:**
- ✅ Custom app running your fleet
- ✅ Automatic Geotab integration
- ✅ Claude AI diagnostics
- ✅ Both OBD-II and J1939 support
- ✅ Web + mobile
- ✅ Complete repair tracking
- ✅ Total cost: ~$1,200
- ✅ Professional system worth $8,000-15,000

**Then after it's proven:**
- You can show it to other fuel distributors
- Potentially become a SaaS product
- Build a business around it

---

## ✅ NEXT STEPS

**Week 0 (This week):**
1. Decide: Professional build or DIY?
2. If DIY: Order scanners
3. If Professional: I write detailed spec for developers

**If you pick DIY (my recommendation):**
1. I'll walk you through every step
2. We'll start with mobile app foundation
3. Build together, 10 hours/week
4. By March you have a working app

**If you pick Professional:**
1. I write complete technical specification
2. You hire a developer
3. They build from spec
4. 2-month timeline

---

## 💡 THE BIGGER PICTURE

You're not just building a tool for Fox Fuel.

You're building **intellectual property** that:
1. Runs your fleet perfectly
2. You fully control
3. You could license to others
4. Could become a separate business
5. Keeps all your data secure

This is what enterprise software companies do.

You'd be doing it for your own company first, then potentially for others.

---

**What path interests you?**

I can dive deep into either one. Give the word and we'll start building.

