// OBD-II Fault Code Database and Parser

const OBD_DATABASE = {
  // Fuel System Codes
  P0087: {
    description: 'Fuel Rail/System Pressure - Too Low',
    severity: 'RED',
    category: 'Fuel System',
    possibleCauses: [
      'Low fuel pressure',
      'Fuel pump failure',
      'Fuel filter clogged',
      'Fuel pressure regulator failure',
    ],
  },
  P0088: {
    description: 'Fuel Rail/System Pressure - Too High',
    severity: 'YELLOW',
    category: 'Fuel System',
    possibleCauses: [
      'Fuel pressure regulator stuck closed',
      'Kinked fuel return line',
      'Faulty fuel pressure sensor',
    ],
  },
  P0171: {
    description: 'System Too Lean (Bank 1)',
    severity: 'YELLOW',
    category: 'Fuel System',
    possibleCauses: [
      'Vacuum leak',
      'Faulty MAF sensor',
      'Fuel injector issue',
      'Low fuel pressure',
    ],
  },
  P0172: {
    description: 'System Too Rich (Bank 1)',
    severity: 'YELLOW',
    category: 'Fuel System',
    possibleCauses: [
      'Faulty O2 sensor',
      'Leaking fuel injector',
      'High fuel pressure',
      'Faulty MAF sensor',
    ],
  },

  // Mass Airflow Sensor Codes
  P0100: {
    description: 'Mass Air Flow (MAF) Circuit Malfunction',
    severity: 'YELLOW',
    category: 'Air Intake',
    possibleCauses: [
      'Dirty MAF sensor',
      'Faulty MAF sensor',
      'Wiring issue',
      'Air intake leak',
    ],
  },
  P0101: {
    description: 'Mass Air Flow (MAF) Circuit Range/Performance',
    severity: 'YELLOW',
    category: 'Air Intake',
    possibleCauses: [
      'Dirty or contaminated MAF sensor',
      'Vacuum leak',
      'Faulty MAF sensor',
      'Restricted air filter',
    ],
  },
  P0102: {
    description: 'Mass Air Flow (MAF) Circuit Low Input',
    severity: 'YELLOW',
    category: 'Air Intake',
    possibleCauses: [
      'Faulty MAF sensor',
      'Open circuit in wiring',
      'Dirty MAF sensor',
    ],
  },

  // Cooling System Codes
  P0128: {
    description: 'Coolant Thermostat (Coolant Temperature Below Thermostat Regulating Temperature)',
    severity: 'GREEN',
    category: 'Cooling System',
    possibleCauses: [
      'Thermostat stuck open',
      'Faulty coolant temp sensor',
      'Low coolant level',
      'Cooling fan running constantly',
    ],
  },
  P0117: {
    description: 'Engine Coolant Temperature Sensor 1 Circuit Low',
    severity: 'YELLOW',
    category: 'Cooling System',
    possibleCauses: [
      'Faulty coolant temp sensor',
      'Short circuit in wiring',
      'Faulty ECM',
    ],
  },

  // Catalyst Codes
  P0420: {
    description: 'Catalyst System Efficiency Below Threshold (Bank 1)',
    severity: 'YELLOW',
    category: 'Emissions',
    possibleCauses: [
      'Failing catalytic converter',
      'O2 sensor malfunction',
      'Exhaust leak',
      'Engine misfire damaging catalyst',
    ],
  },
  P0430: {
    description: 'Catalyst System Efficiency Below Threshold (Bank 2)',
    severity: 'YELLOW',
    category: 'Emissions',
    possibleCauses: [
      'Failing catalytic converter',
      'O2 sensor malfunction',
      'Exhaust leak',
    ],
  },

  // Speed Sensor Codes
  P0500: {
    description: 'Vehicle Speed Sensor (VSS) Malfunction',
    severity: 'YELLOW',
    category: 'Transmission',
    possibleCauses: [
      'Faulty speed sensor',
      'Damaged sensor wiring',
      'Faulty ECM/TCM',
    ],
  },
  P0501: {
    description: 'Vehicle Speed Sensor Range/Performance',
    severity: 'YELLOW',
    category: 'Transmission',
    possibleCauses: [
      'Erratic speed sensor signal',
      'Intermittent wiring issue',
      'Faulty speed sensor',
    ],
  },

  // ECM/PCM Codes
  P0606: {
    description: 'ECM/PCM Processor Fault',
    severity: 'RED',
    category: 'Computer',
    possibleCauses: [
      'Internal ECM failure',
      'Software corruption',
      'Power supply issue to ECM',
      'Water damage to ECM',
    ],
  },
  P0607: {
    description: 'Control Module Performance',
    severity: 'RED',
    category: 'Computer',
    possibleCauses: [
      'Internal ECM failure',
      'ECM software issue',
      'Voltage supply problem',
    ],
  },

  // Misfire Codes
  P0300: {
    description: 'Random/Multiple Cylinder Misfire Detected',
    severity: 'RED',
    category: 'Ignition',
    possibleCauses: [
      'Spark plug failure',
      'Ignition coil failure',
      'Fuel injector issue',
      'Vacuum leak',
      'Low compression',
    ],
  },
  P0301: {
    description: 'Cylinder 1 Misfire Detected',
    severity: 'YELLOW',
    category: 'Ignition',
    possibleCauses: [
      'Faulty spark plug in cylinder 1',
      'Faulty ignition coil',
      'Fuel injector issue',
      'Low compression in cylinder 1',
    ],
  },
  P0302: {
    description: 'Cylinder 2 Misfire Detected',
    severity: 'YELLOW',
    category: 'Ignition',
    possibleCauses: [
      'Faulty spark plug in cylinder 2',
      'Faulty ignition coil',
      'Fuel injector issue',
    ],
  },
  P0303: {
    description: 'Cylinder 3 Misfire Detected',
    severity: 'YELLOW',
    category: 'Ignition',
    possibleCauses: [
      'Faulty spark plug in cylinder 3',
      'Faulty ignition coil',
      'Fuel injector issue',
    ],
  },
  P0304: {
    description: 'Cylinder 4 Misfire Detected',
    severity: 'YELLOW',
    category: 'Ignition',
    possibleCauses: [
      'Faulty spark plug in cylinder 4',
      'Faulty ignition coil',
      'Fuel injector issue',
    ],
  },
};

class OBDService {
  parseCode(code) {
    const codeInfo = OBD_DATABASE[code];

    if (codeInfo) {
      return {
        code,
        description: codeInfo.description,
        severity: codeInfo.severity,
        category: codeInfo.category,
        possibleCauses: codeInfo.possibleCauses,
      };
    }

    // Unknown code - try to determine category by prefix
    return {
      code,
      description: this.getGenericDescription(code),
      severity: this.estimateSeverity(code),
      category: this.getCategory(code),
      possibleCauses: ['Unknown - consult service manual'],
    };
  }

  getGenericDescription(code) {
    const prefix = code.charAt(0);
    const systemCode = code.substring(1, 3);

    const systems = {
      '00': 'Fuel and Air Metering',
      '01': 'Fuel and Air Metering',
      '02': 'Fuel and Air Metering',
      '03': 'Ignition System or Misfire',
      '04': 'Auxiliary Emission Controls',
      '05': 'Vehicle Speed and Idle Control',
      '06': 'Computer Output Circuit',
      '07': 'Transmission',
      '08': 'Transmission',
    };

    const systemName = systems[systemCode] || 'Unknown System';
    return `${systemName} - Code ${code}`;
  }

  estimateSeverity(code) {
    const systemCode = code.substring(1, 3);

    // Critical systems
    if (['06', '07', '08'].includes(systemCode)) {
      return 'RED';
    }
    // Ignition/misfire issues
    if (systemCode === '03') {
      return 'RED';
    }
    // Fuel system issues
    if (['00', '01', '02'].includes(systemCode)) {
      return 'YELLOW';
    }
    // Emission and auxiliary systems
    if (['04', '05'].includes(systemCode)) {
      return 'GREEN';
    }

    return 'YELLOW';
  }

  getCategory(code) {
    const prefix = code.charAt(0);
    const categories = {
      P: 'Powertrain',
      B: 'Body',
      C: 'Chassis',
      U: 'Network',
    };
    return categories[prefix] || 'Unknown';
  }

  getSeverityLabel(severity) {
    const labels = {
      RED: 'URGENT - Park immediately',
      YELLOW: 'WARNING - Plan repair',
      GREEN: 'MONITOR - No immediate action needed',
    };
    return labels[severity] || 'Unknown';
  }

  getSeverityColor(severity) {
    const colors = {
      RED: '#ef4444',
      YELLOW: '#eab308',
      GREEN: '#22c55e',
    };
    return colors[severity] || '#6b7280';
  }

  // Calculate overall severity from multiple codes
  calculateOverallSeverity(codes) {
    if (codes.some((c) => c.severity === 'RED')) {
      return 'RED';
    }
    if (codes.some((c) => c.severity === 'YELLOW')) {
      return 'YELLOW';
    }
    return 'GREEN';
  }
}

export default new OBDService();
