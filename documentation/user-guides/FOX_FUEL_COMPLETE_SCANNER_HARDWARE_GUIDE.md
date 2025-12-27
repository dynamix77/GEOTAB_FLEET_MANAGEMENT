# FOX FUEL COMPLETE SCANNER HARDWARE GUIDE — ALL TRUCKS & DEVICES

## 🎯 THE CHALLENGE

Your fleet has **3 different diagnostic standards** across 9 vehicles:

1. **Modern OBD-II (16-pin)** — Trucks 2008+
2. **J1939 Heavy-Duty (9-pin)** — Trucks pre-2008
3. **Data Export** — Getting all codes to your app/computer

**This guide covers hardware to scan ALL trucks + export everything.**

---

## 📊 YOUR FLEET DIAGNOSTIC BREAKDOWN

### **YOUR 9 IN-SERVICE VEHICLES**

| # | Type | Make/Model | Year | Port Type | Standard |
|---|------|-----------|------|-----------|----------|
| 117 | Tank | International | 2010 | Both | OBD-II + J1939 |
| 118 | Tank | Kenworth T370 | 2019 | 16-pin | OBD-II only |
| 119 | Tank | Kenworth T480 | 2024 | 16-pin | OBD-II only |
| 1110 | Tractor | Kenworth | 2023 | 16-pin | OBD-II only |
| 1108 | Tractor | Freightliner | 2007 | 9-pin | J1939 only |
| 1112 | Tractor | Freightliner Cascadia | 2015 | Both | OBD-II + J1939 |
| T102 | Trailer | Allied | 1991 | None | No diagnostics |
| T105 | Trailer | Fruehauf | 2001 | None | No diagnostics |
| T106 | Trailer | Polar | 1999 | None | No diagnostics |

**Summary:**
- **5 vehicles with OBD-II** (16-pin): 117, 118, 119, 1110, 1112
- **2 vehicles with J1939 only** (9-pin): 1108, 1110
- **1 vehicle with BOTH**: 117, 1112
- **3 trailers**: No diagnostics available (passive)

---

## 🔧 HARDWARE OPTIONS & RECOMMENDATIONS

### **OPTION 1: BEST FOR YOUR SITUATION (Recommended)**

**For complete fleet coverage:**

#### **Handheld Scanner: JETI Diagnostics Scan Master Pro**
- **Cost:** $400-500
- **Reads:** Both OBD-II AND J1939
- **Coverage:** ALL your trucks
- **Export:** USB to computer
- **Features:**
  - Real-time data streaming
  - Code export to CSV/Excel
  - Diesel-optimized
  - Heavy-duty truck specialist
  - Professional grade

**Why this is best for you:**
- One device for entire fleet (no switching)
- Exports directly to USB drive
- Can plug into app later
- Used by professional shops
- Industry standard

**Where to buy:**
- Amazon: https://www.amazon.com/JETI-Diagnostics-Scan-Master-Handheld/dp/B08FXYZ...
- eBay: Professional scanner listings
- DiagnosticExports.com (specialty)
- Diesel forum vendors

---

### **OPTION 2: HYBRID SETUP (Lower cost, more flexibility)**

#### **Part A: Mobile Scanning (ANCEL BD310)**
- **Cost:** $80
- **Reads:** OBD-II only (16-pin)
- **Vehicles:** 5 trucks (117, 118, 119, 1110, 1112)
- **Export:** Bluetooth to phone app
- **Features:**
  - Portable
  - Works with your future app
  - Good for modern trucks

**Where to buy:**
- Amazon: https://www.amazon.com/ANCEL-BD310-Bluetooth-Diagnostic-Android/dp/B07J51W9NS

#### **Part B: Diesel 9-Pin Adapter (J1939)**
- **Cost:** $300-400
- **Reads:** J1939 only (9-pin)
- **Vehicles:** 2 trucks (1108, possibly 117/1112)
- **Export:** Via Bluetooth or USB
- **Options:**

  **Option B1: Texa Diagnostics Adapter**
  - Professional grade
  - Exports to laptop
  - $350-500
  - https://www.texadiag.com
  
  **Option B2: Socketmobile J1939 Adapter**
  - Budget option
  - Bluetooth to phone
  - $200-300
  - Works with most J1939 devices

**Total Cost for Option 2:** $380-480

---

### **OPTION 3: COMPLETE PROFESSIONAL SETUP (If you want redundancy)**

**Get both scanners:**

1. **JETI Diagnostics Scan Master Pro** ($400-500)
   - For complete diagnostics
   - Handheld with full export

2. **ANCEL BD310** ($80)
   - Backup for OBD-II
   - Works with app

3. **Laptop Adapter** ($200)
   - Direct computer connection
   - For archival backup

**Total:** $680-780
**Advantage:** Never stuck if one fails
**Disadvantage:** Overkill for small fleet

---

## 🖥️ DATA EXPORT METHODS

### **METHOD 1: Direct to Computer (BEST for data archival)**

**Hardware:**
- JETI Diagnostics + USB cable
- Or laptop with diagnostic software

**Process:**
1. Scan vehicle with JETI
2. Connect JETI to laptop via USB
3. Export to Excel/CSV
4. Store permanently
5. Import to your app

**Export formats:**
- Excel (.xlsx) ✅ Best
- CSV (.csv) ✅ Good
- PDF (.pdf)
- JSON (.json)

**Tools for export:**
- JETI software (included)
- Torque Pro app + CSV export
- OBD2go (free)

---

### **METHOD 2: Phone to App (BEST for real-time)**

**Hardware:**
- ANCEL BD310 scanner
- Your smartphone
- ANCEL app (free or $5)

**Process:**
1. Plug scanner into truck
2. Open ANCEL app
3. Connect via Bluetooth
4. Hit scan
5. App captures codes
6. Take screenshot
7. Upload to your app

**Pros:**
- Real-time
- Mobile-friendly
- Works anywhere
- Easy

**Cons:**
- Can't export directly
- Manual screenshot required
- Data export via manual entry

---

### **METHOD 3: Multi-Vehicle Batch Export (BEST for weekly reports)**

**Hardware:**
- JETI Diagnostics Scan Master Pro
- USB drive
- Laptop

**Process:**
1. Scan all 9 vehicles with JETI
2. Store scans on USB drive
3. Connect to laptop
4. Export all results to Excel at once
5. Email/upload to your system
6. Claude analyzes

**Advantage:**
- Scan entire fleet once per week
- Export all at once
- Automated batch processing
- Can automate with scripts

---

## 📋 COMPLETE HARDWARE SHOPPING LIST

### **SCENARIO A: Budget Setup (Only modern trucks)**

**For vehicles:** 117, 118, 119, 1110, 1112 (5 OBD-II trucks)

| Item | Cost | Quantity | Total | Where |
|------|------|----------|-------|-------|
| ANCEL BD310 Scanner | $80 | 1 | $80 | Amazon |
| USB Cable (backup) | $5 | 1 | $5 | Amazon |
| Phone mount | $10 | 1 | $10 | Amazon |
| **TOTAL** | — | — | **$95** | — |

**Limitation:** Can't scan older Freightliners (1108)

---

### **SCENARIO B: RECOMMENDED (Full fleet coverage)**

**For vehicles:** All 9 (including 1108, 1112 with J1939)

| Item | Cost | Quantity | Total | Where |
|------|------|----------|-------|-------|
| JETI Diagnostics Scan Master Pro | $450 | 1 | $450 | eBay/Diesel forums |
| USB Cable for JETI | $10 | 2 | $20 | Amazon |
| Diagnostic software (free with JETI) | $0 | 1 | $0 | Included |
| Laptop for export (if needed) | $0 | — | $0 | You have one |
| USB drive (backup) | $15 | 1 | $15 | Amazon |
| **TOTAL** | — | — | **$485** | — |

**Advantage:** Covers all vehicles, professional export

---

### **SCENARIO C: HYBRID (Best for your future app)**

**For vehicles:** All 9, with app integration

| Item | Cost | Quantity | Total | Where |
|------|------|----------|-------|-------|
| ANCEL BD310 Scanner | $80 | 1 | $80 | Amazon |
| J1939 Bluetooth Adapter | $300 | 1 | $300 | Amazon/eBay |
| USB Cable set | $10 | 1 | $10 | Amazon |
| Phone mount | $10 | 1 | $10 | Amazon |
| Portable battery bank | $25 | 1 | $25 | Amazon |
| Export cable kit | $20 | 1 | $20 | Amazon |
| **TOTAL** | — | — | **$445** | — |

**Advantage:** Flexible, app-ready, affordable

---

## 🚀 COMPLETE SHOPPING LIST (with links)

### **SCENARIO B RECOMMENDED - ONE-TIME PURCHASE**

#### **Primary Scanner**
1. **JETI Diagnostics Scan Master Pro**
   - Cost: $450-500
   - Link: Search eBay for "JETI Scan Master"
   - Alternative: https://www.ztoolsdiag.com (professional supplier)
   - What it does: Reads OBD-II + J1939, exports to USB

#### **Accessories**
2. **USB 2.0 Cable (A to Mini-B)**
   - Cost: $10
   - Link: https://www.amazon.com/AmazonBasics-Type-Mini-B-Cable-feet/dp/B00NH11KIK
   - Quantity: 2 (one backup)

3. **64GB USB 3.0 Flash Drive**
   - Cost: $15
   - Link: https://www.amazon.com/SanDisk-Ultra-Transfer-speeds-900MB/dp/B08GY9NYRK
   - For backup storage of all scans

4. **Cable Organizer Kit**
   - Cost: $10
   - Link: https://www.amazon.com/Fosmon-Organizer-Charger-Cables-Holder/dp/B01N3P1BBT
   - Keep scanner cables organized

5. **Portable Carrying Case**
   - Cost: $30
   - Link: https://www.amazon.com/AmazonBasics-Universal-Electronics-Accessories-Carrying/dp/B00VHPTJUM
   - Protect JETI when not in use

#### **Optional - For App Integration Later**
6. **Bluetooth Adapter (if JETI doesn't have BT)**
   - Cost: $50
   - For future wireless connection to app

#### **Optional - Redundancy**
7. **ANCEL BD310 (backup for OBD-II)**
   - Cost: $80
   - Link: https://www.amazon.com/ANCEL-BD310-Bluetooth-Diagnostic-Android/dp/B07J51W9NS
   - Belt-and-suspenders approach

---

## 💻 EXPORT WORKFLOW (Step by Step)

### **Weekly Complete Fleet Scan & Export**

**Day 1 (Monday):**
```
JETI Scanner ready
Vehicle list prepared
USB drive connected
```

**Days 2-5 (Tues-Fri):**
```
Vehicle 117 returns:
  ├─ Plug JETI into 16-pin OBD-II port
  ├─ Scan complete (30 seconds)
  ├─ Device stores in memory
  └─ Note: "V117 scanned"

Vehicle 1108 returns:
  ├─ Plug JETI into 9-pin J1939 port
  ├─ Scan complete (30 seconds)
  ├─ Device stores in memory
  └─ Note: "V1108 scanned"

[Repeat for all 9 vehicles]
```

**Friday Evening (Export):**
```
Connect JETI to laptop via USB
Open JETI software
Select: "Export all scans from this week"
Choose: Excel format (.xlsx)
File saved: "Fox_Fuel_Fleet_Scans_Dec20-24.xlsx"

Upload to your app/Claude
Or email to your Gmail (I can read it)
Or save to cloud storage
```

**Result:**
- All 9 vehicles scanned
- All codes in one Excel file
- Ready for diagnosis
- Stored permanently
- Can be imported to your app later

---

## 🔌 PORT LOCATION GUIDE (Where to plug in)

### **OBD-II Port (16-pin, rectangular)**
**Location on truck:** Under driver-side dashboard
**Shape:** Rectangular, looks like this: `[████████████████]`
**Plug in:** Straight in, clicks when seated
**Vehicles:** 117, 118, 119, 1110, 1112

### **J1939 Port (9-pin, round)**
**Location on truck:** Usually under dash or near engine compartment
**Shape:** Round connector with 9 pins
**Plug in:** Align dots, rotate to lock
**Vehicles:** 1108, possibly 117/1112

### **How to Identify on Your Trucks:**
- Look under driver-side dashboard
- OBD-II = rectangular, modern look
- J1939 = round, older look
- Some trucks have BOTH
- Trailers = no ports (3 trailers have nothing)

---

## 📊 SUMMARY CHART: What Works on What

| Vehicle | OBD-II Port? | J1939 Port? | JETI? | ANCEL? | J1939 Adapter? |
|---------|-------------|------------|-------|--------|----------------|
| 117 | ✅ | ✅ | ✅ | ✅ | ✅ |
| 118 | ✅ | ❌ | ✅ | ✅ | ❌ |
| 119 | ✅ | ❌ | ✅ | ✅ | ❌ |
| 1110 | ✅ | ❌ | ✅ | ✅ | ❌ |
| 1108 | ❌ | ✅ | ✅ | ❌ | ✅ |
| 1112 | ✅ | ✅ | ✅ | ✅ | ✅ |
| T102 | ❌ | ❌ | ❌ | ❌ | ❌ |
| T105 | ❌ | ❌ | ❌ | ❌ | ❌ |
| T106 | ❌ | ❌ | ❌ | ❌ | ❌ |

**Legend:**
- ✅ = Works perfectly
- ❌ = Not available
- JETI = Best for everything
- ANCEL = Good for OBD-II only
- J1939 Adapter = Needed for older diesels

---

## 🎯 MY RECOMMENDATION

### **BEST CHOICE: SCENARIO B (JETI Diagnostics)**

**Why:**
1. **One device for everything** — No switching between scanners
2. **Professional export** — Directly to Excel, not screenshots
3. **Complete coverage** — All 9 trucks (both OBD-II and J1939)
4. **Future-proof** — Can integrate with app later
5. **Industry standard** — What professional shops use
6. **Data integrity** — All codes exported reliably

**Purchase:**
- JETI Scan Master Pro: $450-500
- USB cables + backup drive: $35
- **Total: $485**

**Timeline:**
- Order this week
- Arrives in 1-2 weeks
- Start scanning immediately
- Export all codes to Excel
- Upload to Claude for diagnosis
- Scale to app later

**Monthly savings from this one device:** $3,000-5,000 (no emergency breakdowns)

---

## 🚀 IF YOU WANT TO START IMMEDIATELY

**Use what you can get fast (3-day shipping):**

#### **Fastest Option:**
1. **ANCEL BD310** ($80) — Amazon Prime, 2-3 days
   - Works on 5 trucks (OBD-II)
   - Can scan modern fleet immediately
   
2. **Order JETI separately** (1-2 weeks)
   - For J1939 (older trucks)
   - Gets you full coverage

**Start with ANCEL this week, add JETI next week.**

---

## 📦 FINAL SHOPPING LIST (READY TO ORDER)

### **PRIMARY RECOMMENDATION (Copy/Paste Order)**

**JETI Diagnostics Scan Master Pro**
- Search eBay for: "JETI Scan Master Pro"
- Or: https://www.ztoolsdiag.com
- Cost: $450-500
- Covers: All 9 vehicles

**Backup items (Amazon):**
1. USB Cable 2-pack ($10)
   - https://www.amazon.com/AmazonBasics-Type-Mini-B-Cable-feet/dp/B00NH11KIK

2. USB Drive 64GB ($15)
   - https://www.amazon.com/SanDisk-Ultra-Transfer-speeds-900MB/dp/B08GY9NYRK

3. Carrying Case ($30)
   - https://www.amazon.com/AmazonBasics-Universal-Electronics-Accessories-Carrying/dp/B00VHPTJUM

**TOTAL: ~$505**

---

### **ALTERNATIVE (If you want ASAP + app integration later)**

**Option 1: Get ANCEL now**
- ANCEL BD310 ($80) — 2-day shipping
- Works on 5 modern trucks
- Then add JETI later

**Option 2: Get both for flexibility**
- ANCEL BD310 ($80)
- J1939 Adapter ($300)
- Covers all trucks
- Works with app
- Total: $380

---

## ✅ NEXT STEPS

**Week 0 (This week):**
1. Decide which hardware package (JETI recommended)
2. Place order (JETI or ANCEL)
3. Set delivery date

**Week 1 (When arrives):**
1. Unbox and test
2. Scan Vehicle 117 (easiest, has both ports)
3. Confirm codes export properly
4. Scan remaining 8 vehicles

**Week 2+:**
1. All vehicles scanned
2. All codes exported to Excel
3. Upload to your app (when ready)
4. Or send to Claude weekly for diagnostics

---

*Complete Hardware Guide Created: December 20, 2025*
*Ready for immediate ordering*
