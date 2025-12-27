/**
 * Performance Test Script
 * Week 9 Implementation
 *
 * Tests API response times and caching effectiveness
 */

const http = require('http');

const BASE_URL = 'http://localhost:3000';

// Test configuration
const ENDPOINTS = [
  { path: '/health', description: 'Health check' },
  { path: '/api/vehicles', description: 'Vehicle list' },
  { path: '/api/analytics/fleet-health', description: 'Fleet health' },
  { path: '/api/notifications', description: 'Notifications' }
];

const NUM_REQUESTS = 5;

async function makeRequest(path) {
  return new Promise((resolve, reject) => {
    const startTime = Date.now();

    const req = http.get(`${BASE_URL}${path}`, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        const endTime = Date.now();
        resolve({
          path,
          status: res.statusCode,
          duration: endTime - startTime,
          headers: {
            'x-response-time': res.headers['x-response-time'],
            'x-cache': res.headers['x-cache'],
            'content-encoding': res.headers['content-encoding']
          },
          size: Buffer.byteLength(data)
        });
      });
    });

    req.on('error', reject);
    req.setTimeout(10000, () => {
      req.destroy();
      reject(new Error('Timeout'));
    });
  });
}

async function testEndpoint(endpoint) {
  console.log(`\n📊 Testing: ${endpoint.description} (${endpoint.path})`);
  console.log('─'.repeat(50));

  const results = [];

  for (let i = 0; i < NUM_REQUESTS; i++) {
    try {
      const result = await makeRequest(endpoint.path);
      results.push(result);
      console.log(`  Request ${i + 1}: ${result.duration}ms (${result.status}) ${result.headers['x-cache'] || ''}`);
    } catch (error) {
      console.log(`  Request ${i + 1}: ERROR - ${error.message}`);
    }
  }

  if (results.length > 0) {
    const durations = results.map(r => r.duration);
    const avg = durations.reduce((a, b) => a + b, 0) / durations.length;
    const min = Math.min(...durations);
    const max = Math.max(...durations);

    console.log(`\n  Summary:`);
    console.log(`    Average: ${avg.toFixed(2)}ms`);
    console.log(`    Min: ${min}ms`);
    console.log(`    Max: ${max}ms`);
    console.log(`    Response size: ${results[0].size} bytes`);

    if (results[0].headers['content-encoding']) {
      console.log(`    Compression: ${results[0].headers['content-encoding']}`);
    }
  }

  return results;
}

async function runTests() {
  console.log('╔════════════════════════════════════════════════════╗');
  console.log('║   Fox Fuel Performance Test - Week 9               ║');
  console.log('╚════════════════════════════════════════════════════╝');
  console.log(`\nTarget: API responses < 50ms`);
  console.log(`Testing ${ENDPOINTS.length} endpoints, ${NUM_REQUESTS} requests each\n`);

  const allResults = [];

  for (const endpoint of ENDPOINTS) {
    const results = await testEndpoint(endpoint);
    allResults.push({ endpoint, results });
  }

  // Overall summary
  console.log('\n╔════════════════════════════════════════════════════╗');
  console.log('║   OVERALL SUMMARY                                  ║');
  console.log('╚════════════════════════════════════════════════════╝');

  let totalRequests = 0;
  let totalDuration = 0;
  let under50ms = 0;

  for (const { endpoint, results } of allResults) {
    for (const result of results) {
      totalRequests++;
      totalDuration += result.duration;
      if (result.duration < 50) under50ms++;
    }
  }

  if (totalRequests > 0) {
    const avgOverall = totalDuration / totalRequests;
    const percentUnder50 = (under50ms / totalRequests * 100).toFixed(1);

    console.log(`\n  Total requests: ${totalRequests}`);
    console.log(`  Overall average: ${avgOverall.toFixed(2)}ms`);
    console.log(`  Under 50ms: ${under50ms}/${totalRequests} (${percentUnder50}%)`);

    if (avgOverall < 50) {
      console.log(`\n  ✅ PASS: Average response time is under 50ms target`);
    } else {
      console.log(`\n  ⚠️  NEEDS IMPROVEMENT: Average exceeds 50ms target`);
    }
  }

  console.log('\n');
}

runTests().catch(console.error);
