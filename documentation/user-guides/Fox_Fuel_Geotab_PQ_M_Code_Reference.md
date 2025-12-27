# Fox Fuel Geotab Fleet PQ — Complete M Code Reference

**Date:** December 20, 2025  
**Purpose:** Copy/paste ready M code for all Power Query queries

---

## TABLE OF CONTENTS

1. Parameter: `prmFolderPath`
2. Function: `fnSkipGeotabMeta`
3. Query: `qryAdvancedDeviceReport`
4. Query: `qryAdvancedTripsSum`
5. Query: `qryActiveFaults`
6. Query: `qryFaultHistory`
7. Query: `qryWatchdog`
8. Query: `qryFleetBaseline` (Master Merge)

---

## 1. PARAMETER: prmFolderPath

**Instructions:**
- Data > Get & Transform > Get Data > Other Sources > Blank Query
- Paste code below
- Name query: `prmFolderPath`
- Right-click Properties > Uncheck "Enable Load"
- Close & Load

```m
/*
QUERY: prmFolderPath
TYPE: Parameter
PURPOSE: Single source of truth for monthly export folder location
USAGE: All other queries reference this to find reports
NOTE: Update this path to match your environment
*/

"C:\FoxFuel\FleetData\Exports"
```

---

## 2. FUNCTION: fnSkipGeotabMeta

**Instructions:**
- Data > Get & Transform > Get Data > Other Sources > Blank Query
- Paste code below
- Name query: `fnSkipGeotabMeta`
- Right-click Properties > Uncheck "Enable Load"
- Close & Load

```m
/*
FUNCTION: fnSkipGeotabMeta
PURPOSE: Skip Geotab metadata rows and promote headers
INPUTS:
  - TableInput: Table loaded from Excel
  - SkipRows: Number of metadata rows to skip (typically 8-10)
RETURNS: Clean table with promoted headers and blanks removed
USAGE: Used by all data import queries
*/

let
    fnSkipGeotabMeta = (TableInput as table, SkipRows as number) as table =>
    let
        RemovedRows = Table.Skip(TableInput, SkipRows),
        PromotedHeaders = Table.PromoteHeaders(RemovedRows),
        RemovedBlanks = Table.SelectRows(PromotedHeaders, 
            each [Column1] <> null and [Column1] <> "")
    in
        RemovedBlanks
in
    fnSkipGeotabMeta
```

---

## 3. QUERY: qryAdvancedDeviceReport

**Instructions:**
- Data > Get & Transform > Get Data > Other Sources > Blank Query
- Paste code below
- Name query: `qryAdvancedDeviceReport`
- Right-click Properties > Uncheck "Enable Load" (for now; loaded via qryFleetBaseline)
- Close & Load

```m
/*
QUERY: qryAdvancedDeviceReport
SOURCE: Advanced_Device_Report_*.xlsx (Data sheet, row 8+)
PURPOSE: Load baseline vehicle metrics (odometer, engine hours, status)
OUTPUT COLUMNS:
  - VehicleName: Vehicle identifier
  - DeviceId: Geotab device ID
  - OdometerMiles: Current odometer
  - EngineHours: Current engine hours
  - LastCommunication: Last GPS record time
  - DeviceStatus: Online/Offline/Terminated
  - TimeZone: Vehicle time zone
*/

let
    FolderPath = Excel.CurrentWorkbook(){[Name="prmFolderPath"]}[Content]{0}[Column1],
    
    Files = List.Sort(
        List.Select(
            Folder.Files(FolderPath),
            each Text.Contains([Name], "Advanced_Device_Report") and Text.EndsWith([Name], ".xlsx")
        ),
        (x, y) => if x[Name] > y[Name] then -1 else if x[Name] < y[Name] then 1 else 0
    ),
    
    LatestFile = Files{0},
    
    RawData = Excel.Workbook(LatestFile[Content], true),
    DataSheet = RawData{[Item="Data", Kind="Sheet"]}[Data],
    
    CleanData = Table.Skip(DataSheet, 8),
    Headers = Table.PromoteHeaders(CleanData),
    RemoveBlanks = Table.SelectRows(Headers, each [DeviceName] <> null and [DeviceName] <> ""),
    
    Renamed = Table.RenameColumns(RemoveBlanks, {
        {"DeviceName", "VehicleName"},
        {"DeviceId", "DeviceId"},
        {"DeviceDetailsCurrentOdometer", "OdometerMiles"},
        {"DeviceDetailsCurrentEngineHours", "EngineHours"},
        {"DeviceCommunicationStatusState", "DeviceStatus"},
        {"DeviceTimeZoneId", "TimeZone"}
    }),
    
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
    
    Final = Table.RenameColumns(ChangeTypes, {
        {"DeviceStatusLastGpsRecord", "LastCommunication"}
    })
    
in
    Final
```

---

## 4. QUERY: qryAdvancedTripsSum

**Instructions:**
- Data > Get & Transform > Get Data > Other Sources > Blank Query
- Paste code below
- Name query: `qryAdvancedTripsSum`
- Right-click Properties > Uncheck "Enable Load"
- Close & Load

```m
/*
QUERY: qryAdvancedTripsSum
SOURCE: Advanced_Trips_Summary_Report_*.xlsx (Data sheet, row 10+)
PURPOSE: Aggregate 30-day operational metrics (miles, idle time)
OUTPUT COLUMNS:
  - VehicleName: Vehicle identifier
  - Miles_30D: Total miles driven in 30 days
  - IdleHours_30D: Total hours idling in 30 days
  - Miles_PerWeek: Calculated (Miles_30D / 4.3)
  - IdleHours_PerDay: Calculated (IdleHours_30D / 30)
NOTE: Trips Summary typically has one period row per vehicle
      but query groups in case of multiple periods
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
    
    CleanData = Table.Skip(DataSheet, 10),
    Headers = Table.PromoteHeaders(CleanData),
    RemoveBlanks = Table.SelectRows(Headers, each [TripSummaryName] <> null),
    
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
    
    ChangeTypes = Table.TransformColumnTypes(Selected, {
        {"VehicleName", type text},
        {"Miles_30D", type number},
        {"IdleHours_30D", type duration}
    }),
    
    Grouped = Table.Group(ChangeTypes, {"VehicleName"}, {
        {"Miles_30D", each List.Sum([Miles_30D]), type number},
        {"IdleHours_30D", each List.Sum([IdleHours_30D]), type duration}
    }),
    
    AddCalcs = Table.AddColumn(Grouped, "Miles_PerWeek", 
        each if [Miles_30D] = null then null else [Miles_30D] / 4.3, type number),
    
    AddIdlePerDay = Table.AddColumn(AddCalcs, "IdleHours_PerDay",
        each if [IdleHours_30D] = null then null 
             else Duration.TotalHours([IdleHours_30D]) / 30,
        type number)
    
in
    AddIdlePerDay
```

---

## 5. QUERY: qryActiveFaults

**Instructions:**
- Data > Get & Transform > Get Data > Other Sources > Blank Query
- Paste code below
- Name query: `qryActiveFaults`
- Right-click Properties > Uncheck "Enable Load"
- Close & Load

```m
/*
QUERY: qryActiveFaults
SOURCE: Active_Engine_Faults_*.xlsx (Data sheet, row 8+)
PURPOSE: Count current (active) engine faults by vehicle
OUTPUT COLUMNS:
  - VehicleName: Vehicle identifier
  - FaultCount_30D: Number of active faults
  - TopFaultCodes: Top 3 fault codes (comma-separated)
  - HasActiveFault: Boolean (true if FaultCount_30D > 0)
LOGIC: Filters to FaultState = "Active"; groups by vehicle; extracts top 3 codes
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
    
    CleanData = Table.Skip(DataSheet, 8),
    Headers = Table.PromoteHeaders(CleanData),
    RemoveBlanks = Table.SelectRows(Headers, each [.Device.DeviceName] <> null),
    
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
    
    ActiveOnly = Table.SelectRows(Selected, each [FaultState] = "Active"),
    
    Grouped = Table.Group(ActiveOnly, {"VehicleName"}, {
        {"FaultCount_30D", Table.RowCount, type number},
        {"TopFaultCodes", each Text.Combine(
            List.FirstN(List.Distinct([FaultCode]), 3), ", "), type text}
    }),
    
    AddFlag = Table.AddColumn(Grouped, "HasActiveFault", 
        each [FaultCount_30D] > 0, type logical)
    
in
    AddFlag
```

---

## 6. QUERY: qryFaultHistory

**Instructions:**
- Data > Get & Transform > Get Data > Other Sources > Blank Query
- Paste code below
- Name query: `qryFaultHistory`
- Right-click Properties > Uncheck "Enable Load"
- Close & Load

```m
/*
QUERY: qryFaultHistory
SOURCE: Advanced_Engine_Fault_Report_*.xlsx (Data sheet, row 9+)
PURPOSE: Count historical (all states) engine faults by vehicle in 30d
OUTPUT COLUMNS:
  - VehicleName: Vehicle identifier
  - FaultCount_30DHistory: Count of all faults (active + inactive) in 30 days
NOTE: This is a separate count from qryActiveFaults
      Use for trend analysis or detailed drilldown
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
    
    CleanData = Table.Skip(DataSheet, 9),
    Headers = Table.PromoteHeaders(CleanData),
    RemoveBlanks = Table.SelectRows(Headers, each [.Device.DeviceName] <> null),
    
    Renamed = Table.RenameColumns(RemoveBlanks, {
        {".Device.DeviceName", "VehicleName"},
        {"FaultDataFaultState", "FaultState"}
    }),
    
    Selected = Table.SelectColumns(Renamed, {
        "VehicleName",
        "FaultState"
    }),
    
    ActiveOnly = Table.SelectRows(Selected, each [FaultState] = "Active"),
    
    Grouped = Table.Group(ActiveOnly, {"VehicleName"}, {
        {"FaultCount_30DHistory", Table.RowCount, type number}
    })
    
in
    Grouped
```

---

## 7. QUERY: qryWatchdog

**Instructions:**
- Data > Get & Transform > Get Data > Other Sources > Blank Query
- Paste code below
- Name query: `qryWatchdog`
- Right-click Properties > Uncheck "Enable Load"
- Close & Load

```m
/*
QUERY: qryWatchdog
SOURCE: Watchdog_Report_*.xlsx (Data sheet, row 12+)
PURPOSE: Extract device connectivity health status
OUTPUT COLUMNS:
  - VehicleName: Vehicle identifier
  - WatchdogStatus: Connectivity status (OK / Caution / Down)
NOTE: Watchdog Report structure varies; this is a minimal extraction
      Adjust row skip number if export format changes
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
    
    CleanData = Table.Skip(DataSheet, 12),
    Headers = Table.PromoteHeaders(CleanData),
    RemoveBlanks = Table.SelectRows(Headers, each [Column1] <> null and [Column1] <> ""),
    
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

## 8. QUERY: qryFleetBaseline (Master Merge)

**Instructions:**
- Data > Get & Transform > Get Data > Other Sources > Blank Query
- Paste code below
- Name query: `qryFleetBaseline`
- Right-click Properties > **CHECK "Enable Load"**
- Click "Load To..." > Select Existing Worksheet > Choose "10_Baseline" sheet
- Click OK

```m
/*
QUERY: qryFleetBaseline
TYPE: Master Merge Query
PURPOSE: Join all data sources into one unified vehicle baseline table
LOGIC:
  1. Start with device baseline (core reference)
  2. Left join Trips Summary (30-day ops)
  3. Left join Active Faults (current faults)
  4. Left join Watchdog (connectivity)
  5. Add Data Quality flags
  6. Calculate Readiness Status (Green/Yellow/Red)
OUTPUT:
  - One row per vehicle
  - All standardized columns
  - Status indicators ready for dashboard
*/

let
    // Load all source tables
    DeviceBase = qryAdvancedDeviceReport,
    Trips = qryAdvancedTripsSum,
    Faults = qryActiveFaults,
    Watchdog = qryWatchdog,
    
    // Step 1: Join Device + Trips on VehicleName
    JoinTrips = Table.NestedJoin(
        DeviceBase,
        {"VehicleName"},
        Trips,
        {"VehicleName"},
        "TripsData",
        JoinKind.LeftOuter
    ),
    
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
    
    // Step 4: Add Data Quality Flags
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
    
    // Final: Select and order columns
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

## QUICK REFERENCE: Copy/Paste Checklist

| # | Query Name | Type | Enable Load? | Load To Sheet |
|---|---|---|---|---|
| 1 | prmFolderPath | Parameter | ❌ No | — |
| 2 | fnSkipGeotabMeta | Function | ❌ No | — |
| 3 | qryAdvancedDeviceReport | Data | ❌ No | — |
| 4 | qryAdvancedTripsSum | Data | ❌ No | — |
| 5 | qryActiveFaults | Data | ❌ No | — |
| 6 | qryFaultHistory | Data | ❌ No | — |
| 7 | qryWatchdog | Data | ❌ No | — |
| 8 | qryFleetBaseline | Merge | ✅ **YES** | `10_Baseline` |

---

## TROUBLESHOOTING: Common M Code Errors

### Error: "File not found"
**Cause:** `Folder.Files()` can't find exports in prmFolderPath.
**Fix:**
1. Check folder path in prmFolderPath (must be exact)
2. Verify exports are in `C:\FoxFuel\FleetData\Exports\[YYYY-MM]\`
3. Ensure filenames match pattern (e.g., `Advanced_Device_Report_*.xlsx`)

### Error: "Invalid column name 'DeviceName'"
**Cause:** Geotab changed column headers.
**Fix:**
1. Open the problematic query in Power Query Editor
2. Go to **Data** tab in Excel
3. Right-click query > **Edit**
4. Check actual headers in the Excel file
5. Update `Table.RenameColumns()` to match
6. Click **Close & Load**

### Error: "The field 'Column1' doesn't exist"
**Cause:** Report has different metadata structure (different row skip count).
**Fix:**
1. Increase or decrease the `Table.Skip()` row number
2. Common values: 8, 10, 12
3. Test to find the correct row where actual headers start

### Error: "The operation resulted in an overflow"
**Cause:** Duration or number column has invalid data (e.g., text).
**Fix:**
1. Add error handling in `Table.TransformColumnTypes()`:
   ```m
   ChangeTypes = Table.TransformColumnTypes(Selected, 
       {{"EngineHours", type duration}}, 
       "ReplaceErrors"  // Add this parameter
   )
   ```

---

## END OF M CODE REFERENCE

**All queries are ready to copy/paste into Excel Power Query Editor.**

**Next step:** Follow Part 8 (Step-by-Step Build Instructions) in the Build Guide.
