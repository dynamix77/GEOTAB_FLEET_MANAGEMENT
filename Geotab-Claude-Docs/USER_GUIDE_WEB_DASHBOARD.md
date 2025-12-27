# Web Dashboard User Guide

**Complete Guide to Fleet Management Dashboard** | All Features Explained | Step-by-Step

---

## GETTING STARTED

### Login

1. Go to **http://fleet.foxfuel.com** (or localhost:5173 for local)
2. Enter your **email** and **password**
3. Click **"Login"**
4. You're authenticated for **1 hour**

### First Time?
- Default role: **Technician** (limited access)
- Contact admin for elevated permissions
- Password must be 12+ characters with uppercase, lowercase, number, symbol

### Forgot Password?
1. Click "Forgot Password" on login screen
2. Enter email address
3. Check email for reset link (valid 24 hours)
4. Create new password
5. Login with new password

---

## MAIN NAVIGATION

Once logged in, you'll see navigation bar with these sections:

| Section | Access | Purpose |
|---------|--------|---------|
| **Dashboard** | All roles | Home page with fleet overview |
| **Vehicles** | Technician+ | Fleet details and history |
| **Capital Projects** | Manager+ | Replacement planning |
| **Geotab Monitor** | Technician+ | Real-time vehicle tracking |
| **Alerts** | Technician+ | Alert management center |
| **Predictions** | Technician+ | ML failure forecasting |
| **Analytics** | Manager+ | Reports and charts |
| **Settings** | User | Personal settings and admin |

---

## DASHBOARD (HOME)

Your home page shows critical fleet information at a glance.

### Fleet Health Card
Displays overall fleet health score (0-100):
- **GREEN (80+):** Excellent - Fleet performing well
- **YELLOW (60-79):** Good - Monitor for changes
- **RED (<60):** At Risk - Needs attention

Current: **83.2/100** (Good)

### Quick Stats Section
```
Total Vehicles: 9
At-Risk Vehicles: 1 (Vehicle 1108)
Repairs This Month: 5
Downtime Hours: 12.4 hours
```

### Recent Alerts (Top 5)
Shows latest system alerts:
- **Fault Detected:** Vehicle 1108 - P0087 Fuel Pressure
- **Vehicle Offline:** Vehicle 119 - Offline for 2 hours
- **Health Drop:** Vehicle 117 - Score dropped 15 points

Click any alert to see full details or navigate to vehicle.

### System Status Indicators
- ✅ Backend API: **Online**
- ✅ Geotab Sync: **Active**
- ✅ ML Service: **Running**
- ✅ Database: **Connected**

---

## VEHICLES PAGE

Complete fleet overview and individual vehicle details.

### Vehicle List
Shows all 9 vehicles with:
- **Number:** Vehicle identifier (1108, 117, etc.)
- **Type:** Tractor, Straight Truck, or Trailer
- **Year:** Manufacturing year
- **Health Score:** Current status (0-100)
- **Last Scan:** Date of most recent diagnostic

### Health Color Coding
- 🟢 **GREEN:** 80-100 (Excellent)
- 🟡 **YELLOW:** 60-79 (Good)
- 🔴 **RED:** <60 (At Risk)

### Vehicle Detail Page

Click any vehicle to see:

**Basic Information:**
- Make, Model, Year, VIN
- Current Mileage
- Type and Status
- First Service Date

**Health Metrics:**
- Current Health Score
- Health Trend (30-day chart)
- Last Scan Date
- Fault Code History

**Repair History:**
Shows all repairs for this vehicle:
- Repair Type (fuel system, electrical, transmission, etc.)
- Status (Planned, In Progress, Completed)
- Cost and Downtime Hours
- Completion Date

**Recent Scans:**
Lists latest OBD-II scans:
- Scan Date
- Fault Code Count
- Claude AI Diagnosis (if completed)

**ML Predictions:**
Next section shows failure forecasting:
- Failure Risk: 0-100%
- Predicted Failure Date
- Recommended Action
- Model Confidence Level

### Filtering & Searching

**Search Vehicles:**
- Use search bar to find by number (e.g., "1108")
- Shows matches as you type

**Filter by Health:**
- Excellent: 80-100
- Good: 60-79
- Fair: 40-59
- Poor: <40

**Sort Options:**
- Health Score (ascending/descending)
- Repair Cost (highest/lowest)
- Last Scan Date (newest/oldest)

---

## CAPITAL PROJECTS PAGE

Track planned vehicle replacements and major initiatives.

### Active Projects List

Shows all planned projects:
- **Project Name:** What's being replaced
- **Vehicle(s):** Which vehicles affected
- **Timeline:** Expected completion date
- **Budget:** Allocated funding
- **Status:** Planned, In Progress, Completed

### Current Projects

**Example: Vehicle 1108 Replacement**
- Status: **Planned** (Q4 2025)
- Current Vehicle: 2007 Freightliner, 487K miles, Health 30/100
- Replacement: 2025 Freightliner Cascadia
- Budget: $200,000
- Timeline: 12 months to payoff through savings
- Estimated Annual Savings: $18,400

**Example: Trailer Fleet Modernization**
- Status: **Planned** (Q1 2026)
- Vehicles: T102, T105, T106 (all 1990s models)
- Budget: $135,000 (3 trailers × $45K each)
- Timeline: Q1-Q2 2026
- Expected Completion: Q2 2026

### Create New Project

1. Click **"New Project"**
2. Select vehicle(s) to replace
3. Choose replacement type (Tractor/Trailer/Truck)
4. Set timeline (planned completion date)
5. Enter budget amount
6. Add description (optional)
7. Click **"Create"**

Project appears in list and is tracked through completion.

### Project Timeline View

Click project name to see:
- **Decision Date:** When replacement was approved
- **Order Date:** When vehicle was ordered
- **Delivery Date:** Expected arrival
- **Deployment Date:** When it goes into service
- **Old Vehicle Trade-in Date:** When old truck leaves
- **Financial Summary:** Cost breakdown

---

## GEOTAB MONITOR

Real-time fleet tracking and vehicle location monitoring.

### Live Map

Interactive map showing:
- **Green Pin:** Vehicle in service (moving)
- **Yellow Pin:** Vehicle idle (parked)
- **Red Pin:** Vehicle offline (no signal)
- **Click Pin:** See vehicle details

Zoom in/out to see specific locations or full service area.

### Fleet Status Table

Real-time status of all 9 vehicles:

| Vehicle | Status | Location | Speed | Idle Time | Faults |
|---------|--------|----------|-------|-----------|--------|
| 1108 | In Service | New York, NY | 45 mph | 12 min | 3 |
| 117 | Idle | Newark, NJ | 0 mph | 2.5 hrs | 0 |
| 119 | Offline | Unknown | - | - | - |

**Status Meanings:**
- **In Service:** Vehicle moving (active route)
- **Idle:** Vehicle parked and engine running
- **Offline:** No signal from vehicle (communication lost)

### Recent Faults

Latest fault codes from Geotab (from all vehicles):
- Vehicle Number
- Fault Code (e.g., P0087, P0101)
- Timestamp (when detected)
- Severity (GREEN/YELLOW/RED)

### Last Sync

Shows when data was last updated from Geotab:
- **Last Sync:** 2 minutes ago
- **Sync Frequency:** Every hour (automatic)
- **Manual Sync:** Click button to force sync now

---

## ALERTS CENTER

Manage and respond to vehicle and system alerts.

### Alert Types

**Fault Alerts (Equipment Issues)**
- OBD fault codes detected
- Requires Claude AI diagnosis
- Severity: GREEN/YELLOW/RED
- Example: "P0087 - Fuel Rail Pressure Too Low"

**Offline Alerts (Communication)**
- Vehicle lost GPS signal
- No Geotab data received
- Timing: More than 1 hour offline
- Example: "Vehicle 119 offline for 2 hours"

**Health Drop Alerts (Performance)**
- Vehicle health score dropped >15 points in 24 hours
- Indicates rapid deterioration
- Example: "Vehicle 117 health dropped from 72 to 55"

### Alert Status

- **New:** Just received, no action yet
- **Acknowledged:** Seen and noted
- **Resolved:** Issue fixed or cleared

### Managing Alerts

**View Alert:**
Click any alert to see full details:
- Description
- Vehicle involved
- Recommended action
- Cost estimate
- Timing (can wait / schedule soon / urgent)

**Acknowledge Alert:**
1. Click alert to open
2. Click "Acknowledge"
3. Alert moves to "Acknowledged" status
4. Shows your name and timestamp

**Resolve Alert:**
1. After issue is fixed
2. Click "Resolve"
3. Alert cleared from system
4. Archived for history

### Alert History

View resolved alerts:
1. Click "Show Resolved" checkbox
2. See all historical alerts
3. Sorted by date (newest first)

---

## PREDICTIONS PAGE

Machine learning-powered failure forecasting.

### Failure Risk Dashboard

For each vehicle:
- **Risk Score:** 0-100% chance of failure
- **Risk Level:** CRITICAL / HIGH / MODERATE / LOW
- **Predicted Failure Date:** When failure likely occurs
- **Months to Failure:** Countdown (e.g., 1.2 months)

### How Predictions Work

ML models analyze:
- Vehicle age
- Mileage
- Repair history
- Recent faults
- Fault patterns
- Geotab data
- Industry benchmarks

Result: **Probability of failure within 6 months**

### High-Risk Vehicles (Due Soon)

Vehicles predicted to fail within 3 months:

**Vehicle 1108:**
- Risk: 92% (CRITICAL)
- Failure Predicted: March 21, 2026 (35 days)
- Primary Issue: Fuel System (based on P0087, age, repairs)
- Recommendation: **Schedule replacement immediately**
- Cost if kept: $2,400 in repairs likely

**Vehicle T102 (Trailer):**
- Risk: 68% (HIGH)
- Failure Predicted: May 12, 2026 (87 days)
- Primary Issue: Suspension (age 33 years, wear patterns)
- Recommendation: **Plan replacement Q2 2026**

### Supporting Evidence

Click vehicle to see factors influencing prediction:
- 18 years old (above typical 12-year service life)
- 487,000 miles
- 8 major repairs in 12 months (2/3 of annual maintenance budget)
- P0087 fault (fuel system stress indicator)
- Declining health score trend
- Historical patterns match pre-failure vehicles

### Model Accuracy

Each prediction shows:
- **Confidence Level:** 85-95% accuracy
- **Data Points:** 150+ factors analyzed
- **Training Data:** 500+ historical vehicles
- **Update Frequency:** Daily

---

## ANALYTICS PAGE

Comprehensive fleet reporting and data export.

### Fleet Health Trend (90 Days)

Line chart showing health score over 3 months:
- X-axis: Date
- Y-axis: Average Health Score (0-100)
- Trend: Visual representation of fleet condition

**What It Shows:**
- Improving trend: Line going up (good)
- Declining trend: Line going down (concerns)
- Seasonal patterns: Variations by month

Current trend: **Improving** (83.2 from 78.5 three months ago)

### Maintenance Cost Trend (12 Months)

Line chart of monthly repair spending:
- X-axis: Month
- Y-axis: Total Cost ($)
- Shows seasonal spending patterns

**Key Metrics:**
- Total Annual Cost: $45,600
- Highest Month: February 2025 ($4,200)
- Lowest Month: December 2025 ($2,100)
- Trend: Declining (improving operations)

### Health Distribution (Pie Chart)

Vehicle breakdown by health category:
- **Excellent (80+):** 5 vehicles
- **Good (60-79):** 4 vehicles
- **Fair (40-59):** 0 vehicles
- **Poor (<40):** 0 vehicles

Visual pie chart makes distribution instantly clear.

### Top Vehicles by Cost (Table)

Top 5 most expensive vehicles:

| Rank | Vehicle | Repairs | Total Cost | Avg Cost |
|------|---------|---------|-----------|----------|
| 1 | 1108 | 18 | $8,450 | $469 |
| 2 | 117 | 12 | $5,200 | $433 |
| 3 | 1112 | 8 | $3,600 | $450 |

Click vehicle to drill down into repair details.

### Downtime Statistics (Table)

Hours and days each vehicle was out of service:

| Vehicle | Repairs | Total Hours | Total Days | Avg Hours |
|---------|---------|------------|-----------|-----------|
| 1108 | 18 | 68 | 2.8 | 3.8 |
| 119 | 5 | 12 | 0.5 | 2.4 |

Shows vehicles with highest downtime impact.

### Monthly Summary (Table)

Aggregated monthly data:

| Month | Repairs | Total Cost | Avg Cost | Vehicles |
|-------|---------|-----------|----------|----------|
| Feb 2026 | 5 | $2,100 | $420 | 3 |
| Jan 2026 | 7 | $3,200 | $457 | 5 |
| Dec 2025 | 4 | $1,800 | $450 | 2 |

Shows seasonal patterns in fleet maintenance.

### Export Data

Download reports for external analysis:

**CSV Format:**
- Open in Excel
- Full data with all columns
- Good for detailed analysis

**JSON Format:**
- Machine-readable format
- Import to other systems
- API-compatible structure

**Filename Format:** `analytics-report-2026-02-14.csv`

---

## SETTINGS PAGE

User account and system preferences.

### User Settings

**Change Password:**
1. Go to Settings > User Settings
2. Enter current password
3. Enter new password (12+ chars, complex)
4. Confirm new password
5. Click "Update Password"

**Update Email:**
1. Enter new email address
2. Verify with code sent to new email
3. Email updated

**Notification Preferences:**
- ☑️ Email on critical faults
- ☑️ Email on vehicle offline
- ☑️ Weekly summary report
- ☑️ Push notifications (mobile)

### Role-Based Access

Your current role determines what you can see:

**Technician** (Most common):
- View all vehicles and history
- Upload scans
- View alerts
- View repairs
- View predictions

**Manager:**
- Everything Technician can do +
- Create/edit capital projects
- View analytics and reports
- Export data

**Admin:**
- Everything Manager can do +
- User management
- System settings
- Backup controls
- Audit logs

### Two-Factor Authentication (Optional)

Enable for extra security:
1. Go to Settings > Security
2. Click "Enable 2FA"
3. Choose method:
   - Email codes
   - SMS text codes
   - Authenticator app (Google Authenticator)
4. Verify by entering code
5. Save backup codes in safe place

---

## KEYBOARD SHORTCUTS

Speed up navigation:

| Shortcut | Action |
|----------|--------|
| `?` | Show help menu |
| `D` | Go to Dashboard |
| `V` | Go to Vehicles |
| `A` | Go to Alerts |
| `P` | Go to Predictions |
| `S` | Go to Settings |
| `L` | Logout |
| `/` | Focus search |
| `ESC` | Close modal/dropdown |

---

## TROUBLESHOOTING

### Page Won't Load

**Problem:** Dashboard shows blank or error

**Solutions:**
1. Check internet connection
2. Clear browser cache: `Ctrl+Shift+Delete`
3. Refresh page: `Ctrl+R` or `Cmd+R`
4. Try different browser (Chrome, Firefox, Safari)
5. Check if API is running

### Charts Not Displaying

**Problem:** Analytics page shows "No data" or blank charts

**Solutions:**
1. Wait 2-3 seconds for data to load
2. Refresh page
3. Check browser console: `F12` > Console tab
4. Verify your role has access (Manager+ required)

### Can't Download Export

**Problem:** Export button not working or no file downloads

**Solutions:**
1. Check browser download settings
2. Disable pop-up blocker for this site
3. Try different browser
4. Ensure you have file system write permissions

### Timeout Error (504 Gateway Timeout)

**Problem:** "Request took too long"

**Solutions:**
1. Page is loading - wait and try again
2. Server might be busy - try in a few seconds
3. Restart application
4. Check if backend API is running: `curl http://localhost:3000/health`

### 403 Forbidden Error

**Problem:** "You don't have permission to view this"

**Solutions:**
1. You don't have required role
2. Contact administrator for elevated permissions
3. Check current role in Settings
4. Some pages require Manager or Admin access

### Can't Log In

**Problem:** Email/password not working

**Solutions:**
1. Verify email is correct and active
2. Check Caps Lock is off
3. Try "Forgot Password" to reset
4. Contact admin if account issues persist
5. Ensure account hasn't been deactivated

---

## SUPPORT & HELP

**Questions?** Contact us:

- **Email:** support@foxfuel.com
- **Phone:** (555) 123-4567
- **Hours:** Mon-Fri 8 AM - 5 PM EST
- **Emergency:** (555) 911-1111

Include:
- Your email
- What you were trying to do
- Screenshot of error (if applicable)
- Expected vs actual result

We typically respond within 2 hours during business hours.

---

**Web Dashboard User Guide** | Version 1.0 | February 28, 2026
