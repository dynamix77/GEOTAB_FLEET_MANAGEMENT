/**
 * Seed Data Script - Week 3 Update
 *
 * Seeds the database with 9 Fox Fuel vehicles (accurate specs), pairings, and capital projects
 *
 * Run with: node seedData.js
 */

require('dotenv').config();
const {
  sequelize,
  Vehicle,
  Scan,
  Diagnostic,
  Repair,
  GeotabSync,
  TractorTrailerPairing,
  CapitalProject
} = require('./models');

// Fox Fuel Fleet - 9 Vehicles (Accurate Specs from CSV)
const vehicles = [
  // STRAIGHT TRUCKS
  {
    number: '119',
    type: 'straight_truck',
    year: 2024,
    make: 'Kenworth',
    model: 'T480',
    vin: '2NK5LJ0X8RM379957',
    capacity: '4,400 GAL',
    gvwr: '56,000',
    mileage: 15000,
    fuelEfficiency: 8.5,
    healthScore: 98,
    vehicle_category: 'straight_truck',
    active_status: 'in_service'
  },
  {
    number: '118',
    type: 'straight_truck',
    year: 2019,
    make: 'Kenworth',
    model: 'T370',
    vin: '2NKHLJ9X7KM293190',
    capacity: '4,500 GAL',
    gvwr: '56,000',
    mileage: 98000,
    fuelEfficiency: 7.8,
    healthScore: 85,
    vehicle_category: 'straight_truck',
    active_status: 'in_service'
  },
  {
    number: '117',
    type: 'straight_truck',
    year: 2010,
    make: 'International',
    model: 'Tank Truck',
    vin: '1HTWGAZT4AJ272705',
    capacity: '4,400 GAL',
    gvwr: '56,000',
    mileage: 285000,
    fuelEfficiency: 6.8,
    healthScore: 45,
    vehicle_category: 'straight_truck',
    active_status: 'in_service',
    scheduled_replacement_date: '2026-06-01',
    replacement_reason: 'chassis_swap'
  },
  // TRACTORS
  {
    number: '1110',
    type: 'tractor',
    year: 2023,
    make: 'Kenworth',
    model: 'T680',
    vin: '1XKZDK9X0PJ258678',
    gvwr: '80,000',
    mileage: 45000,
    fuelEfficiency: 8.2,
    healthScore: 95,
    vehicle_category: 'tractor',
    active_status: 'in_service'
  },
  {
    number: '1112',
    type: 'tractor',
    year: 2015,
    make: 'Freightliner',
    model: 'Cascadia 113 S/A',
    vin: '1FUBGADV2FLFW4123',
    gvwr: '68,500',
    mileage: 320000,
    fuelEfficiency: 7.1,
    healthScore: 72,
    vehicle_category: 'tractor',
    active_status: 'in_service'
  },
  {
    number: '1108',
    type: 'tractor',
    year: 2007,
    make: 'Freightliner',
    model: 'Columbia',
    vin: '1FUJA6CV57LX09780',
    gvwr: '80,000',
    mileage: 485000,
    fuelEfficiency: 6.2,
    healthScore: 30,
    vehicle_category: 'tractor',
    active_status: 'backup'
  },
  // TRAILERS
  {
    number: 'T102',
    type: 'trailer',
    year: 1991,
    make: 'Allied',
    model: 'Triaxle Tank',
    vin: '1A9SSTO24MC002686',
    capacity: '6,400 GAL',
    mileage: 0,
    fuelEfficiency: null,
    healthScore: 55,
    vehicle_category: 'trailer',
    active_status: 'in_service',
    scheduled_replacement_date: '2026-06-01',
    replacement_reason: 'age'
  },
  {
    number: 'T105',
    type: 'trailer',
    year: 2001,
    make: 'Fruehauf',
    model: 'Tank Trailer',
    vin: '4J8TO43201003909',
    capacity: '9,200 GAL',
    mileage: 0,
    fuelEfficiency: null,
    healthScore: 78,
    vehicle_category: 'trailer',
    active_status: 'in_service'
  },
  {
    number: 'T106',
    type: 'trailer',
    year: 1999,
    make: 'Polar',
    model: 'Tank Trailer',
    vin: '1PMA24420X5001661',
    capacity: '9,400 GAL',
    mileage: 0,
    fuelEfficiency: null,
    healthScore: 75,
    vehicle_category: 'trailer',
    active_status: 'in_service'
  }
];

// Sample scan data
const sampleScans = [
  {
    vehicleNumber: '117',
    scannerType: 'OBD2',
    faultCodeCount: 3,
    uploadedBy: 'admin@foxfuel.com',
    diagnostics: [
      { faultCode: 'P0420', severity: 'high', probableIssue: 'Catalyst system efficiency below threshold', estimatedCost: 1200 },
      { faultCode: 'P0171', severity: 'medium', probableIssue: 'System too lean (Bank 1)', estimatedCost: 350 },
      { faultCode: 'P0455', severity: 'low', probableIssue: 'Evaporative emission system leak detected', estimatedCost: 200 }
    ]
  },
  {
    vehicleNumber: '1108',
    scannerType: 'OBD2',
    faultCodeCount: 5,
    uploadedBy: 'admin@foxfuel.com',
    diagnostics: [
      { faultCode: 'P0300', severity: 'high', probableIssue: 'Random/multiple cylinder misfire detected', estimatedCost: 800 },
      { faultCode: 'P0401', severity: 'medium', probableIssue: 'Exhaust gas recirculation flow insufficient', estimatedCost: 400 },
      { faultCode: 'P0562', severity: 'medium', probableIssue: 'System voltage low', estimatedCost: 250 },
      { faultCode: 'P0128', severity: 'low', probableIssue: 'Coolant thermostat below threshold', estimatedCost: 180 },
      { faultCode: 'P0455', severity: 'low', probableIssue: 'Evaporative emission system leak detected', estimatedCost: 200 }
    ]
  },
  {
    vehicleNumber: 'T102',
    scannerType: 'Manual',
    faultCodeCount: 2,
    uploadedBy: 'admin@foxfuel.com',
    diagnostics: [
      { faultCode: 'RUST-001', severity: 'medium', probableIssue: 'Surface corrosion on tank supports', estimatedCost: 2500 },
      { faultCode: 'BRAKE-001', severity: 'high', probableIssue: 'Brake drum wear approaching limits', estimatedCost: 1800 }
    ]
  }
];

// Sample Geotab sync data
const sampleGeotabSyncs = [
  { vehicleNumber: '119', faultCount: 0, idleHours: 3.2, mpg: 8.5 },
  { vehicleNumber: '118', faultCount: 0, idleHours: 8.3, mpg: 7.8 },
  { vehicleNumber: '117', faultCount: 3, idleHours: 12.5, mpg: 6.8 },
  { vehicleNumber: '1110', faultCount: 0, idleHours: 5.1, mpg: 8.2 },
  { vehicleNumber: '1112', faultCount: 1, idleHours: 15.7, mpg: 7.1 },
  { vehicleNumber: '1108', faultCount: 5, idleHours: 2.0, mpg: 6.2 },
  { vehicleNumber: 'T102', faultCount: 2, idleHours: 0, mpg: null },
  { vehicleNumber: 'T105', faultCount: 0, idleHours: 0, mpg: null },
  { vehicleNumber: 'T106', faultCount: 0, idleHours: 0, mpg: null }
];

async function seed() {
  try {
    console.log('[SEED] Connecting to database...');
    await sequelize.authenticate();
    console.log('[SEED] Database connection established');

    console.log('[SEED] Syncing database schema...');
    await sequelize.sync({ force: true }); // WARNING: This drops all tables
    console.log('[SEED] Database schema synced');

    console.log('[SEED] Seeding vehicles...');
    const createdVehicles = {};
    for (const vehicleData of vehicles) {
      const vehicle = await Vehicle.create(vehicleData);
      createdVehicles[vehicleData.number] = vehicle;
      console.log(`[SEED]   Created vehicle: ${vehicleData.number} (${vehicleData.year} ${vehicleData.make} ${vehicleData.model})`);
    }

    console.log('[SEED] Seeding scans and diagnostics...');
    for (const scanData of sampleScans) {
      const vehicle = createdVehicles[scanData.vehicleNumber];
      if (!vehicle) continue;

      const scan = await Scan.create({
        vehicleId: vehicle.id,
        scannerType: scanData.scannerType,
        faultCodeCount: scanData.faultCodeCount,
        uploadedBy: scanData.uploadedBy
      });

      for (const diagData of scanData.diagnostics) {
        await Diagnostic.create({
          scanId: scan.id,
          ...diagData
        });
      }

      console.log(`[SEED]   Created scan for ${scanData.vehicleNumber} with ${scanData.diagnostics.length} diagnostics`);
    }

    console.log('[SEED] Seeding Geotab sync records...');
    for (const syncData of sampleGeotabSyncs) {
      const vehicle = createdVehicles[syncData.vehicleNumber];
      if (!vehicle) continue;

      await GeotabSync.create({
        vehicleId: vehicle.id,
        faultCount: syncData.faultCount,
        idleHours: syncData.idleHours,
        mpg: syncData.mpg
      });

      console.log(`[SEED]   Created Geotab sync for ${syncData.vehicleNumber}`);
    }

    // Seed repairs
    console.log('[SEED] Seeding sample repairs...');
    const vehicle117 = createdVehicles['117'];
    if (vehicle117) {
      await Repair.create({
        vehicleId: vehicle117.id,
        repairType: 'corrective',
        status: 'pending',
        cost: 1200,
        downtimeHours: 8,
        notes: 'Replace catalytic converter - P0420'
      });
      console.log('[SEED]   Created repair for vehicle 117');
    }

    const vehicle1108 = createdVehicles['1108'];
    if (vehicle1108) {
      await Repair.create({
        vehicleId: vehicle1108.id,
        repairType: 'preventive',
        status: 'completed',
        cost: 450,
        completedDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        downtimeHours: 4,
        notes: 'Oil change and filter replacement'
      });
      console.log('[SEED]   Created repair for vehicle 1108');
    }

    // Seed tractor-trailer pairings
    console.log('[SEED] Seeding tractor-trailer pairings...');

    // 1112 (S/A tractor) MARRIED to T102 (triaxle) - FIXED pairing
    const tractor1112 = createdVehicles['1112'];
    const trailerT102 = createdVehicles['T102'];
    if (tractor1112 && trailerT102) {
      await TractorTrailerPairing.create({
        tractor_id: tractor1112.id,
        trailer_id: trailerT102.id,
        pairing_type: 'fixed',
        pairing_date: '2020-01-01',
        notes: 'PERMANENT PAIRING: Single-axle tractor requires triaxle trailer for weight distribution'
      });
      console.log('[SEED]   Created FIXED pairing: 1112 + T102');
    }

    // 1110 paired with T105 - FLEXIBLE
    const tractor1110 = createdVehicles['1110'];
    const trailerT105 = createdVehicles['T105'];
    if (tractor1110 && trailerT105) {
      await TractorTrailerPairing.create({
        tractor_id: tractor1110.id,
        trailer_id: trailerT105.id,
        pairing_type: 'flexible',
        pairing_date: '2023-06-01',
        notes: 'Current pairing, can swap to T106 as needed'
      });
      console.log('[SEED]   Created FLEXIBLE pairing: 1110 + T105');
    }

    // 1108 (backup) paired with T106 - FLEXIBLE
    const tractor1108 = createdVehicles['1108'];
    const trailerT106 = createdVehicles['T106'];
    if (tractor1108 && trailerT106) {
      await TractorTrailerPairing.create({
        tractor_id: tractor1108.id,
        trailer_id: trailerT106.id,
        pairing_type: 'flexible',
        pairing_date: '2023-01-01',
        notes: 'Backup unit pairing, low usage'
      });
      console.log('[SEED]   Created FLEXIBLE pairing: 1108 + T106');
    }

    // Seed capital projects
    console.log('[SEED] Seeding capital projects...');

    // T102 Trailer Replacement
    if (trailerT102) {
      await CapitalProject.create({
        name: 'T102 Trailer Replacement',
        vehicle_id: trailerT102.id,
        project_type: 'trailer_replacement',
        status: 'planned',
        planned_quarter: 'Q2 2026',
        planned_date: '2026-06-01',
        estimated_cost: 55000,
        description: 'Replace 1991 Allied trailer (34 years old) with new triaxle build. Current trailer has surface corrosion and brake wear issues. Will maintain 1112+T102 permanent pairing with new trailer.'
      });
      console.log('[SEED]   Created project: T102 Trailer Replacement ($55K)');
    }

    // 117 Chassis Swap
    if (vehicle117) {
      await CapitalProject.create({
        name: '117 Chassis Swap',
        vehicle_id: vehicle117.id,
        project_type: 'chassis_swap',
        status: 'planned',
        planned_quarter: 'Q2 2026',
        planned_date: '2026-06-01',
        estimated_cost: 85000,
        description: 'Replace 2010 International chassis with new Kenworth T480 chassis. Keep existing Peterbilt tank in good condition. Address ongoing catalytic converter and emissions issues.'
      });
      console.log('[SEED]   Created project: 117 Chassis Swap ($85K)');
    }

    console.log('[SEED] ================================================');
    console.log('[SEED] Seeding complete!');
    console.log('[SEED] ================================================');
    console.log(`[SEED] Vehicles: ${vehicles.length}`);
    console.log(`[SEED]   - Straight Trucks: 3 (117, 118, 119)`);
    console.log(`[SEED]   - Tractors: 3 (1108 backup, 1110, 1112)`);
    console.log(`[SEED]   - Trailers: 3 (T102, T105, T106)`);
    console.log(`[SEED] Scans: ${sampleScans.length}`);
    console.log(`[SEED] Geotab Syncs: ${sampleGeotabSyncs.length}`);
    console.log(`[SEED] Pairings: 3`);
    console.log(`[SEED]   - 1112 + T102 (FIXED - married)`);
    console.log(`[SEED]   - 1110 + T105 (FLEXIBLE)`);
    console.log(`[SEED]   - 1108 + T106 (FLEXIBLE - backup)`);
    console.log(`[SEED] Capital Projects: 2`);
    console.log(`[SEED]   - T102 Trailer Replacement: $55K (Q2 2026)`);
    console.log(`[SEED]   - 117 Chassis Swap: $85K (Q2 2026)`);
    console.log(`[SEED] Total Planned Capital: $140K`);
    console.log('[SEED] ================================================');

    process.exit(0);
  } catch (error) {
    console.error('[SEED] Error:', error.message);
    console.error(error);
    process.exit(1);
  }
}

seed();
