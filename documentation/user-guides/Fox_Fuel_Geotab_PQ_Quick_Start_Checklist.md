# Fox Fuel Geotab Fleet PQ — Quick-Start Checklist

**Estimated build time:** 2 hours  
**Estimated monthly refresh time:** <5 minutes  
**Complexity level:** Medium (Power Query, no VBA)

---

## PRE-BUILD CHECKLIST

- [ ] Verify Geotab reports are downloadable:
  - [ ] Advanced Device Report
  - [ ] Advanced Trips Summary Report
  - [ ] Active Engine Faults
  - [ ] (Optional) Advanced Engine Fault Report
  - [ ] (Optional) Watchdog Report

- [ ] Create folder structure on local drive:
  ```
  C:\FoxFuel\FleetData\
  ├── Exports\
  │   └── 2025-12\           (Current month)
  └── Workbook\
  ```

- [ ] Download and extract sample Geotab exports to `Exports\2025-12\`

- [ ] Verify folder path is accessible in Windows File Explorer

---

## PHASE 1: WORKBOOK SETUP (15 minutes)

### Step 1.1: Create Blank Workbook
- [ ] Open Excel
- [ ] Create new blank workbook
- [ ] Save as: `C:\FoxFuel\FleetData\Workbook\Fox_Fuel_Fleet_PQ.xlsx`

### Step 1.2: Create Worksheets
Right-click sheet tab → Insert Sheet, create:
- [ ] `00_ReadMe`
- [ ] `01_Inputs`
- [ ] `02_PQ_Queries`
- [ ] `10_Baseline`
- [ ] `20_30Day_Ops`
- [ ] `30_Faults`
- [ ] `40_Data_Quality`
- [ ] `50_Fleet_Dashboard`

### Step 1.3: Fill Documentation Sheets
- [ ] Copy content to `00_ReadMe` (from Build Guide Part 7.1)
- [ ] Copy table to `01_Inputs` (from Build Guide Part 7.2)
- [ ] Copy table to `02_PQ_Queries` (from Build Guide Part 7.3)

---

## PHASE 2: POWER QUERY SETUP (45 minutes)

### Step 2.1: Create Parameter Query
- [ ] Data → Get & Transform → Get Data → Other Sources → Blank Query
- [ ] Copy `prmFolderPath` code from M Code Reference (Section 1)
- [ ] Name: `prmFolderPath`
- [ ] Right-click Properties → Uncheck "Enable Load"
- [ ] Close & Load
- [ ] Verify: Query appears in Queries pane (left side)

### Step 2.2: Create Helper Function
- [ ] Data → Get Data → Blank Query
- [ ] Copy `fnSkipGeotabMeta` code from M Code Reference (Section 2)
- [ ] Name: `fnSkipGeotabMeta`
- [ ] Right-click Properties → Uncheck "Enable Load"
- [ ] Close & Load

### Step 2.3: Create Data Query #1 (qryAdvancedDeviceReport)
- [ ] Data → Get Data → Blank Query
- [ ] Copy code from M Code Reference (Section 3)
- [ ] Name: `qryAdvancedDeviceReport`
- [ ] Right-click Properties → Uncheck "Enable Load"
- [ ] Close & Load
- [ ] Verify: Query loads without errors; check row count matches vehicle count

### Step 2.4: Create Data Query #2 (qryAdvancedTripsSum)
- [ ] Data → Get Data → Blank Query
- [ ] Copy code from M Code Reference (Section 4)
- [ ] Name: `qryAdvancedTripsSum`
- [ ] Right-click Properties → Uncheck "Enable Load"
- [ ] Close & Load
- [ ] Verify: One row per vehicle; Miles_30D has values

### Step 2.5: Create Data Query #3 (qryActiveFaults)
- [ ] Data → Get Data → Blank Query
- [ ] Copy code from M Code Reference (Section 5)
- [ ] Name: `qryActiveFaults`
- [ ] Right-click Properties → Uncheck "Enable Load"
- [ ] Close & Load
- [ ] Verify: FaultCount_30D > 0 for vehicles with faults

### Step 2.6: Create Data Query #4 (qryFaultHistory)
- [ ] Data → Get Data → Blank Query
- [ ] Copy code from M Code Reference (Section 6)
- [ ] Name: `qryFaultHistory`
- [ ] Right-click Properties → Uncheck "Enable Load"
- [ ] Close & Load
- [ ] (Optional; can be used for drilldown)

### Step 2.7: Create Data Query #5 (qryWatchdog)
- [ ] Data → Get Data → Blank Query
- [ ] Copy code from M Code Reference (Section 7)
- [ ] Name: `qryWatchdog`
- [ ] Right-click Properties → Uncheck "Enable Load"
- [ ] Close & Load
- [ ] (Optional; skippable if Watchdog not available)

### Step 2.8: Create Master Merge Query (qryFleetBaseline)
- [ ] Data → Get Data → Blank Query
- [ ] Copy code from M Code Reference (Section 8)
- [ ] Name: `qryFleetBaseline`
- [ ] **Right-click Properties → CHECK "Enable Load"**
- [ ] Click "Load To..." → Select Existing Worksheet
- [ ] Choose `10_Baseline` sheet
- [ ] Click OK
- [ ] **CRITICAL:** Verify data loads to `10_Baseline` sheet

### Step 2.9: Verify Data Load
Navigate to `10_Baseline` sheet:
- [ ] Check: Headers are in row 1 (VehicleName, DeviceId, OdometerMiles, etc.)
- [ ] Check: Vehicle rows start in row 2
- [ ] Check: No "Error" values in columns
- [ ] Check: OdometerMiles and EngineHours have numeric/duration values
- [ ] Check: ReadinessStatus column has Green/Yellow/Red values
- [ ] Count rows: Should match vehicle count in Geotab

---

## PHASE 3: DASHBOARD SETUP (30 minutes)

### Step 3.1: Create Fleet Dashboard
Navigate to `50_Fleet_Dashboard` sheet:

**Section A: Status Summary** (paste in A1:A4)
```
FLEET STATUS SUMMARY
====================
Online & Ready (GREEN):        [=COUNTIF(10_Baseline!Q:Q,"Green")]
Need Attention (YELLOW):       [=COUNTIF(10_Baseline!Q:Q,"Yellow")]
OFFLINE/MISSING (RED):         [=COUNTIF(10_Baseline!Q:Q,"Red")]
```

- [ ] Type header in A1: "FLEET STATUS SUMMARY"
- [ ] Type label in A2: "Online & Ready (GREEN):"
- [ ] Type formula in B2: `=COUNTIF(10_Baseline!Q:Q,"Green")`
- [ ] Type label in A3: "Need Attention (YELLOW):"
- [ ] Type formula in B3: `=COUNTIF(10_Baseline!Q:Q,"Yellow")`
- [ ] Type label in A4: "OFFLINE/MISSING (RED):"
- [ ] Type formula in B4: `=COUNTIF(10_Baseline!Q:Q,"Red")`
- [ ] Verify: All three formulas return numbers

**Section B: RED Status Vehicles** (paste in A6:Q???)
- [ ] Click cell A6
- [ ] Type: `=FILTER(10_Baseline!A:Q, 10_Baseline!Q:Q = "Red")`
- [ ] Press Ctrl+Shift+Enter
- [ ] Verify: Shows all RED status vehicles (if any)

**Section C: Top 5 by Fault Count** (paste in A??:Q???)
- [ ] In cell A20, type header: "TOP 5 VEHICLES BY FAULT COUNT (30D)"
- [ ] In A21, type: `=SORT(10_Baseline!A:Q, COLUMN(10_Baseline!L:L), FALSE)`
- [ ] Manually copy first 5 data rows
- [ ] Verify: Vehicles ranked by FaultCount_30D (highest first)

**Section D: Top 5 by Idle Hours** (paste in A??:Q???)
- [ ] Similar to Section C
- [ ] Use: `=SORT(10_Baseline!A:Q, COLUMN(10_Baseline!K:K), FALSE)`
- [ ] Sort by IdleHours_PerDay (highest first)

### Step 3.2: Format Dashboard
- [ ] Bold headers (A1, A6, A20, etc.)
- [ ] Apply conditional formatting to Status Summary:
  - Green cells for GREEN count
  - Yellow cells for YELLOW count
  - Red cells for RED count
- [ ] Widen columns A–Q for readability
- [ ] (Optional) Add company logo or print headers

### Step 3.3: Test Print Preview
- [ ] File → Print Preview
- [ ] Verify: Dashboard fits on 1–2 pages (portrait or landscape)
- [ ] Print to PDF if desired for reporting

---

## PHASE 4: TESTING & VALIDATION (30 minutes)

### Step 4.1: Full Refresh Test
- [ ] Click: Data → Refresh All (or Ctrl+Alt+F5)
- [ ] Wait for completion (typically 10–30 seconds)
- [ ] Verify: No "Error" messages in Power Query pane

### Step 4.2: Data Quality Checks
In `10_Baseline` sheet, manually verify:
- [ ] All vehicles appear (row count = vehicle count)
- [ ] OdometerMiles values are reasonable (e.g., 1000–200000 for active trucks)
- [ ] EngineHours values are positive durations
- [ ] LastCommunication dates are recent (within last 7 days for active vehicles)
- [ ] ReadinessStatus is Green for online vehicles with complete data
- [ ] ReadinessStatus is Red for offline (DeviceTerminated) vehicles
- [ ] DataQualityFlag shows "OK" for healthy vehicles

### Step 4.3: Drill Into a Single Vehicle
- [ ] Click on a vehicle row
- [ ] Spot-check each column:
  - [ ] VehicleName: Matches Geotab
  - [ ] OdometerMiles: Reasonable value
  - [ ] Miles_30D: Positive or null (null = no trips)
  - [ ] FaultCount_30D: Positive or null
  - [ ] ReadinessStatus: Green/Yellow/Red as expected

### Step 4.4: Test Dashboard Formulas
Navigate to `50_Fleet_Dashboard`:
- [ ] Verify "Online & Ready (GREEN)" count is > 0
- [ ] Verify "OFFLINE/MISSING (RED)" count is realistic
- [ ] Click on RED vehicles section → should show vehicles with ReadinessStatus = "Red"
- [ ] Verify "TOP 5" sections are sorted correctly

### Step 4.5: Review Intermediate Queries (Optional)
- [ ] Right-click qryAdvancedDeviceReport → Edit
- [ ] Check Data tab in Power Query Editor
- [ ] Verify column structure matches expected format
- [ ] Repeat for qryAdvancedTripsSum (check Miles_30D values)
- [ ] Repeat for qryActiveFaults (check FaultCount_30D > 0)

---

## PHASE 5: DEPLOYMENT & DOCUMENTATION (10 minutes)

### Step 5.1: Create Monthly Export Folder
- [ ] Create folder: `C:\FoxFuel\FleetData\Exports\2025-12\` (current month)
- [ ] Test: Download Geotab exports to this folder
- [ ] Verify file names match expected patterns (from 01_Inputs sheet)

### Step 5.2: Save Workbook
- [ ] File → Save As → `C:\FoxFuel\FleetData\Workbook\Fox_Fuel_Fleet_PQ.xlsx`
- [ ] Verify: File is saved (check File Explorer)

### Step 5.3: Create Quick Reference Card
- [ ] Print or save to PDF:
  - Monthly refresh steps
  - Folder path: `C:\FoxFuel\FleetData\Exports\[YYYY-MM]\`
  - Dashboard location: Sheet 50_Fleet_Dashboard
  - Key contact: Jonathan Fox (update with yourself)

### Step 5.4: Document Custom Settings
In a notes file (`Fox_Fuel_Fleet_Config.txt`), record:
- [ ] Folder path: `C:\FoxFuel\FleetData\Exports\`
- [ ] Current month format: `YYYY-MM` (e.g., `2025-12`)
- [ ] Geotab export frequency: Monthly
- [ ] Report types included: (check which are active)
- [ ] Last refresh date: [to be updated each month]

---

## MONTHLY REFRESH ROUTINE

**Time required:** ~5 minutes

### Every Month (Suggested: 1st of month or end of prior month)

1. **Download Exports**
   - [ ] Log into Geotab Drive
   - [ ] Generate all reports for current month
   - [ ] Download to: `C:\FoxFuel\FleetData\Exports\[YYYY-MM]\`
   - [ ] Example: For January 2026 reports, use folder `2026-01\`

2. **Refresh Data**
   - [ ] Open: `C:\FoxFuel\FleetData\Workbook\Fox_Fuel_Fleet_PQ.xlsx`
   - [ ] Click: Data → Refresh All (or Ctrl+Alt+F5)
   - [ ] Wait: 10–30 seconds

3. **Review Results**
   - [ ] Check `10_Baseline` for row count
   - [ ] Check `50_Fleet_Dashboard` for status summary
   - [ ] Note any RED status vehicles for maintenance

4. **Save & Archive** (Optional)
   - [ ] File → Save
   - [ ] Copy exports to `Archive\[YYYY-MM]\` for backup

---

## TROUBLESHOOTING QUICK REFERENCE

| Issue | Cause | Fix |
|-------|-------|-----|
| "File not found" error in PQ | Export folder or file missing | Check folder path in prmFolderPath; verify export filenames match pattern |
| All values are null/blank | Wrong row skip number | Edit query; increase/decrease Table.Skip() by 2 rows |
| ReadinessStatus all "Red" | Devices offline or data missing | Verify in Geotab; re-export Advanced Device Report |
| Refresh takes > 1 minute | Large files or duplicates | Delete old exports; keep only current month |
| "#NAME?" error in formula | Formula typo or missing reference | Check formula syntax; verify sheet names match |
| Column disappears after refresh | Geotab changed report structure | Edit query; update column names in Table.RenameColumns() |

---

## SUCCESS CRITERIA

✅ **Build is complete when:**

1. [ ] All 8 worksheets exist (`00_ReadMe` through `50_Fleet_Dashboard`)
2. [ ] `10_Baseline` sheet contains vehicle data (no errors)
3. [ ] ReadinessStatus column shows Green/Yellow/Red values
4. [ ] Dashboard formulas calculate correctly
5. [ ] Refresh All completes in < 1 minute
6. [ ] Folder structure is created and exports are in correct location
7. [ ] Documentation is filled in (00_ReadMe, 01_Inputs, 02_PQ_Queries)

✅ **Monthly refresh works when:**

1. [ ] New exports are placed in `Exports\[YYYY-MM]\`
2. [ ] Refresh All button completes without errors
3. [ ] `10_Baseline` updates with latest data
4. [ ] Dashboard reflects current vehicle status

---

## COMMON QUESTIONS (FAQ)

**Q: How long does Refresh All take?**  
A: Typical time is 10–30 seconds for 10–30 vehicles. Larger datasets (50+ vehicles or large fault histories) may take 1–2 minutes.

**Q: Can I add more vehicles automatically?**  
A: Yes. Power Query queries automatically include all vehicles in the exports. Simply add new devices in Geotab, and they'll appear in the next refresh.

**Q: What if a Geotab report format changes?**  
A: Update the affected query's M code:
1. Right-click query → Edit
2. Check actual column names in Excel file
3. Update Table.RenameColumns() to match new names
4. Click Close & Load

**Q: Can I share this workbook with team members?**  
A: Yes. Share the workbook file itself. Each user should have access to the `C:\FoxFuel\FleetData\` folder path (or update prmFolderPath to a shared network path like `\\Server\FleetData\`).

**Q: How do I export dashboard to PDF for reporting?**  
A: Sheet 50_Fleet_Dashboard → File → Print → Print to PDF (or Microsoft Print to PDF).

**Q: What if an export is missing?**  
A: If Advanced_Device_Report is missing, the refresh will fail (it's the primary source). If Trips Summary is missing, Miles/Idle columns will be blank. If Faults/Watchdog are missing, those metrics will be null (optional).

---

## NEXT STEPS

1. **Today:** Complete Phases 1–4 (2 hours)
2. **End of Month:** Download first month's exports; test refresh
3. **Following Months:** Follow Monthly Refresh Routine (5 min/month)

**Support:** Refer to Build Guide (Part 10: Troubleshooting) for detailed issue resolution.

---

**Checklist completed:** _______________  
**Date:** _______  
**By:** ________  
