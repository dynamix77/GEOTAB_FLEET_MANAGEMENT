# FOX FUEL GEOTAB FLEET PQ WORKBOOK — SETUP & USAGE GUIDE

**File:** `FoxFuel_Geotab_Fleet_Baseline_PowerQuery.xlsx`

---

## 🚀 QUICK START (5 MINUTES)

### 1. Create Exports Folder Structure
```
C:\FoxFuel\FleetData\Exports\
├── 2025-12\              ← Current month folder
│   ├── Advanced_Device_Report_20251220_183054.xlsx
│   ├── Advanced_Trips_Summary_Report_20251220_183750.xlsx
│   ├── Active_Engine_Faults_20251220_183846.xlsx
│   └── ...
└── Archive\              (optional, for old months)
```

**Minimum required files in the [YYYY-MM] subfolder:**
- `Advanced_Device_Report_*.xlsx` (required)
- `Advanced_Trips_Summary_Report_*.xlsx` (required)
- `Active_Engine_Faults_*.xlsx` (optional but recommended)

### 2. Open the Workbook & Set Folder Path

1. Open: `FoxFuel_Geotab_Fleet_Baseline_PowerQuery.xlsx`
2. Click: **Data → Get & Transform → Manage Queries** (or **Get Queries**)
3. Find: `prmFolderPath`
4. Right-click → **Edit**
5. In the Power Query Editor, change the path:
   ```
   "C:\FoxFuel\FleetData\Exports"
   ```
   Replace with YOUR folder path, e.g.:
   ```
   "C:\MyCompany\Geotab\Monthly_Exports"
   ```
6. Click: **Close & Load**

### 3. Refresh Data
- Click: **Data → Refresh All** (or **Ctrl+Alt+F5**)
- Wait 10–30 seconds
- Data will populate in Sheets 10_Baseline, 20_30Day_Ops, 30_Faults, 40_Data_Quality, 50_Fleet_Dashboard

### 4. Review Results
- **Sheet 10_Baseline:** Complete vehicle data (odometer, engine hours, faults, status)
- **Sheet 50_Fleet_Dashboard:** Executive summary with GREEN/YELLOW/RED status

---

## 📋 POWER QUERY SETUP (IF NEEDED)

**If Power Query queries are not yet created** (first-time setup), follow these steps:

### Step 1: Create Parameter Query
1. Data → Get & Transform → Blank Query
2. Paste from **Fox_Fuel_Geotab_PQ_M_Code_Reference.md**, Section 1: `prmFolderPath`
3. Name it: `prmFolderPath`
4. Right-click Properties → **Uncheck** "Enable Load"
5. Click **Close & Load**

### Step 2: Create Helper Function
1. Blank Query → Paste `fnSkipGeotabMeta` from M Code Reference, Section 2
2. Name it: `fnSkipGeotabMeta`
3. **Uncheck** "Enable Load" → **Close & Load**

### Step 3: Create Data Queries (copy from M Code Reference Sections 3–7)
For each of these, create a new Blank Query and paste the M code:
- `qryAdvancedDeviceReport` (Section 3) → Name it → **Uncheck** Load → Close & Load
- `qryAdvancedTripsSum` (Section 4) → Name it → **Uncheck** Load → Close & Load
- `qryActiveFaults` (Section 5) → Name it → **Uncheck** Load → Close & Load
- `qryFaultHistory` (Section 6) → Name it → **Uncheck** Load → Close & Load
- `qryWatchdog` (Section 7) → Name it → **Uncheck** Load → Close & Load

### Step 4: Create Master Merge Query
1. Blank Query → Paste `qryFleetBaseline` from Section 8
2. Name it: `qryFleetBaseline`
3. **CHECK** "Enable Load" ← IMPORTANT!
4. Click **Load To...** → Select **Existing Worksheet** → Choose **10_Baseline** sheet
5. Click **OK**

### Step 5: Edit Parameter & Refresh
1. Right-click `prmFolderPath` → Edit
2. Change path to your exports folder
3. Click **Close & Load**
4. Click **Data → Refresh All**

---

## 📊 WORKBOOK SHEETS AT A GLANCE

| Sheet | Purpose | Data Source | Use Case |
|-------|---------|-------------|----------|
| **00_ReadMe** | Usage guide | Manual | First-time reference |
| **01_Inputs** | Input report types | Manual | Verify required files |
| **02_PQ_Queries** | Query index | Manual | Understand dependencies |
| **10_Baseline** | Master vehicle data | Power Query | All vehicle metrics |
| **20_30Day_Ops** | Operations summary | Power Query | Miles & idle analysis |
| **30_Faults** | Fault summary | Power Query | Fault analysis |
| **40_Data_Quality** | Quality flags | Power Query | Identify missing data |
| **50_Fleet_Dashboard** | Executive summary | Power Query | Status overview |
| **90_PQ_M_Code** | M code reference | Manual | Setup guide |

---

## 🔄 MONTHLY REFRESH ROUTINE

**Time required:** ~5 minutes

1. **Export from Geotab**
   - Generate reports for current month
   - Download to: `C:\FoxFuel\FleetData\Exports\[YYYY-MM]\`
   - Example: `C:\FoxFuel\FleetData\Exports\2025-12\` for December

2. **Open Workbook**
   - File → Open → `FoxFuel_Geotab_Fleet_Baseline_PowerQuery.xlsx`

3. **Refresh All**
   - Click: **Data → Refresh All**
   - Wait for completion

4. **Review Dashboard**
   - Check Sheet **50_Fleet_Dashboard**
   - Note RED status vehicles
   - Check top 5 by faults and idle

5. **Save**
   - File → Save (Ctrl+S)

---

## ⚠️ TROUBLESHOOTING

| Problem | Cause | Solution |
|---------|-------|----------|
| **"File not found" error** | Wrong folder path or missing exports | Check `prmFolderPath` → Verify [YYYY-MM] subfolder exists |
| **All data is blank** | Exports in root folder, not [YYYY-MM] subfolder | Move exports to subfolder: `Exports\2025-12\` |
| **"Column 'DeviceName' does not exist"** | Geotab changed report format | Edit query in Power Query → Update column name in `Table.RenameColumns()` |
| **Refresh takes > 1 minute** | Large files or duplicates in folder | Delete old exports; keep only current month |
| **RED status for all vehicles** | Devices offline or data missing | Verify in Geotab that devices are online; re-export |

---

## 📌 KEY COLUMN DEFINITIONS

**Readiness Status Logic:**
- 🟢 **GREEN** = Device online + Core metrics (odometer, engine hours) present + No active faults
- 🟡 **YELLOW** = Device online + Core metrics present + Has active faults
- 🔴 **RED** = Device offline OR missing core metrics

**Data Quality Flags:**
- `OK` = All data present
- `Offline` = Device not communicating
- `Odometer:Missing` = Current odometer reading is null/zero
- `EngHours:Missing` = Current engine hours is null

**30-Day Metrics:**
- `Miles_30D` = Total miles driven (last 30 days)
- `Miles_PerWeek` = Calculated average (Miles_30D ÷ 4.3)
- `IdleHours_30D` = Total idle hours (last 30 days)
- `IdleHours_PerDay` = Calculated average (IdleHours_30D ÷ 30)

---

## 📁 FOLDER PARAMETER REFERENCE

The single point of configuration for all Power Query imports:

**Query Name:** `prmFolderPath`  
**Type:** Parameter  
**Edit via:** Data → Manage Queries → Edit prmFolderPath  

**Current Value:** (Edit to your folder path)
```
"C:\FoxFuel\FleetData\Exports"
```

**Expected Subfolder Structure:**
```
[Folder Path]\2025-12\
├── Advanced_Device_Report_*.xlsx
├── Advanced_Trips_Summary_Report_*.xlsx
├── Active_Engine_Faults_*.xlsx
├── Advanced_Engine_Fault_Report_*.xlsx  (optional)
└── Watchdog_Report_*.xlsx  (optional)
```

---

## ✅ SUCCESS CRITERIA

After first setup, verify:
- [ ] Sheet **10_Baseline** contains vehicle rows (not blank)
- [ ] **ReadinessStatus** column shows Green/Yellow/Red values
- [ ] **OdometerMiles** and **EngineHours** have numeric values
- [ ] Sheet **50_Fleet_Dashboard** shows status counts (GREEN, YELLOW, RED)
- [ ] Refresh All completes in < 1 minute

---

## 📞 SUPPORT RESOURCES

- **Build Guide:** See `Fox_Fuel_Geotab_PQ_Build_Guide.md` (detailed)
- **M Code Reference:** See `Fox_Fuel_Geotab_PQ_M_Code_Reference.md` (all code)
- **Implementation Checklist:** See `Fox_Fuel_Geotab_PQ_Quick_Start_Checklist.md` (step-by-step)

---

**Last Updated:** December 20, 2025  
**Workbook Version:** 1.0  
**Excel Required:** Excel 2016+ with Power Query support
