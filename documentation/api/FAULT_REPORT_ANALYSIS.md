# FOX FUEL GEOTAB FAULT REPORT ANALYSIS
## Period: November 1 - December 20, 2025 (50 days)

---

## 📊 EXECUTIVE SUMMARY

| Metric | Value |
|--------|-------|
| **Total Fault Records** | 6,502 |
| **Vehicles with Faults** | 5 |
| **Fault Types Detected** | 54 different types |
| **Report Generated** | Dec 20, 2025 @ 18:38 EST |

---

## 🚨 VEHICLES WITH MOST FAULTS

| Vehicle | Fault Count | % of Total |
|---------|------------|-----------|
| **117** | 3,618 | **55.6%** |
| **118** | 1,719 | **26.4%** |
| **119** | 764 | **11.7%** |
| **1110** | 400 | **6.1%** |

**⚠️ PROBLEM:** Vehicle 117 is generating **55% of all faults**. This vehicle needs immediate attention.

---

## 🔧 FAULT SOURCES (WHERE FAULTS ARE COMING FROM)

| Source | Count | What It Is |
|--------|-------|-----------|
| **J1939** | 5,172 | **Heavy-duty truck standard** (engine, transmission, brakes) |
| **Geotab GO Device** | 1,093 | **Telematics/GPS system** (device health, collision data) |
| **J1708** | 236 | **Legacy truck protocol** (older engine data) |

**INTERPRETATION:** 
- **79.5%** of faults are from **J1939 (engine/transmission systems)** = Real truck problems
- **16.8%** from **Geotab telematics** = GPS/device issues (usually minor)
- **3.6%** from **J1708** = Older protocol data (usually diagnostic only)

---

## ⚙️ SYSTEMS WITH FAULTS (BY CONTROLLER)

| System/Controller | Count | Priority |
|-----------------|-------|----------|
| **Body Controller** | 3,268 | MEDIUM |
| **Telematics Device (GO)** | 1,093 | LOW |
| **Cab Controller** | 868 | MEDIUM |
| **Transmission #1** | 564 | **HIGH** |
| **Engine #1** | 345 | **HIGH** |
| **Legacy Engine (J1708)** | 233 | LOW |
| **Management Computer** | 84 | MEDIUM |
| **Shift Console** | 25 | MEDIUM |
| **Brake System** | 14 | **HIGH** |
| **Cruise Control (Legacy)** | 3 | LOW |

**KEY FINDING:**
- **Transmission, Engine, & Brake faults = CRITICAL** (needs immediate action)
- **Body & Cab faults = Can wait**
- **Telematics faults = Usually ignore**

---

## 🎯 TOP FAULT TYPES (Most Frequent)

Based on the frequency of fault codes, here's what's most commonly happening:

1. **CAN Bus Excessive Listen Events** (1,766) - Electrical system noise
2. **Mystery Sensor Faults** (863) - Unknown sensor issues  
3. **CAN Bus Excessive Activity** (629) - Too much data on the network
4. **Unknown J1939 Data** (539) - Unrecognized engine data
5. **Collision Detection Disabled** (434) - Telematics overflow
6. **Low Priority Warning Light** (434) - Non-critical warnings
7. **General System Faults** (349) - Generic warnings
8. **Engine Sensor Issues** (115) - Oxygen, temperature sensors
9. **Vehicle Warning Light Active** (106) - Check engine light equivalent
10. **Device Restart Events** (85) - Telematics device restarting

**BOTTOM LINE:** Most faults appear to be **telematics/electrical noise** rather than actual mechanical problems.

---

## 🚨 CRITICAL FINDINGS

### VEHICLE 117 — URGENT ATTENTION NEEDED

**This one vehicle is generating 55% of all faults.**

**What this means:**
- Either the **GPS/Telematics device is malfunctioning** (sending false data)
- Or the **truck has real electrical/sensor problems**
- Or **both**

**Recommended Action:**
1. **Check Vehicle 117's Geotab device** — is it working properly?
2. **Take Vehicle 117 to a shop** — have them scan for real engine codes
3. **Compare J1939 faults vs. Telematics faults** on this vehicle
4. If mostly telematics = replace the GO device
5. If mostly J1939 = electrical system issue

---

### VEHICLES 118 & 119 — MONITOR

These two vehicles are still generating faults (26% and 12%), but not as bad as 117.

**Action:** Review their fault patterns to see if they're systematic issues or occasional problems.

---

## 📋 WHAT THE FAULTS MEAN (IN PLAIN TERMS)

### HIGH PRIORITY (Action needed)
- **Transmission faults (564)** = Shifting problems, possible mechanical wear
- **Engine faults (345)** = Running problems, sensor issues, possible damage
- **Brake system (14)** = Safety issue

### MEDIUM PRIORITY (Monitor and plan maintenance)
- **Body/Cab controller faults (3,268)** = Electrical gremlins, usually not critical
- **Warning lights (540)** = Something's wrong but truck still runs

### LOW PRIORITY (Can ignore mostly)
- **Telematics device faults (1,093)** = GPS/data collection issues
- **CAN Bus noise (629)** = Network chatter, usually harmless
- **Device restart events (85)** = System rebooting itself

---

## 💡 RECOMMENDATIONS

### IMMEDIATE (This Week)
1. **Investigate Vehicle 117** — It's generating 55% of faults
   - Replace or reset its Geotab device
   - Get it scanned at a shop for real engine codes
   - Don't ignore this — it's an outlier

### SHORT TERM (This Month)
2. **Review Transmission Faults (564 total)**
   - Especially on Vehicles 117 & 118
   - Schedule transmission service if needed

3. **Review Engine Faults (345 total)**
   - Check oxygen sensors and fuel systems
   - Clean fuel injectors if running rough

### ONGOING
4. **Ignore or deprioritize:**
   - Most telematics/collision detection faults
   - CAN bus noise warnings
   - Low priority warning lights (unless multiple vehicles)

---

## 📊 BREAKDOWN BY VEHICLE

### VEHICLE 117: 3,618 faults (55.6%)
**Status:** 🔴 RED — Needs immediate attention
- Likely cause: Telematics device failing OR electrical system problems
- Action: Replace GO device or diagnose electrical system

### VEHICLE 118: 1,719 faults (26.4%)
**Status:** 🟡 YELLOW — Monitor and schedule maintenance
- Likely cause: Normal wear, sensor issues
- Action: Schedule inspection, replace sensors as needed

### VEHICLE 119: 764 faults (11.7%)
**Status:** 🟢 GREEN to 🟡 YELLOW — Normal operations
- Likely cause: Minor sensor drift, normal diagnostics
- Action: Routine maintenance when convenient

### VEHICLE 1110: 400 faults (6.1%)
**Status:** 🟢 GREEN — Normal operations
- Likely cause: Normal diagnostics, GPS/telematics chatter
- Action: No action needed

---

## ✅ BOTTOM LINE

**One vehicle (117) is causing problems.**

Everything else is mostly normal telematics noise.

**What to do:**
1. Fix Vehicle 117 (replace device or fix electrical system)
2. Schedule transmission service for Vehicles 117 & 118
3. Ignore most of the other fault codes

**ROI:** Fixing Vehicle 117 will probably reduce your total fault count by 50%+ and improve fleet reliability.

---

*Report Generated: December 20, 2025*  
*Data Source: Geotab Advanced Engine Fault Report*  
*Analysis Tool: Fox Fuel Fleet Analytics*
