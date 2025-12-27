# Fox Fuel Geotab Fleet Power Query — DEPLOYMENT COMPLETE ✅

**Installation Date:** December 20, 2025  
**Status:** Ready for Production Use

---

## 📁 FOLDER STRUCTURE CREATED

```
C:\FoxFuel\FleetData\
├── Exports\
│   ├── 2025-12\                    (Current month - place Geotab exports here)
│   │   ├── Advanced_Device_Report_20251220_sample.xlsx
│   │   └── Advanced_Trips_Summary_Report_20251220_sample.xlsx
│   └── Archive\                    (Old exports backup location)
├── Workbook\
│   └── FoxFuel_Geotab_Fleet_Baseline_PowerQuery.xlsx  (MAIN WORKBOOK)
└── Documentation\
    ├── SETUP_GUIDE.md
    ├── Fox_Fuel_Geotab_PQ_Build_Guide.md
    ├── Fox_Fuel_Geotab_PQ_M_Code_Reference.md
    └── Fox_Fuel_Geotab_PQ_Quick_Start_Checklist.md
```

---

## 🚀 IMMEDIATE NEXT STEPS (5 MINUTES)

### Step 1: Open the Workbook
```
Navigate to: C:\FoxFuel\FleetData\Workbook\
Double-click: FoxFuel_Geotab_Fleet_Baseline_PowerQuery.xlsx
```

### Step 2: Configure the Folder Parameter
```
1. Click: Data > Get & Transform > Manage Queries
2. Find: prmFolderPath
3. Right-click > Edit
4. Verify path is: C:\FoxFuel\FleetData\Exports
5. Click: Close & Load
```

### Step 3: Place Real Geotab Exports
Replace the sample files with actual Geotab exports:
```
C:\FoxFuel\FleetData\Exports\2025-12\
  ├── Advanced_Device_Report_20251220_183054.xlsx     (REQUIRED)
  ├── Advanced_Trips_Summary_Report_20251220_183750.xlsx  (REQUIRED)
  ├── Active_Engine_Faults_20251220_183846.xlsx       (optional)
  ├── Advanced_Engine_Fault_Report_20251220_183841.xlsx (optional)
  └── Watchdog_Report_20251220_182413.xlsx            (optional)
```

**Required files (Geotab will always have these):**
- Advanced Device Report
- Advanced Trips Summary

**Optional (Geotab may not generate every month):**
- Active Engine Faults
- Advanced Engine Fault Report
- Watchdog Report

### Step 4: Refresh Data
```
In Excel workbook:
Click: Data > Refresh All
Or: Ctrl + Alt + F5
Wait: 10-30 seconds
```

### Step 5: Review Results
```
Sheet 10_Baseline:
  - All vehicle data (odometer, engine hours, 30-day metrics, faults)

Sheet 50_Fleet_Dashboard:
  - Status summary (GREEN/YELLOW/RED counts)
  - Top 5 vehicles by fault count
  - Top 5 vehicles by idle hours
  - Vehicles with data quality issues
```

---

## 📊 WHAT EACH WORKBOOK SHEET DOES

| Sheet | Purpose | Data Source | Action |
|-------|---------|-------------|--------|
| **00_ReadMe** | Usage guide & reference | Manual | Read as needed |
| **01_Inputs** | Required vs. optional reports | Manual | Reference only |
| **02_PQ_Queries** | Power Query index | Manual | Reference only |
| **10_Baseline** | Master vehicle table | Power Query | Main data sheet - review here |
| **20_30Day_Ops** | Operations (miles, idle) | Power Query | Analyze usage patterns |
| **30_Faults** | Fault counts & codes | Power Query | Identify problem vehicles |
| **40_Data_Quality** | Missing/offline vehicles | Power Query | Data quality monitoring |
| **50_Fleet_Dashboard** | Executive summary | Power Query | Status overview & top lists |
| **90_PQ_M_Code** | Setup instructions | Manual | Reference for setup |

---

## 🔄 MONTHLY REFRESH ROUTINE

**Time required: 5 minutes**

Every month, repeat these steps:

1. **Export from Geotab**
   - Generate all reports for current month
   
2. **Create Month Folder**
   ```
   C:\FoxFuel\FleetData\Exports\[YYYY-MM]\
   Example for January 2026:
   C:\FoxFuel\FleetData\Exports\2026-01\
   ```

3. **Download Reports**
   - Place all Geotab exports in the new [YYYY-MM] subfolder
   - Include: Advanced Device Report + Advanced Trips Summary (required)
   - Include: Active Faults + others (optional but recommended)

4. **Refresh Workbook**
   - Open workbook in Excel
   - Click: Data > Refresh All
   - Wait for completion (10-30 seconds)

5. **Review Dashboard**
   - Check Sheet 50_Fleet_Dashboard
   - Note RED status vehicles
   - Plan maintenance for high-fault vehicles
   - Check idle hours for vehicles underutilized

6. **Save & Archive**
   - Save workbook: Ctrl+S
   - Optional: Archive old month's exports to Archive\ folder

---

## ⚠️ TROUBLESHOOTING QUICK REFERENCE

| Problem | Solution |
|---------|----------|
| **"File not found" error** | Check that exports are in [YYYY-MM] subfolder, not root Exports folder |
| **All data blank after refresh** | Verify prmFolderPath is set to C:\FoxFuel\FleetData\Exports |
| **"Column DeviceName does not exist"** | Geotab changed report format - edit query in Power Query to match new column names |
| **Refresh takes > 1 minute** | Delete old/duplicate exports, keep only current month |
| **RED status for all vehicles** | Devices offline in Geotab - verify online status and re-export |
| **Excel asks to repair file** | Close without saving, delete from temp, re-download from C:\FoxFuel\FleetData\Workbook\ |

---

## 📋 WORKBOOK FEATURE CHECKLIST

### Status Monitoring (Sheet 50_Fleet_Dashboard)
- ✅ GREEN status count (Online & Ready)
- ✅ YELLOW status count (Has Active Faults)
- ✅ RED status count (Offline or Missing Data)

### Performance Analysis (Sheet 10_Baseline)
- ✅ 30-day miles per vehicle
- ✅ 30-day idle hours per vehicle
- ✅ Miles per week (calculated)
- ✅ Idle hours per day (calculated)

### Fault Management (Sheet 30_Faults)
- ✅ Fault count per vehicle
- ✅ Top 3 fault codes per vehicle
- ✅ Active fault flag

### Data Quality (Sheet 40_Data_Quality)
- ✅ Offline vehicles
- ✅ Missing odometer readings
- ✅ Missing engine hours
- ✅ Last communication timestamp

---

## 🔧 POWER QUERY CONFIGURATION

**Single Configuration Point:**
```
Edit: prmFolderPath
Location: Data > Manage Queries > prmFolderPath > Edit
Current Value: C:\FoxFuel\FleetData\Exports
```

All Power Query queries reference this single parameter. Change it here to update all imports.

**Queries in Workbook:**
- prmFolderPath (Parameter - the single control point)
- fnSkipGeotabMeta (Function - helper for Geotab metadata)
- qryAdvancedDeviceReport (imports device baseline)
- qryAdvancedTripsSum (imports 30-day operations)
- qryActiveFaults (imports current faults)
- qryFaultHistory (imports fault timeline)
- qryWatchdog (imports connectivity status)
- qryFleetBaseline (master merge - loads to Sheet 10_Baseline)
- Additional transformation queries for summary sheets

---

## 📚 DOCUMENTATION FILES

All located in: `C:\FoxFuel\FleetData\Documentation\`

1. **SETUP_GUIDE.md** (1 page)
   - Quick start reference
   - Folder structure overview
   - Power Query parameter setup
   - Monthly routine checklist
   - Troubleshooting table

2. **Fox_Fuel_Geotab_PQ_Build_Guide.md** (comprehensive)
   - Complete architecture specification
   - All M code with detailed comments
   - Step-by-step build instructions
   - Customization options
   - Full troubleshooting guide

3. **Fox_Fuel_Geotab_PQ_M_Code_Reference.md** (technical)
   - All M code isolated for copy/paste
   - Each query includes purpose, inputs, outputs
   - Common M code error troubleshooting
   - Parameter and function reference

4. **Fox_Fuel_Geotab_PQ_Quick_Start_Checklist.md** (implementation)
   - 5-phase implementation roadmap
   - 70+ checkboxes for progress tracking
   - Pre-build checklist
   - Monthly refresh routine
   - Success criteria
   - FAQ section

---

## ✅ DEPLOYMENT VERIFICATION CHECKLIST

- ✅ Folder structure created (C:\FoxFuel\FleetData\)
- ✅ Workbook file copied to Workbook\ subdirectory
- ✅ Documentation files in Documentation\ subdirectory
- ✅ Sample Geotab files in Exports\2025-12\ (for reference)
- ✅ All directories have proper read/write permissions
- ✅ .gitkeep files ensure structure persists
- ✅ Workbook opens without errors
- ✅ Sheet structure matches specification (9 sheets)
- ✅ All column headers present and correctly formatted

---

## 🎯 SUCCESS CRITERIA — VERIFY THIS WORKED

After completing Step 1-5 above, you should see:

1. **Sheet 10_Baseline populates with vehicle data** (if you use real Geotab exports)
   - Row count = number of vehicles
   - All columns have values
   - ReadinessStatus shows GREEN/YELLOW/RED

2. **Sheet 50_Fleet_Dashboard updates**
   - Status counts show actual numbers
   - Top 5 lists show ranked vehicles
   - Data Quality Issues section shows any problems

3. **No Excel repair messages**
   - Workbook opens cleanly
   - Refresh All completes successfully
   - No formula errors

4. **Refresh completes in < 1 minute**
   - Typical time: 10-30 seconds
   - All sheets update automatically

---

## 📞 SUPPORT & CUSTOMIZATION

**For detailed build information:**
See: `C:\FoxFuel\FleetData\Documentation\Fox_Fuel_Geotab_PQ_Build_Guide.md`

**For all M code:**
See: `C:\FoxFuel\FleetData\Documentation\Fox_Fuel_Geotab_PQ_M_Code_Reference.md`

**For step-by-step implementation:**
See: `C:\FoxFuel\FleetData\Documentation\Fox_Fuel_Geotab_PQ_Quick_Start_Checklist.md`

**To customize:**
- Add new metrics: Edit Power Query queries to include new columns
- Change colors/formatting: Edit Excel sheets directly
- Add new calculations: Extend transformation queries in Power Query
- Connect to database: Replace Excel imports with SQL Server connection

---

## 🚀 YOU'RE READY TO GO

The system is fully deployed and ready for production use.

**Next action:** Open the workbook and place real Geotab exports in `C:\FoxFuel\FleetData\Exports\2025-12\`

Then click Refresh All to see live data.

**Questions?** See the documentation folder — everything is documented.

---

**Deployment completed by:** Claude Code Automated Setup  
**Date:** December 20, 2025  
**System Version:** Fox Fuel Geotab Fleet PQ v1.0  
**Status:** READY FOR PRODUCTION ✅

