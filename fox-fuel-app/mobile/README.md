# Fox Fuel Mobile App

React Native + Expo mobile app for Fox Fuel field technicians.

## Features

- Vehicle selection and fleet overview
- Bluetooth scanner connection (ANCEL HD120)
- OBD-II fault code scanning
- Claude AI diagnosis integration
- Real-time fleet status from Geotab
- Offline mode with local storage
- Scan history with sync capability

## Quick Start

```bash
# Install dependencies
npm install

# Start Expo development server
npx expo start

# Run on iOS simulator
npx expo start --ios

# Run on Android emulator
npx expo start --android
```

## Project Structure

```
mobile/
├── App.js                    # Main entry point
├── app.json                  # Expo configuration
├── package.json              # Dependencies
│
├── src/
│   ├── screens/              # App screens
│   │   ├── HomeScreen.jsx    # Vehicle selection
│   │   ├── ScanScreen.jsx    # Bluetooth scanning
│   │   ├── DiagnosisScreen.jsx # AI diagnosis results
│   │   ├── FleetStatusScreen.jsx # Fleet overview
│   │   ├── HistoryScreen.jsx # Past scans
│   │   └── SettingsScreen.jsx # App settings
│   │
│   ├── components/           # Reusable components
│   │   ├── VehicleCard.jsx
│   │   ├── BluetoothStatus.jsx
│   │   ├── SeverityBadge.jsx
│   │   ├── FaultCodeDisplay.jsx
│   │   └── SyncStatus.jsx
│   │
│   ├── services/             # Business logic
│   │   ├── api.js            # Backend API client
│   │   ├── bluetooth.js      # Bluetooth/scanner
│   │   ├── obd.js            # OBD code database
│   │   └── storage.js        # AsyncStorage wrapper
│   │
│   ├── utils/                # Utilities
│   │   ├── colors.js         # Color scheme
│   │   ├── constants.js      # App constants
│   │   └── helpers.js        # Helper functions
│   │
│   └── context/
│       └── AuthContext.js    # Authentication state
│
└── assets/                   # Images and icons
```

## Screens

### Home Screen
- Displays all fleet vehicles
- Health score indicators (color-coded)
- Quick scan button
- Pull-to-refresh

### Scan Screen
- Bluetooth scanner connection status
- Start scan button
- Fault code results display
- Navigate to diagnosis

### Diagnosis Screen
- Claude AI analysis
- Severity indicator (RED/YELLOW/GREEN)
- Recommended actions
- Estimated repair cost
- Save to history

### Fleet Status Screen
- Real-time fleet data from backend
- Online/offline vehicle status
- Active fault counts
- Auto-refresh every 30 seconds

### History Screen
- Past scan records
- Sync status for each scan
- Sync pending scans to backend
- Clear history option

### Settings Screen
- Bluetooth device management
- API URL configuration
- Offline mode toggle
- Auto-sync settings
- Cache management

## Backend Integration

The app connects to the Fox Fuel backend API:

```javascript
// Default API URL
const API_URL = 'http://localhost:3000/api';

// Endpoints used:
GET  /vehicles          # List all vehicles
GET  /geotab/dashboard  # Fleet status
POST /claude/diagnose   # AI diagnosis
POST /scans             # Save scan results
```

## Offline Mode

The app supports offline operation:
- Vehicles are cached locally
- Scans are stored in AsyncStorage
- Pending scans sync when online
- Auto-sync when connection restored

## Mock Data

For development/testing, the app includes:
- Mock Bluetooth connection
- Sample OBD fault codes
- Fallback AI diagnosis
- Default vehicle list

## Testing on Device

1. Install Expo Go app on your device
2. Run `npx expo start`
3. Scan QR code with Expo Go
4. App loads on device

## Building for Production

```bash
# Build for iOS
npx expo build:ios

# Build for Android
npx expo build:android

# Or use EAS Build
npx eas build --platform all
```

## Week 5 Checklist

- [x] React Native + Expo project
- [x] Bottom tab navigation
- [x] Home screen with vehicles
- [x] Scan screen with Bluetooth
- [x] Diagnosis screen with AI
- [x] Fleet status screen
- [x] History screen
- [x] Settings screen
- [x] Offline storage
- [x] All services implemented
- [x] Components library
- [x] Color scheme/theming

## Notes

- Bluetooth: Currently using mock implementation. Real scanner integration requires native modules.
- Authentication: Simplified for demo. Can be enhanced with full auth flow.
- Icons: Using emoji placeholders. Replace with react-native-vector-icons for production.
