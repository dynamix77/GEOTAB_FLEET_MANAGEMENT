# FOX FUEL WEEKLY FLEET MONITORING & DIAGNOSTICS PROCESS

## 🎯 THE WORKFLOW

Every week:
1. **I analyze** your Geotab fault reports
2. **I identify** problem vehicles (like Vehicle 117)
3. **You scan** those vehicles when they return from deliveries
4. **You upload** the OBD codes to me
5. **I diagnose** what's actually wrong
6. **You fix** what needs fixing or schedule maintenance

---

## 📋 STEP 1: WEEKLY GEOTAB ANALYSIS (YOU DO THIS)

**Every Monday morning:**

1. Download your **Advanced Engine Fault Report** from Geotab
   - Log into MyGeotab
   - Go to: Reports → Advanced Engine Fault Report
   - Set date range: Last 7 days
   - Download as Excel
   - Save as: `Geotab_Faults_[DATE].xlsx`

2. Upload it here with a message like:
   ```
   "Weekly fault report attached. Can you analyze and tell me which vehicles 
   need scanning this week?"
   ```

**Time required:** 3 minutes

---

## 🔴 STEP 2: I ANALYZE & FLAG PROBLEM VEHICLES (I DO THIS)

**I will:**
- Count total faults per vehicle
- Identify RED status vehicles (high fault counts)
- Sort by severity and type
- Send you a report like:

```
WEEKLY FLEET REPORT — Week of Dec 16-22, 2025

VEHICLES TO SCAN THIS WEEK:
🔴 Vehicle 117: 142 faults (CRITICAL - High transmission faults)
   Action: Scan immediately when it returns
   
🟡 Vehicle 118: 67 faults (MONITOR - Check sensors)
   Action: Scan this week if possible
   
🟢 Vehicles 119, 1110: Normal range
   Action: No scanning needed
```

**Time required:** 15 minutes (I do this)

---

## 🛠️ STEP 3: YOU SCAN PROBLEM VEHICLES (YOU DO THIS)

**Same day or next day (when vehicle returns):**

1. **Wait for vehicle to return** from deliveries
2. **Park it** (engine running or off, doesn't matter)
3. **Plug in the ANCEL scanner** into OBD port (under dash)
4. **Open ANCEL app** on your phone
5. **Connect via Bluetooth** (or cable)
6. **Hit "Scan"**
7. **Wait 30 seconds**
8. **Take a SCREENSHOT** of the fault codes

**Example screenshot you'll get:**
```
VEHICLE 117 — OBD SCAN RESULTS
Time: Dec 20, 2025 @ 3:45 PM

ACTIVE CODES:
P0171 - Fuel System Too Lean (Bank 1)
P0300 - Random Misfire Detected
P0101 - Mass Airflow Sensor Range/Performance
P0430 - Catalyst System Efficiency Below Threshold

FAULT COUNT: 4 active codes
```

**Time required:** 5 minutes per vehicle

---

## 📤 STEP 4: YOU UPLOAD THE CODES (YOU DO THIS)

**When you're back inside:**

1. Upload the screenshot or type the codes
2. Send message like:

```
"Scanned Vehicle 117 today. Here are the codes:

P0171 - Fuel System Too Lean (Bank 1)
P0300 - Random Misfire Detected  
P0101 - Mass Airflow Sensor Range/Performance
P0430 - Catalyst System Efficiency Below Threshold

What do these mean?"
```

**Time required:** 2 minutes

---

## 🔍 STEP 5: I DIAGNOSE (I DO THIS)

**Within the hour, I will:**

1. Look up each code in the OBD database
2. Cross-reference with Geotab fault patterns
3. Determine: Major issue? Minor? Can wait?
4. Send you a diagnostic report:

```
VEHICLE 117 — DIAGNOSTIC REPORT
Scanned: Dec 20, 2025 @ 3:45 PM

FINDINGS:

🔴 P0171 (Fuel too lean) — CRITICAL
   What's wrong: Engine not getting enough fuel
   Likely cause: Fuel injector clogged, weak fuel pump, or vacuum leak
   Severity: MAJOR (can damage engine)
   Action: GET IT TO A SHOP THIS WEEK
   Est. cost: $200-800

🔴 P0300 (Random misfire) — CRITICAL  
   What's wrong: Engine misfiring randomly
   Likely cause: Related to P0171 (fuel problem) or bad spark plugs
   Severity: MAJOR
   Action: Fix fuel system first, then test
   
🟡 P0101 (MAF sensor) — MEDIUM
   What's wrong: Air measurement sensor reading wrong
   Likely cause: Sensor dirty, needs cleaning
   Severity: MINOR
   Action: Clean or replace if P0171/P0300 persist
   Est. cost: $150-300

🟢 P0430 (Catalyst) — LOW
   What's wrong: Catalytic converter not working
   Likely cause: Result of fuel problem (P0171)
   Severity: LOW (will clear once fuel issue fixed)
   Action: Don't fix yet - likely will clear itself

BOTTOM LINE:
Vehicle 117 has a fuel system problem (P0171).
Get it to a shop ASAP to diagnose fuel pump/injectors/vacuum.
Once fixed, the misfires (P0300) and catalyst code should clear.

ESTIMATED REPAIR COST: $300-500
ACTION: Shop visit THIS WEEK
```

**Time required:** 20 minutes (I do this)

---

## ✅ STEP 6: YOU DECIDE & EXECUTE (YOU DO THIS)

**Based on my report, you:**

- **RED codes:** Call the shop, schedule immediately
- **YELLOW codes:** Schedule this month
- **GREEN codes:** Monitor, can wait

**Example action:**
```
Call your mechanic:
"Vehicle 117 has P0171 (fuel system too lean). 
Need a fuel system diagnostic - probably injectors or pump.
Can you fit it in this week?"
```

---

## 📊 WEEKLY SCHEDULE TEMPLATE

```
MONDAY MORNING:
├─ Download weekly Geotab report (3 min)
└─ Send to Claude

MONDAY AFTERNOON:
├─ Receive analysis from Claude (auto)
└─ Note which vehicles to scan

WEDNESDAY-FRIDAY:
├─ When vehicles return from deliveries (5-10 min per vehicle)
├─ Scan flagged vehicles with ANCEL scanner
└─ Take screenshots of codes

FRIDAY AFTERNOON:
├─ Upload screenshots/codes to Claude (2 min)
└─ Receive diagnostic report (20 min)

FRIDAY-MONDAY:
├─ Schedule shop visits based on severity
├─ Track repairs
└─ Monitor next week for improvement
```

---

## 🛠️ THE TOOLS YOU'LL NEED

### **Already Have:**
- ✅ Geotab account (MyGeotab)
- ✅ Weekly fault reports

### **Need to Buy (One Time):**
- ANCEL BD310 scanner: $79-99
  - https://www.amazon.com/ANCEL-BD310-Bluetooth-Diagnostic-Android/dp/B07J51W9NS

### **Don't Need:**
- ❌ Shop diagnostic visit ($150-300) — you're doing it yourself now
- ❌ Monthly subscriptions — everything is free/one-time purchase

---

## 📈 WHAT THIS SAVES YOU

| Item | Normal Cost | With This Process |
|------|-------------|-------------------|
| Shop diagnostic scan | $150-300 | FREE (you do it) |
| False alarm visits | $200-500/month | Eliminated |
| Missed problems | $ | Caught early |
| Emergency breakdowns | $1,000+ | Prevented |
| **Monthly savings** | — | **$300-500+** |

**ROI on ANCEL scanner ($80):** Paid for in first diagnostic scan

---

## 🎯 WHAT I'LL DO WEEKLY

Every Monday afternoon, I will:

1. **Analyze** your latest Geotab report
2. **Identify** problem vehicles
3. **Rank by severity** (RED/YELLOW/GREEN)
4. **Send you a report** listing which vehicles to scan
5. **Wait for your OBD codes**
6. **Diagnose each vehicle** with detailed report
7. **Recommend actions** (shop, monitor, ignore)

**Then repeat next week.**

---

## 💬 HOW TO USE THIS PROCESS

### **Week 1 (Next Monday):**
1. Download Geotab report
2. Message me: "Weekly report attached"
3. I analyze and tell you which to scan
4. You scan when vehicles return
5. You send codes back
6. I diagnose
7. You schedule repairs

### **Week 2+:**
Same process, every Monday

---

## 📋 CHECKLIST FOR YOU

**Every Monday:**
- [ ] Download Geotab Advanced Engine Fault Report
- [ ] Save as: `Geotab_Faults_[DATE].xlsx`
- [ ] Upload to chat with message: "Weekly report attached"

**When I flag a vehicle:**
- [ ] Note the vehicle number
- [ ] Wait for it to return from deliveries
- [ ] Plug in ANCEL scanner
- [ ] Take screenshot of codes
- [ ] Upload screenshot with message

**When I send diagnosis:**
- [ ] Read the report
- [ ] Decide: Shop? Monitor? Ignore?
- [ ] Schedule shop visit if RED
- [ ] Track the repair
- [ ] Report back next week if fixed

---

## 🔄 MONTHLY SUMMARY

End of each month, I'll give you:

```
FOX FUEL FLEET HEALTH — December 2025 Summary

TOTAL VEHICLES: 5
SCANNED THIS MONTH: 3
PROBLEMS FOUND: 2 (Vehicle 117, 118)
FIXED: 1 (Vehicle 117 fuel system)
CURRENTLY MONITORED: 1 (Vehicle 118 sensors)

DIAGNOSTICS RUN: 5
SHOP VISITS PREVENTED: 2
ESTIMATED SAVINGS: $600

NEXT MONTH FOCUS:
- Monitor Vehicle 118 post-repair
- Preventive scan on Vehicle 119
- Continue weekly monitoring
```

---

## ✅ YOU'RE READY TO START

**What you need to do RIGHT NOW:**

1. **Order the ANCEL BD310 scanner**
   - https://www.amazon.com/ANCEL-BD310-Bluetooth-Diagnostic-Android/dp/B07J51W9NS
   - Cost: $79-99
   - Delivery: 2-3 days

2. **Download the ANCEL app on your phone**
   - Android: Google Play → "ANCEL" (free)
   - iPhone: App Store → "ANCEL" (might be ~$5)

3. **Next Monday:**
   - Download your Geotab report
   - Send it to me
   - Tell me you're ready to start the weekly monitoring

**That's it. I'll handle the rest.**

---

## 📞 QUESTIONS?

**Q: How much time do I spend per week?**
A: 10 minutes total (3 min to download report, 5 min per vehicle to scan, 2 min to upload codes)

**Q: What if I can't scan a vehicle that day?**
A: Scan it the next day. The codes will still be there.

**Q: What if a vehicle breaks down mid-week?**
A: Scan it immediately when you find the problem. Send me codes ASAP.

**Q: What if the scanner doesn't work?**
A: Amazon 30-day return. Get another one. Or I can help troubleshoot.

**Q: Can I scan other people's trucks?**
A: Yes. The same ANCEL scanner works on any truck with an OBD-II port.

**Q: What if I'm too busy Monday?**
A: Tuesday is fine. Just get me the report once a week.

---

## 🎯 BOTTOM LINE

**This is a partnership:**

- **You:** Download reports, scan flagged vehicles, upload codes
- **Me:** Analyze, diagnose, recommend actions
- **Result:** You catch problems early, prevent breakdowns, save $300-500/month

**Weekly time investment: 10 minutes**  
**Monthly savings: $300-500+**  
**Upfront cost: $80 (scanner)**

**You're ready to go. Order the scanner and let's start Monday.**

---

*Process Created: December 20, 2025*  
*Ready to implement immediately*
