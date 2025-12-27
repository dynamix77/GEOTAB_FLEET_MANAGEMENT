# Fox Fuel Manager - Launcher Guide

## What is This?

Fox Fuel Manager is a **one-click launcher** that starts all the services needed to run the Fox Fuel Fleet Management System. No technical knowledge required!

## Quick Start

### First Time Setup

1. **Open the launcher folder:**
   ```
   C:\FoxFuel\GEOTAB_FLEET_MANAGEMENT\launcher\
   ```

2. **Double-click `run-launcher.bat`**
   - First time only: It will install dependencies (takes 1-2 minutes)
   - A beautiful window will open

3. **Create a desktop shortcut (optional):**
   - Double-click `create-shortcut.vbs`
   - A shortcut will appear on your desktop
   - From now on, just double-click the desktop shortcut!

### Every Day Use

1. Double-click **"Fox Fuel Manager"** shortcut on desktop
2. Click **"Start Fox Fuel"** button
3. Wait 15-30 seconds for services to start
4. Your browser opens automatically to the dashboard
5. Start using Fox Fuel!
6. When done, close the launcher window

## What the Launcher Does

When you click "Start Fox Fuel", the launcher:

1. **Starts Backend API** (port 3000)
   - The server that handles all data

2. **Starts Web Dashboard** (port 5173)
   - The website you use in your browser

3. **Starts ML Service** (port 5000)
   - The prediction engine (optional)

4. **Opens your browser** automatically
   - Takes you to http://localhost:5173

## Troubleshooting

### "Port Already In Use"

**What it means:** Another program is using that port

**How to fix:**
1. Close any other Fox Fuel windows
2. Wait 30 seconds
3. Click "Try Again"
4. If still failing, restart your computer

### "Node.js Not Found"

**What it means:** Node.js isn't installed on your computer

**How to fix:**
1. Go to https://nodejs.org
2. Download the **LTS** version (the big green button)
3. Install with all default options
4. Restart the launcher

### "Python Not Found"

**What it means:** Python isn't installed (needed for ML service)

**How to fix:**
1. Go to https://python.org
2. Download Python 3.9 or newer
3. **IMPORTANT:** Check the box "Add Python to PATH" during install
4. Restart your computer
5. Try again

### "Project Not Found"

**What it means:** The Fox Fuel files are missing

**How to fix:**
1. Check that this folder exists:
   `C:\FoxFuel\GEOTAB_FLEET_MANAGEMENT\fox-fuel-app`
2. If missing, reinstall the Fox Fuel project

### Services Won't Start

**Try these steps:**
1. Close all Fox Fuel windows
2. Wait 1 minute
3. Open Task Manager (Ctrl+Shift+Esc)
4. End any "node.exe" processes
5. Try the launcher again

### Dashboard Won't Load in Browser

**Try these:**
1. Make sure the launcher shows all green checkmarks
2. Try going to http://localhost:5173 manually
3. Try a different browser
4. Clear your browser cache

## FAQ

### Q: Do I need to keep the launcher open?

**A:** Yes! The launcher keeps the services running. When you close the launcher, everything stops.

### Q: Can I minimize the launcher?

**A:** Yes! Click the yellow button in the top-right. The services will keep running.

### Q: How do I stop Fox Fuel?

**A:** Just close the launcher window. All services will stop automatically.

### Q: The ML Service shows a warning - is that OK?

**A:** Yes! The ML Service is optional. The main features work without it.

### Q: How do I update Fox Fuel?

**A:** Get the new files from your IT team and replace the old ones. The launcher will work with the updated version.

### Q: Can I use this on multiple computers?

**A:** The launcher works on any Windows computer with the Fox Fuel project installed.

## Technical Details (For IT)

### Requirements
- Windows 10 or later
- Node.js 16+ (for backend and web)
- Python 3.9+ (for ML service, optional)
- 4GB RAM minimum
- Ports 3000, 5173, 5000 available

### Folder Structure
```
launcher/
├── src/
│   ├── main.js          # Electron main process
│   └── index.html       # UI
├── assets/              # Icons
├── package.json         # Dependencies
├── launcher-config.json # Configuration
├── run-launcher.bat     # Start script
└── create-shortcut.vbs  # Creates desktop shortcut
```

### Building Executable
To create a standalone .exe file:
```bash
cd launcher
npm install
npm run build
```
The executable will be in `launcher/dist/`

### Logs
- Main process logs: Console (if running from terminal)
- Service logs: Each service logs to its own folder

## Need More Help?

1. Check the documentation folder:
   `C:\FoxFuel\GEOTAB_FLEET_MANAGEMENT\documentation\`

2. Read the main project README:
   `C:\FoxFuel\GEOTAB_FLEET_MANAGEMENT\README.md`

3. Contact your IT support team

---

*Fox Fuel Fleet Management System*
*Making fleet management easy for everyone*
