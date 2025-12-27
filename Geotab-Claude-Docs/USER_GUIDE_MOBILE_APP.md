# Mobile App User Guide

Fox Fuel Fleet Mobile Application User Manual

## Installation

### iOS (Apple)
1. Open App Store
2. Search "Fox Fuel Fleet"
3. Tap "Get"
4. Authenticate with Face ID / Touch ID
5. Wait for installation (1-2 minutes)
6. Tap "Open"

### Android (Google)
1. Open Google Play
2. Search "Fox Fuel Fleet"
3. Tap "Install"
4. Authorize permissions
5. Wait for installation
6. Tap "Open"

## First Launch

### Login
1. Enter **email** address
2. Enter **password**
3. Tap **"Login"**
4. Grant permissions:
   - Location (for GPS tracking)
   - Camera (for OBD scanning)
   - Bluetooth (for scanner)

### Home Screen
Shows:
- Fleet health score
- Quick statistics
- Recent vehicles
- Recent alerts

## Screens & Features

### Home Tab
- Fleet health (overall 0-100 score)
- Quick stats (repairs, downtime, alerts)
- Recent activity feed
- Action buttons (Scan, View Alerts)

### Vehicles Tab
- List of all 9 vehicles
- Health score per vehicle (green/yellow/red)
- Tap vehicle to see details
- Search by vehicle number
- Filter by health category

### Vehicle Detail
- Year, make, model, VIN
- Current mileage
- Health score with trend
- Last scan date
- Recent repairs
- ML predictions

### Scan Tab (Most Important)

**What it does:** Connect to ANCEL HD120 scanner to read fault codes

**Process:**
1. Tap "New Scan"
2. Select vehicle
3. Tap "Connect Scanner"
4. Turn on ANCEL HD120
5. Wait for Bluetooth connection (10 seconds)
6. Tap "Start Scan"
7. Wait for fault codes (30-60 seconds)
8. Tap "Get Claude Diagnosis"
9. Review Claude AI analysis
10. Tap "Upload Scan"

**What You See:**
- Fault codes (P0087, P0101, etc.)
- Claude AI description (plain English)
- Severity (GREEN/YELLOW/RED)
- Recommended action (Monitor / Fix Soon / Park Immediately)
- Estimated repair cost
- Timeline (Can wait / Before next route / Urgent)

### Fleet Health Tab
- Overall fleet score (0-100)
- Breakdown by category:
  - Excellent (80+)
  - Good (60-79)
  - Fair (40-59)
  - Poor (<40)
- Red alerts (critical vehicles)
- Recommended actions

### Alerts Tab
- Real-time notifications
- Filter by type (Fault/Offline/Health)
- Swipe to dismiss
- Tap for details
- Shows timestamp and vehicle

### Repairs Tab
- Active repairs
- Status: Planned / In Progress / Completed
- Cost and downtime hours
- Tap for details
- Add new repair

### Predictions Tab
- Failure risk for each vehicle
- Risk score 0-100%
- Predicted failure date
- Recommended action
- Days remaining

### Settings Tab
- Change password
- Update email
- Notification preferences
- Language/timezone
- About app

## Offline Mode

### What Works Offline
- ✅ View vehicle list
- ✅ View cached vehicle data
- ✅ View cached repairs
- ✅ View cached alerts
- ✅ Read scans

### What Requires Connection
- ❌ Upload scans
- ❌ Start new scan
- ❌ View live alerts
- ❌ Download new data
- ❌ Check Geotab status

### Auto-Sync
- Syncs when connection restored
- Updates all data
- May take 1-2 minutes
- Shows sync status

## Push Notifications

### Alert Types You'll Receive
- 🔴 **Critical Fault:** P0087 Fuel Pressure on Vehicle 1108
- 🟡 **Vehicle Offline:** Vehicle 119 offline for 2 hours
- 📊 **Health Drop:** Vehicle 117 health dropped 15 points
- 🚨 **Fleet Alert:** Severe weather affecting area

### Managing Notifications

**Enable/Disable:**
1. Go to Settings
2. Tap "Notifications"
3. Toggle alerts on/off
4. Select types you want
5. Save

**Do Not Disturb:**
- 9 PM - 6 AM (default)
- Customize quiet hours
- Urgent alerts still come through

## Bluetooth Scanner Connection

### Connect ANCEL HD120

1. Ensure **Bluetooth is ON** on phone
2. Turn on **ANCEL HD120 scanner**
3. In app, tap "Connect Scanner"
4. Scanner appears in list
5. Tap scanner name
6. Enter PIN if prompted (default: 1234)
7. "Connected" message appears

### Troubleshooting Connection

**Problem:** Scanner not appearing in list
- Move closer to scanner
- Turn off/on scanner
- Turn off/on phone Bluetooth
- Restart app

**Problem:** Connection drops during scan
- Move closer to scanner (10 feet max)
- Disable other Bluetooth devices
- Restart scanner
- Try again

**Problem:** Can't enter PIN
- Check default (usually 1234)
- Refer to scanner manual
- Try removing spaces/dashes

## Offline Scans

### Scan Without Uploading

1. Start scan normally
2. If no connection, scan still uploads to **Local Storage**
3. Scan tagged as "Pending Upload"
4. When connection restored, sync automatically
5. Scan uploads in background

**Check Status:**
- Scan tab shows pending count
- Notification when upload complete

## Data & Battery

### Save Battery
- Turn off GPS when not scanning
- Close app when not using
- Disable push notifications if heavy
- Use WiFi instead of cellular
- Enable Low Power Mode

### Save Data
- WiFi upload scans (larger files)
- Limit background sync
- Disable live map updates
- Cache recent vehicles

### Storage Space
- App size: ~45MB
- Cached data: ~100MB max
- Photos/scans: Variable
- Clear cache in Settings > Storage

## Tips & Tricks

### Faster Scanning
1. Pre-select vehicle before connecting scanner
2. Have driver ready with keys
3. Position scanner near OBD port
4. Keep Bluetooth on (don't turn off between scans)

### Working Offline
1. Download vehicle list before going offline
2. Scans save locally
3. Upload when connection returns
4. Check "Pending Uploads" count

### Share Data
1. Take screenshot of scan
2. Share via email/text/Slack
3. Or export as PDF (long-press > Share)

## Troubleshooting

### App Won't Start
1. Force quit: Swipe up (iOS) or long-press recent (Android)
2. Wait 10 seconds
3. Relaunch app
4. If persists: Restart phone

### No Data Loading
1. Check internet connection
2. Close and reopen app
3. Clear app cache (Settings > App Info > Clear Cache)
4. Reinstall if necessary

### Scan Won't Upload
1. Check internet connection (WiFi better)
2. Check if API is running
3. Try manual sync in Settings
4. Scan stays locally until upload succeeds

### Crash on Scan
1. Update app to latest version (App Store/Play)
2. Restart phone
3. Try with different vehicle
4. If persists: Contact support

### Login Fails
1. Verify email is correct
2. Check password (case-sensitive)
3. Confirm account exists
4. If locked: Use "Forgot Password"

## Contact Support

- **In-App:** Help > Contact Support
- **Email:** mobile-support@foxfuel.com
- **Phone:** (555) 123-4568
- **Hours:** 24/7 emergency support

**Include when reporting issues:**
- Device (iPhone/Android)
- OS version
- App version
- Screenshot of error
- Steps to reproduce

---

**Mobile App User Guide** | Version 1.0 | February 28, 2026
