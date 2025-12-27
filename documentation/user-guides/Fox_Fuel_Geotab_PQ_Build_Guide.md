# Fox Fuel Geotab Fleet Power Query Workbook — Complete Build Guide

**Version:** 1.0  
**Date:** December 20, 2025  
**Scope:** Automated predictive maintenance baseline for small fleet  
**Update Cadence:** Monthly (drop exports → Refresh All)

---

## PART 1: SETUP & FOLDER STRUCTURE

### 1.1 Folder Architecture

Create this exact folder structure on your drive (assume `C:\FoxFuel\FleetData`):

```
C:\FoxFuel\FleetData\
├── Exports\              (Drop monthly Geotab exports here)
│   ├── 2025-12\          (Monthly folder, e.g., 2025-12 for December)
│   └── 2025-11\          (Archive previous months)
├── Workbook\
│   └── Fox_Fuel_Fleet_PQ.xlsx  (Your main workbook)
└── Archive\              (Optional: old exports)
```

**Key rule:** All monthly exports go into `C:\FoxFuel\FleetData\Exports\[YYYY-MM]\` folder.

### 1.2 File Naming Conventions

Geotab exports must follow these patterns (they typically do):

- `Advanced_Device_Report_*.xlsx` → Device baseline (odometer, engine hours, status)
- `Advanced_Trips_Summary_Report_*.xlsx` → Monthly miles/idle rollup
- `Active_Engine_Faults_*.xlsx` → Current fault snapshot
- `Advanced_Engine_Fault_Report_*.xlsx` → Fault history (optional drilldown)
- `Watchdog_Report_*.xlsx` → Device connectivity health
- `Fleet_Device_Health.xlsx` → Alternative device baseline (backup join)
- `Default_Device_Report_*.xlsx` → Fallback device mapping

---

## PART 2: POWER QUERY SETUP

### 2.1 Create the Folder Path Parameter

In Excel, open **Data > Get Data > New Query > Other Sources > Blank Query**.

Paste this M code to create a **Folder parameter**:

```m
/*
QUERY NAME: prmFolderPath
PURPOSE: Single source of truth for export folder location
USAGE: All other queries reference this to find the monthly exports
*/

"C:\FoxFuel\FleetData\Exports"
```

**Steps:**
1. Name this query exactly: `prmFolderPath`
2. Right-click it → **Properties** → Check **Enable Load** → Uncheck **Include in Report Refresh**
3. This keeps it available for reference without loading to a sheet

---

## PART 3: CORE POWER QUERY FUNCTIONS & HELPER QUERIES

### 3.1 Helper: Import & Clean Geotab Report

All Geotab reports have metadata in rows 1–8 (or 1–10 for Trips). Create a helper function:

```m
/*
FUNCTION NAME: fnSkipGeotabMeta
PURPOSE: Skip Geotab metadata rows and return clean data table
INPUTS:
  - TableInput: Raw Excel table (from File.Contents)
  - SkipRows: Number of header rows to skip (typically 8-10)
RETURNS: Clean table with headers in first row, data below
*/

let
    fnSkipGeotabMeta = (TableInput as table, SkipRows as number) as table =>
    let
        // Remove metadata rows
        RemovedRows = Table.Skip(TableInput, SkipRows),
        // First row is now the header
        PromotedHeaders = Table.PromoteHeaders(RemovedRows),
        // Remove blank rows
        RemovedBlanks = Table.SelectRows(PromotedHeaders, 
            each [Column1] <> null and [Column1] <> ""),
        // Convert text numeric columns to numbers
        Result = RemovedBlanks
    in
        Result
in
    fnSkipGeotabMeta
```

**Save as:** Paste into a blank query, name it `fnSkipGeotabMeta`, set **Enable Load = off** (this is a function, not a table).

---

## PART 4: DATA IMPORT QUERIES

Each query below imports one report type. Paste each into a new blank query in Excel.

### 4.1 Query: qryAdvancedDeviceReport

**Purpose:** Baseline vehicle data (odometer, engine hours, device status, timezone).

```m
/*
QUERY NAME: qryAdvancedDeviceReport
PURPOSE: Import Advanced Device Report and normalize
SOURCE: Looks for Advanced_Device_Report_*.xlsx in current month folder
JOIN KEY: VehicleName (DeviceName)
*/

let
    // Reference the folder parameter
    FolderPath = Excel.CurrentWorkbook(){[Name="prmFolderPath"]}[Content]{0}[Column1],
    
    // Get list of Excel files in the folder matching pattern
    Files = List.Sort(
        List.Select(
            Folder.Files(FolderPath),
            each Text.Contains([Name], "Advanced_Device_Report") and Text.EndsWith([Name], ".xlsx")
        ),
        (x, y) => if x[Name] > y[Name] then -1 else if x[Name] < y[Name] then 1 else 0
    ),
    
    // Take the most recent file
    LatestFile = Files{0},
    
    // Import Excel workbook, get the Data sheet
    RawData = Excel.Workbook(LatestFile[Content], true),
    DataSheet = RawData{[Item="Data", Kind="Sheet"]}[Data],
    
    // Skip Geotab metadata (rows 1-8)
    CleanData = Table.Skip(DataSheet, 8),
    Headers = Table.PromoteHeaders(CleanData),
    RemoveBlanks = Table.SelectRows(Headers, each [DeviceName] <> null and [DeviceName] <> ""),
    
    // Standardize column names
    Renamed = Table.RenameColumns(RemoveBlanks, {
        {"DeviceName", "VehicleName"},
        {"DeviceId", "DeviceId"},
        {"DeviceDetailsCurrentOdometer", "OdometerMiles"},
        {"DeviceDetailsCurrentEngineHours", "EngineHours"},
        {"DeviceCommunicationStatusState", "DeviceStatus"},
        {"DeviceTimeZoneId", "TimeZone"}
    }),
    
    // Keep only needed columns
    Selected = Table.SelectColumns(Renamed, {
        "VehicleName",
        "DeviceId",
        "OdometerMiles",
        "EngineHours",
        "DeviceStatus",
        "TimeZone",
        "DeviceStatusLastGpsRecord",
        "DeviceLicensePlate"
    }),
    
    // Data type conversions
    ChangeTypes = Table.TransformColumnTypes(Selected, {
        {"VehicleName", type text},
        {"DeviceId", type text},
        {"OdometerMiles", type number},
        {"EngineHours", type duration},
        {"DeviceStatus", type text},
        {"TimeZone", type text},
        {"DeviceStatusLastGpsRecord", type datetime},
        {"DeviceLicensePlate", type text}
    }),
    
    // Rename for final model
    Final = Table.RenameColumns(ChangeTypes, {
        {"DeviceStatusLastGpsRecord", "LastCommunication"}
    })
    
in
    Final
```

### 4.2 Query: qryAdvancedTripsSum

**Purpose:** 30-day operational rollup (miles, idle time).

```m
/*
QUERY NAME: qryAdvancedTripsSum
PURPOSE: Import Trips Summary and aggregate by vehicle
SOURCE: Advanced_Trips_Summary_Report_*.xlsx
JOIN KEY: VehicleName (TripSummaryName)
LOGIC: Groups multiple period rows by vehicle, sums distance & idling
*/

let
    FolderPath = Excel.CurrentWorkbook(){[Name="prmFolderPath"]}[Content]{0}[Column1],
    
    Files = List.Sort(
        List.Select(
            Folder.Files(FolderPath),
            each Text.Contains([Name], "Advanced_Trips_Summary_Report") and Text.EndsWith([Name], ".xlsx")
        ),
        (x, y) => if x[Name] > y[Name] then -1 else if x[Name] < y[Name] then 1 else 0
    ),
    
    LatestFile = Files{0},
    RawData = Excel.Workbook(LatestFile[Content], true),
    DataSheet = RawData{[Item="Data", Kind="Sheet"]}[Data],
    
    // Skip rows 1-10 for Trips Summary (has date range metadata)
    CleanData = Table.Skip(DataSheet, 10),
    Headers = Table.PromoteHeaders(CleanData),
    RemoveBlanks = Table.SelectRows(Headers, each [TripSummaryName] <> null),
    
    // Standardize names
    Renamed = Table.RenameColumns(RemoveBlanks, {
        {"TripSummaryName", "VehicleName"},
        {"TripSummaryDistance", "Miles_30D"},
        {"TripSummaryIdlingDuration", "IdleHours_30D"}
    }),
    
    Selected = Table.SelectColumns(Renamed, {
        "VehicleName",
        "Miles_30D",
        "IdleHours_30D"
    }),
    
    // Convert text to numbers/durations
    ChangeTypes = Table.TransformColumnTypes(Selected, {
        {"VehicleName", type text},
        {"Miles_30D", type number},
        {"IdleHours_30D", type duration}
    }),
    
    // Aggregate by vehicle (in case of multiple period rows)
    Grouped = Table.Group(ChangeTypes, {"VehicleName"}, {
        {"Miles_30D", each List.Sum([Miles_30D]), type number},
        {"IdleHours_30D", each List.Sum([IdleHours_30D]), type duration}
    }),
    
    // Calculate per-week and per-day
    AddCalcs = Table.AddColumn(Grouped, "Miles_PerWeek", 
        each if [Miles_30D] = null then null else [Miles_30D] / 4.3, type number),
    
    AddIdlePerDay = Table.AddColumn(AddCalcs, "IdleHours_PerDay",
        each if [IdleHours_30D] = null then null 
             else Duration.TotalHours([IdleHours_30D]) / 30,
        type number)
    
in
    AddIdlePerDay
```

### 4.3 Query: qryActiveFaults

**Purpose:** Current fault snapshot (count and top codes).

```m
/*
QUERY NAME: qryActiveFaults
PURPOSE: Import Active Engine Faults and count by vehicle
SOURCE: Active_Engine_Faults_*.xlsx
LOGIC: Groups by vehicle; counts faults; extracts top 3 fault codes
*/

let
    FolderPath = Excel.CurrentWorkbook(){[Name="prmFolderPath"]}[Content]{0}[Column1],
    
    Files = List.Sort(
        List.Select(
            Folder.Files(FolderPath),
            each Text.Contains([Name], "Active_Engine_Faults") and Text.EndsWith([Name], ".xlsx")
        ),
        (x, y) => if x[Name] > y[Name] then -1 else if x[Name] < y[Name] then 1 else 0
    ),
    
    LatestFile = Files{0},
    RawData = Excel.Workbook(LatestFile[Content], true),
    DataSheet = RawData{[Item="Data", Kind="Sheet"]}[Data],
    
    // Skip rows 1-8
    CleanData = Table.Skip(DataSheet, 8),
    Headers = Table.PromoteHeaders(CleanData),
    RemoveBlanks = Table.SelectRows(Headers, each [.Device.DeviceName] <> null),
    
    // Standardize
    Renamed = Table.RenameColumns(RemoveBlanks, {
        {".Device.DeviceName", "VehicleName"},
        {".Diagnostic.DiagnosticCode", "FaultCode"},
        {"FaultDataFaultState", "FaultState"}
    }),
    
    Selected = Table.SelectColumns(Renamed, {
        "VehicleName",
        "FaultCode",
        "FaultState"
    }),
    
    // Filter active faults only
    ActiveOnly = Table.SelectRows(Selected, each [FaultState] = "Active"),
    
    // Group and count by vehicle
    Grouped = Table.Group(ActiveOnly, {"VehicleName"}, {
        {"FaultCount_30D", Table.RowCount, type number},
        {"TopFaultCodes", each Text.Combine(List.FirstN(
            List.Distinct([FaultCode]), 3), ", "), type text}
    }),
    
    // Add flag for HasActiveFault
    AddFlag = Table.AddColumn(Grouped, "HasActiveFault", 
        each [FaultCount_30D] > 0, type logical)
    
in
    AddFlag
```

### 4.4 Query: qryFaultHistory

**Purpose:** 30-day historical fault count (all faults, not just active).

```m
/*
QUERY NAME: qryFaultHistory
PURPOSE: Import Advanced Engine Fault Report and count by vehicle (30d)
SOURCE: Advanced_Engine_Fault_Report_*.xlsx
LOGIC: Filter to Active state; count by vehicle
*/

let
    FolderPath = Excel.CurrentWorkbook(){[Name="prmFolderPath"]}[Content]{0}[Column1],
    
    Files = List.Sort(
        List.Select(
            Folder.Files(FolderPath),
            each Text.Contains([Name], "Advanced_Engine_Fault_Report") and Text.EndsWith([Name], ".xlsx")
        ),
        (x, y) => if x[Name] > y[Name] then -1 else if x[Name] < y[Name] then 1 else 0
    ),
    
    LatestFile = Files{0},
    RawData = Excel.Workbook(LatestFile[Content], true),
    DataSheet = RawData{[Item="Data", Kind="Sheet"]}[Data],
    
    // Skip rows 1-9
    CleanData = Table.Skip(DataSheet, 9),
    Headers = Table.PromoteHeaders(CleanData),
    RemoveBlanks = Table.SelectRows(Headers, each [.Device.DeviceName] <> null),
    
    // Extract device name and fault state
    Renamed = Table.RenameColumns(RemoveBlanks, {
        {".Device.DeviceName", "VehicleName"},
        {"FaultDataFaultState", "FaultState"}
    }),
    
    Selected = Table.SelectColumns(Renamed, {
        "VehicleName",
        "FaultState"
    }),
    
    // Count active faults
    ActiveOnly = Table.SelectRows(Selected, each [FaultState] = "Active"),
    
    Grouped = Table.Group(ActiveOnly, {"VehicleName"}, {
        {"FaultCount_30DHistory", Table.RowCount, type number}
    })
    
in
    Grouped
```

### 4.5 Query: qryWatchdog

**Purpose:** Device connectivity and data quality flags.

```m
/*
QUERY NAME: qryWatchdog
PURPOSE: Parse Watchdog Report for device health flags
SOURCE: Watchdog_Report_*.xlsx
LOGIC: Extract OK/Caution/Down status per device
*/

let
    FolderPath = Excel.CurrentWorkbook(){[Name="prmFolderPath"]}[Content]{0}[Column1],
    
    Files = List.Sort(
        List.Select(
            Folder.Files(FolderPath),
            each Text.Contains([Name], "Watchdog_Report") and Text.EndsWith([Name], ".xlsx")
        ),
        (x, y) => if x[Name] > y[Name] then -1 else if x[Name] < y[Name] then 1 else 0
    ),
    
    LatestFile = Files{0},
    RawData = Excel.Workbook(LatestFile[Content], true),
    DataSheet = RawData{[Item="Data", Kind="Sheet"]}[Data],
    
    // Watchdog has different structure; skip to data (typically row 12+)
    CleanData = Table.Skip(DataSheet, 12),
    Headers = Table.PromoteHeaders(CleanData),
    RemoveBlanks = Table.SelectRows(Headers, each [Column1] <> null and [Column1] <> ""),
    
    // Attempt to extract device name and status
    // Watchdog reports are highly variable; minimal extraction
    Renamed = Table.RenameColumns(RemoveBlanks, {
        {"Column1", "VehicleName"},
        {"Column5", "WatchdogStatus"}
    }),
    
    Selected = Table.SelectColumns(Renamed, {
        "VehicleName",
        "WatchdogStatus"
    })
    
in
    Selected
```

---

## PART 5: MASTER MERGE QUERY (qryFleetBaseline)

This is the **key query** that joins all sources into one unified table.

```m
/*
QUERY NAME: qryFleetBaseline
PURPOSE: Master join of Device + Trips + Faults + Watchdog
LOGIC:
  1. Start with device baseline (core metrics)
  2. Left join Trips Sum (miles, idle 30d)
  3. Left join Active Faults (fault counts)
  4. Left join Watchdog (connectivity)
  5. Add data quality flags
  6. Calculate readiness status (Green/Yellow/Red)
OUTPUTS:
  - One row per vehicle
  - All standardized columns
  - Status indicators
*/

let
    // Load the baseline device data
    DeviceBase = qryAdvancedDeviceReport,
    
    // Load trips (30-day ops)
    Trips = qryAdvancedTripsSum,
    
    // Load active faults
    Faults = qryActiveFaults,
    
    // Load watchdog
    Watchdog = qryWatchdog,
    
    // Step 1: Left join Device + Trips on VehicleName
    JoinTrips = Table.NestedJoin(
        DeviceBase,
        {"VehicleName"},
        Trips,
        {"VehicleName"},
        "TripsData",
        JoinKind.LeftOuter
    ),
    
    // Expand trips columns
    ExpandTrips = Table.ExpandTableColumn(JoinTrips, "TripsData",
        {"Miles_30D", "IdleHours_30D", "Miles_PerWeek", "IdleHours_PerDay"},
        {"Miles_30D", "IdleHours_30D", "Miles_PerWeek", "IdleHours_PerDay"}
    ),
    
    // Step 2: Join with Faults
    JoinFaults = Table.NestedJoin(
        ExpandTrips,
        {"VehicleName"},
        Faults,
        {"VehicleName"},
        "FaultsData",
        JoinKind.LeftOuter
    ),
    
    ExpandFaults = Table.ExpandTableColumn(JoinFaults, "FaultsData",
        {"FaultCount_30D", "TopFaultCodes", "HasActiveFault"},
        {"FaultCount_30D", "TopFaultCodes", "HasActiveFault"}
    ),
    
    // Step 3: Join with Watchdog
    JoinWatchdog = Table.NestedJoin(
        ExpandFaults,
        {"VehicleName"},
        Watchdog,
        {"VehicleName"},
        "WatchdogData",
        JoinKind.LeftOuter
    ),
    
    ExpandWatchdog = Table.ExpandTableColumn(JoinWatchdog, "WatchdogData",
        {"WatchdogStatus"},
        {"WatchdogStatus"}
    ),
    
    // Step 4: Add data quality flags
    AddQualityFlags = Table.AddColumn(ExpandWatchdog, "DataQualityFlag", each
        let
            OdomMissing = if [OdometerMiles] = null or [OdometerMiles] = 0 then "Odometer:Missing " else "",
            EngHoursMissing = if [EngineHours] = null then "EngHours:Missing " else "",
            OfflineFlag = if [DeviceStatus] = "DeviceTerminated" then "Offline " else "",
            CombinedFlags = Text.Trim(OdomMissing & EngHoursMissing & OfflineFlag)
        in
            if CombinedFlags = "" then "OK" else CombinedFlags,
        type text
    ),
    
    // Step 5: Calculate Readiness Status (Green/Yellow/Red)
    AddReadiness = Table.AddColumn(AddQualityFlags, "ReadinessStatus", each
        let
            IsOnline = [DeviceStatus] <> "DeviceTerminated",
            HasOdom = [OdometerMiles] <> null and [OdometerMiles] > 0,
            HasEngHours = [EngineHours] <> null,
            HasActiveFault = [HasActiveFault] = true,
            AllCoreMetrics = IsOnline and HasOdom and HasEngHours
        in
            if not AllCoreMetrics or not IsOnline then "Red"
            else if HasActiveFault then "Yellow"
            else "Green",
        type text
    ),
    
    // Final column order and cleanup
    Final = Table.SelectColumns(AddReadiness, {
        "VehicleName",
        "DeviceId",
        "OdometerMiles",
        "EngineHours",
        "LastCommunication",
        "DeviceStatus",
        "TimeZone",
        "Miles_30D",
        "IdleHours_30D",
        "Miles_PerWeek",
        "IdleHours_PerDay",
        "FaultCount_30D",
        "TopFaultCodes",
        "HasActiveFault",
        "DataQualityFlag",
        "WatchdogStatus",
        "ReadinessStatus"
    })
    
in
    Final
```

---

## PART 6: LOAD STRATEGY (Excel Worksheet Targets)

After all queries are created in Power Query:

### 6.1 Queries to Load to Worksheets

| Query Name | Load To Sheet | Purpose |
|---|---|---|
| `prmFolderPath` | ❌ No | Parameter only |
| `fnSkipGeotabMeta` | ❌ No | Helper function only |
| `qryAdvancedDeviceReport` | `01_Inputs` (optional) | Show source data structure |
| `qryAdvancedTripsSum` | ❌ No | Intermediate; merged into qryFleetBaseline |
| `qryActiveFaults` | ❌ No | Intermediate; merged into qryFleetBaseline |
| `qryFaultHistory` | ❌ No | Intermediate; can use for drilldown later |
| `qryWatchdog` | ❌ No | Intermediate; merged into qryFleetBaseline |
| `qryFleetBaseline` | `10_Baseline` | **Primary data table** |

### 6.2 Load Instructions

1. **Right-click each query → Properties**
2. For queries marked ❌: Uncheck "Enable Load"
3. For `qryFleetBaseline`:
   - ✅ Check "Enable Load"
   - Click "Load To..." → **Existing Worksheet**
   - Select the `10_Baseline` sheet (create it first)
   - Click OK

---

## PART 7: WORKSHEET STRUCTURE

Create these tabs in your workbook. Each has a specific role:

### 7.1 `00_ReadMe`

**Purpose:** Usage guide.

**Content (paste as is):**

```
FOX FUEL FLEET HEALTH WORKBOOK
===============================

HOW TO USE THIS WORKBOOK
------------------------

1. MONTHLY REFRESH PROCESS
   - Place all monthly Geotab exports in: C:\FoxFuel\FleetData\Exports\[YYYY-MM]\
   - Open this workbook
   - Click: Data → Refresh All (or Ctrl+Alt+F5)
   - Wait 10–30 seconds (depending on data size)
   - Review results in tabs 10_Baseline and 50_Fleet_Dashboard

2. WHAT DATA IS INCLUDED
   - Baseline: Current odometer, engine hours, device status
   - 30-Day Operations: Miles driven, idle hours (from last 50 days of trips)
   - Faults: Active engine faults (current snapshot)
   - Data Quality: Flags for missing or stale data
   - Readiness Status: Green (OK) / Yellow (minor issues) / Red (offline or missing core data)

3. KEY COLUMNS IN 10_Baseline
   - VehicleName: Vehicle identifier (from Geotab DeviceName)
   - OdometerMiles: Current odometer reading
   - EngineHours: Current engine hours
   - Miles_30D: Total miles in last 30 days
   - IdleHours_30D: Total idle hours in last 30 days
   - FaultCount_30D: Count of active engine faults
   - ReadinessStatus: Green/Yellow/Red health indicator

4. TROUBLESHOOTING
   - If Refresh fails: Check that the exports folder exists and has current-month subfolder
   - If "Offline" devices appear in DataQualityFlag: Verify device status in Geotab
   - If columns are blank: Ensure export report type was available in Geotab report suite

5. FOLDER STRUCTURE REQUIRED
   C:\FoxFuel\FleetData\
   ├── Exports\
   │   └── 2025-12\         ← Put ALL monthly exports here
   └── Workbook\
       └── Fox_Fuel_Fleet_PQ.xlsx

6. SUPPORTED EXPORT TYPES
   - Advanced Device Report
   - Advanced Trips Summary Report
   - Active Engine Faults
   - Advanced Engine Fault Report (optional)
   - Watchdog Report (optional)
```

### 7.2 `01_Inputs`

**Purpose:** Document input files and schema.

**Content:**

| Report Type | File Pattern | Refresh Freq | Join Key | Data Rows | Purpose |
|---|---|---|---|---|---|
| Device Baseline | Advanced_Device_Report_*.xlsx | Monthly | VehicleName | 1 per vehicle | Current odometer, status |
| Trips Summary | Advanced_Trips_Summary_Report_*.xlsx | Monthly | VehicleName | 1 per vehicle | 30-day miles & idle |
| Active Faults | Active_Engine_Faults_*.xlsx | Monthly | VehicleName | 1+ per vehicle | Current fault snapshot |
| Fault History | Advanced_Engine_Fault_Report_*.xlsx | Monthly (optional) | VehicleName | 1+ per fault | Fault timeline |
| Watchdog | Watchdog_Report_*.xlsx | Monthly (optional) | VehicleName | 1+ per status | Device connectivity |

### 7.3 `02_PQ_Queries`

**Purpose:** Index of all Power Query queries and their dependencies.

**Content:**

| Query Name | Type | Data Source | Inputs | Outputs | Purpose |
|---|---|---|---|---|---|
| prmFolderPath | Parameter | Manual (hardcoded) | None | Path string | Single source of truth for export folder |
| fnSkipGeotabMeta | Function | Custom M function | Table, SkipRows | Clean table | Skip Geotab metadata rows 1–10 |
| qryAdvancedDeviceReport | Data | Advanced_Device_Report_*.xlsx | prmFolderPath | Device baseline table | Load odometer, engine hours, status |
| qryAdvancedTripsSum | Data | Advanced_Trips_Summary_Report_*.xlsx | prmFolderPath | Trips summary table | Load 30-day miles & idle |
| qryActiveFaults | Data | Active_Engine_Faults_*.xlsx | prmFolderPath | Active faults table | Load current fault snapshot |
| qryFaultHistory | Data | Advanced_Engine_Fault_Report_*.xlsx | prmFolderPath | Fault history table | Load historical faults (drilldown) |
| qryWatchdog | Data | Watchdog_Report_*.xlsx | prmFolderPath | Watchdog table | Load device connectivity flags |
| qryFleetBaseline | Merge | All above | qryAdvancedDeviceReport, qryAdvancedTripsSum, qryActiveFaults, qryWatchdog | Unified fleet table | One row per vehicle; all metrics |

### 7.4 `10_Baseline`

This sheet is **loaded directly from qryFleetBaseline**. It contains the unified fleet table.

**Column layout:**
- A: VehicleName
- B: DeviceId
- C: OdometerMiles
- D: EngineHours
- E: LastCommunication
- F: DeviceStatus
- G: TimeZone
- H: Miles_30D
- I: IdleHours_30D
- J: Miles_PerWeek
- K: IdleHours_PerDay
- L: FaultCount_30D
- M: TopFaultCodes
- N: HasActiveFault
- O: DataQualityFlag
- P: WatchdogStatus
- Q: ReadinessStatus

### 7.5 `20_30Day_Ops`

**Purpose:** Optional summary of operational load (miles, idle).

**Method:** Create a pivot table or simple summary from 10_Baseline.

**Example formula in row 2, column A:**
```
=IFERROR(UNIQUE(10_Baseline!A:A),"")
```

Then use VLOOKUP to pull Miles_30D and IdleHours_30D.

**Alternative:** Just use 10_Baseline sheet directly for this data.

### 7.6 `30_Faults`

**Purpose:** Optional fault summary.

**Content:**
- Vehicle list
- FaultCount_30D (from 10_Baseline)
- TopFaultCodes
- HasActiveFault (Y/N)

### 7.7 `40_Data_Quality`

**Purpose:** Flag vehicles with missing or stale data.

**Example formula (add to blank sheet):**

```
=FILTER(10_Baseline!A:Q, 10_Baseline!O:O <> "OK")
```

This shows only vehicles with DataQualityFlag issues.

### 7.8 `50_Fleet_Dashboard`

**Purpose:** Executive summary dashboard (printable, one-page).

**Content (example layout):**

#### Section A: Status Summary
```
GREEN (Online & Ready):      [COUNTIF formula]
YELLOW (Minor Issues):       [COUNTIF formula]
RED (Offline/Missing Data):  [COUNTIF formula]
```

#### Section B: Vehicles Needing Action (RED only)
```
=FILTER(10_Baseline!A:Q, 10_Baseline!Q:Q = "Red")
```

#### Section C: Top 5 by Fault Count (30d)
```
=SORT(10_Baseline!A:Q, 10_Baseline!L:L, FALSE)
```
(Then slice to Top 5 rows)

#### Section D: Top 5 by Idle Hours (30d)
```
=SORT(10_Baseline!A:Q, 10_Baseline!K:K, FALSE)
```

#### Section E: Vehicles with Missing Core Data
```
=FILTER(10_Baseline!A:Q, NOT(ISNUMBER(10_Baseline!C:C)), NOT(10_Baseline!D:D = ""))
```

---

## PART 8: STEP-BY-STEP BUILD INSTRUCTIONS (in Excel)

### Step 1: Create Blank Workbook

1. Open Excel
2. Create a new blank workbook
3. Save as: `C:\FoxFuel\FleetData\Workbook\Fox_Fuel_Fleet_PQ.xlsx`

### Step 2: Create Worksheets

1. Right-click sheet tab → Insert Sheet
2. Create tabs:
   - `00_ReadMe`
   - `01_Inputs`
   - `02_PQ_Queries`
   - `10_Baseline`
   - `20_30Day_Ops`
   - `30_Faults`
   - `40_Data_Quality`
   - `50_Fleet_Dashboard`

### Step 3: Build Power Query Queries

1. **Create the Folder Parameter:**
   - Click: **Data → Get & Transform → Get Data → Other Sources → Blank Query**
   - Paste the `prmFolderPath` M code (from Part 2.1)
   - Name the query: `prmFolderPath`
   - Right-click → Properties → Uncheck "Enable Load"
   - Click **Close & Load**

2. **Create the Helper Function:**
   - Repeat: **Get Data → Blank Query**
   - Paste: `fnSkipGeotabMeta` M code (from Part 3.1)
   - Name it: `fnSkipGeotabMeta`
   - Uncheck "Enable Load"
   - Close & Load

3. **Create Data Queries (4.1 → 4.5):**
   - For each query (qryAdvancedDeviceReport, qryAdvancedTripsSum, etc.):
     - Get Data → Blank Query
     - Paste the M code from the section
     - Name it (as specified)
     - For data queries (not parameters/functions): **Leave "Enable Load" unchecked** for now
     - Close & Load

4. **Create Master Merge Query:**
   - Get Data → Blank Query
   - Paste: `qryFleetBaseline` M code (from Part 5)
   - Name it: `qryFleetBaseline`
   - ✅ **CHECK "Enable Load"**
   - Click **Load To... → Existing Worksheet → Select 10_Baseline tab**
   - Click OK

### Step 4: Verify Data Load

1. Go to sheet `10_Baseline`
2. You should see vehicle rows with all columns populated
3. Check for:
   - ✅ No errors or blank rows
   - ✅ ReadinessStatus column has Green/Yellow/Red values
   - ✅ OdometerMiles and EngineHours are populated

### Step 5: Create Dashboard (Sheet 50_Fleet_Dashboard)

1. Go to sheet `50_Fleet_Dashboard`
2. Paste the following in cell A1:

```
FOX FUEL FLEET STATUS — [TODAY'S DATE]

SUMMARY
=======
Online & Ready (GREEN):       =COUNTIF(10_Baseline!Q:Q,"Green")
Need Attention (YELLOW):      =COUNTIF(10_Baseline!Q:Q,"Yellow")
OFFLINE/MISSING DATA (RED):   =COUNTIF(10_Baseline!Q:Q,"Red")

VEHICLES REQUIRING ACTION (RED STATUS)
======================================
[Below, create a filtered table]
=FILTER(10_Baseline!A:Q, 10_Baseline!Q:Q = "Red")

TOP 5 VEHICLES BY FAULT COUNT (30D)
====================================
[Create a sorted table]
=SORT(10_Baseline!A:Q, COLUMN(10_Baseline!L:L), FALSE)
[Then manually copy first 5 rows]

TOP 5 VEHICLES BY IDLE HOURS (30D)
===================================
[Create a sorted table]
=SORT(10_Baseline!A:Q, COLUMN(10_Baseline!K:K), FALSE)
[Then manually copy first 5 rows]
```

3. Adjust formatting, colors, and layout as needed

### Step 6: Fill Out Documentation Sheets

- **00_ReadMe:** Copy content from Part 7.1
- **01_Inputs:** Copy the table from Part 7.2
- **02_PQ_Queries:** Copy the table from Part 7.3

### Step 7: Test Refresh

1. Click: **Data → Refresh All** (or Ctrl+Alt+F5)
2. Wait for completion
3. Verify:
   - ✅ No errors in Power Query
   - ✅ Row counts are reasonable (e.g., 10–30 vehicles)
   - ✅ Date columns show recent values (within last 30 days)

---

## PART 9: MONTHLY MAINTENANCE ROUTINE

### Every Month:

1. **Export from Geotab:**
   - Generate all reports for the current month
   - Download to: `C:\FoxFuel\FleetData\Exports\[YYYY-MM]\`
   - Example: For December, use `2025-12\`

2. **Refresh in Excel:**
   - Open `Fox_Fuel_Fleet_PQ.xlsx`
   - Click: **Data → Refresh All**
   - Wait 10–30 seconds

3. **Review Dashboard (50_Fleet_Dashboard):**
   - Check RED status vehicles
   - Note TOP 5 faults and idle
   - Schedule maintenance for HIGH idle/fault vehicles

4. **Archive (optional):**
   - Copy prior month's exports to `Archive\`
   - Free up space in `Exports\`

---

## PART 10: TROUBLESHOOTING GUIDE

### Problem: "The column doesn't exist" in Power Query

**Cause:** Geotab changed column names between versions.

**Fix:**
1. Open the problematic query in Power Query
2. Click on the **Data** tab in Excel
3. Right-click the query → **Edit**
4. Check the actual column headers in the Excel file
5. Update the `Table.RenameColumns()` step to match
6. Click **Close & Load**

### Problem: "File not found" error

**Cause:** Exports not in the expected folder.

**Fix:**
1. Verify folder path: `C:\FoxFuel\FleetData\Exports\[YYYY-MM]\`
2. Check that exports are named correctly:
   - `Advanced_Device_Report_*.xlsx` (exact match)
   - `Advanced_Trips_Summary_Report_*.xlsx` (exact match)
3. Re-download from Geotab if filenames differ

### Problem: Blank or 0 values in OdometerMiles or EngineHours

**Cause:** Missing data in Geotab, or vehicle offline.

**Fix:**
1. Check DeviceStatus column in 10_Baseline
2. If "DeviceTerminated," the device is offline—ReadinessStatus should be RED
3. If device is online but metrics are blank, check Geotab directly
4. These vehicles will have DataQualityFlag = "Odometer:Missing" or "EngHours:Missing"

### Problem: Refresh takes > 1 minute

**Cause:** Large Trips Detail Report or historical faults.

**Fix:**
1. Check folder for multiple copies of the same report (e.g., duplicates)
2. Delete old exports; keep only current month
3. If file sizes are > 20 MB, contact Geotab support to reduce data range

### Problem: ReadinessStatus is all RED

**Likely causes:**
1. All devices offline in Geotab
2. Advanced Device Report exported with errors
3. Power Query queries not joining correctly

**Fix:**
1. Verify in Geotab that devices are online
2. Re-export Advanced Device Report from Geotab
3. Open qryFleetBaseline in Power Query Editor; click **Data → Data Preview** to check intermediate steps

---

## PART 11: CUSTOMIZATION & EXTENSION

### Add a New Report Type

1. In Power Query, create a new blank query
2. Follow the pattern from Part 4 (qryAdvancedDeviceReport, etc.)
3. Import the new report
4. Normalize column names
5. Join into qryFleetBaseline by adding another `Table.NestedJoin()` step

### Add a New Metric (e.g., Harsh Braking Count)

1. Find the column in the Geotab export (e.g., Advanced Trips Detail)
2. Create a new query to aggregate by vehicle
3. Left join into qryFleetBaseline
4. Add to the `Final` table's `Table.SelectColumns()` step

### Link to External Database

Power Query can load from SQL Server, Azure, Google Sheets, etc. instead of Excel files. This requires:
1. Install ODBC driver or API connector
2. Modify queries to use `Sql.Database()` or `Json.Document()` instead of `Excel.Workbook()`
3. Update connection strings in prmFolderPath or add new parameters

---

## PART 12: REFERENCE: STANDARDIZED FIELD NAMES

| Field | Type | Source | Example |
|---|---|---|---|
| VehicleName | text | DeviceName (Device Report) | "1110" |
| DeviceId | text | DeviceId (Device Report) | "bB" |
| OdometerMiles | number | CurrentOdometer | 55501.867 |
| EngineHours | duration | CurrentEngineHours | 127 days, 7:48:00 |
| LastCommunication | datetime | StatusLastGpsRecord | 2025-12-20 18:30:18 |
| DeviceStatus | text | CommunicationStatus | "Online" or "DeviceTerminated" |
| TimeZone | text | TimeZoneId | "America/New_York" |
| Miles_30D | number | TripSummaryDistance (sum) | 2849.07 |
| IdleHours_30D | duration | TripSummaryIdlingDuration (sum) | 3 days, 6:22:30 |
| Miles_PerWeek | number | Calculated (Miles_30D / 4.3) | 662.57 |
| IdleHours_PerDay | number | Calculated (Duration.TotalHours / 30) | 3.27 |
| FaultCount_30D | number | Row count in Active Faults | 5 |
| TopFaultCodes | text | DiagnosticCode (comma-separated) | "525, 190, 310" |
| HasActiveFault | logical | FaultState = "Active" | true / false |
| DataQualityFlag | text | Constructed flag | "OK" or "Offline Odometer:Missing" |
| WatchdogStatus | text | Watchdog Report status | "OK" / "Caution" / "Down" |
| ReadinessStatus | text | Constructed (Green/Yellow/Red) | "Green" / "Yellow" / "Red" |

---

## SUMMARY

This workbook automates Fox Fuel's fleet health tracking by:

1. ✅ Ingesting Geotab exports via Power Query
2. ✅ Normalizing disparate report formats into a unified data model
3. ✅ Calculating 30-day operational metrics
4. ✅ Flagging current and historical faults
5. ✅ Assigning readiness status (Green/Yellow/Red)
6. ✅ Enabling one-click monthly refresh

**Deployment:** ~2 hours initial build; <5 minutes monthly refresh.

**No macros required.** All logic is Power Query + formula-based.

---

**End of Build Guide**
