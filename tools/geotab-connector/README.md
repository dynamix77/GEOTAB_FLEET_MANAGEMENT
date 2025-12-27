# Geotab Connector Tool

Standalone Node.js script for exporting fleet data from Geotab API to CSV files.

## Purpose

This tool connects directly to the Geotab API and exports fleet data in various formats suitable for:
- Excel Power Query integration
- Data analysis
- Reporting
- Backup purposes

## Files

| File | Description |
|------|-------------|
| `geotab-connector.js` | Main export script |
| `run-connector.bat` | Windows batch file to run the script |
| `geotab-connector.log` | Log file from previous runs |
| `exports/` | Folder containing exported CSV files |

## Usage

### Prerequisites
1. Node.js installed
2. Geotab API credentials

### Configuration
Edit `geotab-connector.js` and set:
```javascript
const config = {
  server: 'my.geotab.com',
  database: 'your-database',
  userName: 'your-username',
  password: 'your-password',
  lookbackDays: 30
};
```

### Running
```bash
# Using Node.js directly
node geotab-connector.js

# Using batch file (Windows)
run-connector.bat
```

## Output Files

The script generates these CSV files in the `exports/` folder:

| File | Description |
|------|-------------|
| `fleet_baseline_current.csv` | Current vehicle status |
| `fleet_ops_30d.csv` | 30-day operational metrics |
| `fleet_faults_30d.csv` | 30-day fault summary |
| `fleet_faults_active.csv` | Currently active faults |
| `fleet_data_quality.csv` | Data quality metrics |

## Excel Integration

These CSV files are designed for Excel Power Query:
1. Open Excel
2. Data > Get Data > From File > From Folder
3. Select the `exports/` folder
4. Transform and load the data

See `Fox_Fuel_Geotab_PQ_Build_Guide.md` in documentation for detailed instructions.

## Scheduling

For automated exports, schedule the batch file using Windows Task Scheduler:
1. Open Task Scheduler
2. Create Basic Task
3. Set trigger (e.g., daily at 6 AM)
4. Action: Start a program
5. Program: `run-connector.bat`
6. Start in: This folder's path

---

*Part of Fox Fuel Geotab Fleet Management System*
