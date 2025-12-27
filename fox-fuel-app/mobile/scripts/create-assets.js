// Script to create placeholder PNG assets for Expo
// Run this with: node scripts/create-assets.js

const fs = require('fs');
const path = require('path');

// Simple 1x1 blue pixel PNG (base64)
const bluePNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+P+/HgAFhAJ/wlseKgAAAABJRU5ErkJggg==',
  'base64'
);

// Create assets directory if it doesn't exist
const assetsDir = path.join(__dirname, '..', 'assets');
if (!fs.existsSync(assetsDir)) {
  fs.mkdirSync(assetsDir, { recursive: true });
}

// Write placeholder files
fs.writeFileSync(path.join(assetsDir, 'icon.png'), bluePNG);
fs.writeFileSync(path.join(assetsDir, 'splash.png'), bluePNG);
fs.writeFileSync(path.join(assetsDir, 'adaptive-icon.png'), bluePNG);
fs.writeFileSync(path.join(assetsDir, 'favicon.png'), bluePNG);

console.log('Placeholder assets created successfully!');
console.log('Note: Replace these with proper branded images before production.');
