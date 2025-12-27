# Quick Start Guide

Get up and running with Fox Fuel Fleet Management System

---

## FOR USERS (5 Minutes)

### Step 1: Login
- Go to **https://fleet.foxfuel.com**
- Enter **email** and **password**
- Click **Login**

### Step 2: View Your Fleet
- Click **Vehicles** in menu
- See all 9 vehicles with health scores
- Click any vehicle for details

### Step 3: Check Alerts
- Click **Alerts**
- View recent issues and fault codes
- Acknowledge alerts as needed

### Step 4: Run a Scan (Mobile)
- Open **Fox Fuel Fleet** app
- Go to **Scan** tab
- Connect ANCEL HD120 scanner via Bluetooth
- Tap "Start Scan"
- Upload results

### Step 5: Export Data
- Go to **Analytics**
- Scroll to bottom
- Click **Download as CSV** or **Download as JSON**
- File downloads automatically

---

## FOR DEVELOPERS (15 Minutes)

### Step 1: Clone Repository

```bash
git clone https://github.com/foxfuel/fleet-management.git
cd fleet-management
```

### Step 2: Install Dependencies

```bash
# Backend
cd backend
npm install

# Frontend
cd ../web
npm install

# Mobile
cd ../mobile
npm install
```

### Step 3: Setup Environment

Copy `.env.example` to `.env`:

```bash
cp backend/.env.example backend/.env
```

Edit `backend/.env`:
```
DB_HOST=localhost
DB_PORT=5432
DB_NAME=fox_fuel
DB_USER=admin
DB_PASSWORD=your_password
JWT_SECRET=your_secret_key
CLAUDE_API_KEY=sk-ant-your-key
```

### Step 4: Database Setup

```bash
cd backend
npm run migrate
npm run seed
```

### Step 5: Start Development

```bash
# Backend (port 3000)
cd backend && npm start

# Web (port 5173) - new terminal
cd web && npm run dev

# Mobile (port 8081) - new terminal
cd mobile && npm start
```

### Step 6: Verify Everything

- Backend: http://localhost:3000 → Should return `{ status: "ok" }`
- Web: http://localhost:5173 → Should show login page
- Mobile: Expo running on device/simulator

---

## FOR ADMINISTRATORS (30 Minutes)

### Step 1: Access Admin Panel

1. Login to **https://fleet.foxfuel.com**
2. Go to **Settings**
3. Click **Administration** (Admin only)

### Step 2: Manage Users

**Create User:**
1. Click **Users**
2. Click **Add User**
3. Enter email address
4. Select role (Technician/Manager/Admin)
5. Click **Create**
6. User receives email with password reset link

**Reset Password:**
1. Find user in list
2. Click **Reset Password**
3. User gets email with reset link

**Delete User:**
1. Find user in list
2. Click **Delete**
3. Confirm deletion
4. User account deactivated

### Step 3: Monitor System

**Check Health:**
1. Go to **Settings > System Health**
2. View:
   - CPU & Memory usage
   - Database connections
   - API response times
   - Last backup time

**View Logs:**
1. Go to **Settings > Logs**
2. Filter by:
   - Date range
   - Log level (Error/Warning/Info)
   - User
3. Export logs as CSV

### Step 4: Backup Database

**Manual Backup:**
```bash
pg_dump -U admin fox_fuel > backup.sql
gzip backup.sql
```

**Restore from Backup:**
```bash
gunzip backup.sql.gz
psql -U admin fox_fuel < backup.sql
```

**Verify Backup:**
```bash
ls -lh backup.sql.gz
```

### Step 5: Update System

**Apply Security Patch:**
1. Download latest code: `git pull origin main`
2. Install dependencies: `npm install`
3. Run migrations: `npm run migrate`
4. Restart services: `systemctl restart fox-fuel-api`

---

## MOST COMMON TASKS

### How to Add a Vehicle

1. Go to **Vehicles**
2. Click **Add Vehicle**
3. Fill in details:
   - Number (e.g., "1108")
   - Type (Tractor/Tank/Trailer)
   - Year
   - Make/Model
   - VIN
4. Click **Save**

### How to Upload a Scan

**From Mobile App:**
1. Go to **Scan**
2. Select vehicle
3. Connect ANCEL HD120
4. Tap "Start Scan"
5. Wait for fault codes
6. Tap "Diagnose"
7. Review Claude AI diagnosis
8. Tap "Upload"

**From Web Dashboard:**
1. Go to **Vehicles**
2. Click vehicle
3. Click **Upload Scan**
4. Select file (CSV or JSON)
5. Click **Import**

### How to Create Repair Record

1. Go to **Vehicles**
2. Click vehicle
3. Click **New Repair**
4. Fill in:
   - Repair type
   - Status (Planned/In Progress/Completed)
   - Estimated cost
   - Notes
5. Click **Create**

### How to View Fleet Health

1. Go to **Dashboard**
2. See **Fleet Health Score** card (0-100)
3. Green = Good, Yellow = Monitor, Red = Urgent
4. Click for 90-day trend chart

### How to Export Analytics

1. Go to **Analytics**
2. Scroll down
3. Choose format:
   - **CSV** - Open in Excel
   - **JSON** - Import to other systems
4. Click **Download**
5. File saves with date in filename

---

## COMMON COMMANDS

### Backend Commands

```bash
cd backend

# Start development server
npm start

# Run database migrations
npm run migrate

# Seed sample data
npm run seed

# Run tests
npm test

# Check code quality
npm run lint

# Production build
npm run build
```

### Web Commands

```bash
cd web

# Start development server
npm run dev

# Production build
npm run build

# Preview production build
npm run preview

# Run tests
npm test
```

### Mobile Commands

```bash
cd mobile

# Start Expo
npm start

# Build for iOS
eas build --platform ios

# Build for Android
eas build --platform android

# Deploy to app store
eas submit
```

---

## NETWORK PORTS

| Service | Port | URL |
|---------|------|-----|
| Backend API | 3000 | http://localhost:3000 |
| Web Dashboard | 5173 | http://localhost:5173 |
| ML Service | 5000 | http://localhost:5000 |
| Database | 5432 | localhost:5432 |
| Redis (optional) | 6379 | localhost:6379 |

---

## FILE STRUCTURE

```
fox-fuel-fleet-management/
├── backend/
│   ├── server.js
│   ├── routes/
│   ├── models/
│   ├── services/
│   └── .env
├── web/
│   ├── src/
│   ├── public/
│   └── vite.config.js
├── mobile/
│   ├── app/
│   ├── assets/
│   └── app.json
├── ml-service/
│   ├── app.py
│   └── requirements.txt
├── docs/
│   ├── API_REFERENCE.md
│   ├── USER_GUIDE_WEB_DASHBOARD.md
│   └── ...
└── README.md
```

---

## TROUBLESHOOTING

| Problem | Solution |
|---------|----------|
| Can't connect to database | Check DB_HOST, DB_PORT, DB_USER in .env |
| Port already in use | Kill existing process: `lsof -i :3000` then `kill -9 <PID>` |
| Authentication fails | Check JWT_SECRET is set in .env |
| Scans won't upload | Verify backend is running and accessible |
| Charts don't show | Wait 2 seconds for data load, then refresh |
| Mobile app crashes | Update to latest version, clear cache |

---

## NEXT STEPS

**After Quick Start:**
1. Read **API_REFERENCE.md** for detailed endpoint docs
2. Read **USER_GUIDE_WEB_DASHBOARD.md** for all features
3. Read **DEPLOYMENT_GUIDE.md** for production setup
4. Read **SECURITY_GUIDE.md** for compliance info

---

## SUPPORT

- **Documentation:** See `/docs` folder
- **Issues:** Report on GitHub Issues
- **Questions:** Email support@foxfuel.com
- **Emergency:** Call (555) 911-1111

---

**Quick Start Guide** | February 28, 2026 | Production Ready
