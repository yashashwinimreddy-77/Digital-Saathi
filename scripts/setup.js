const fs = require('fs');
const path = require('path');

console.log('--- Digital Saathi Setup ---');

const rootDir = path.resolve(__dirname, '..');
const envExample = path.join(rootDir, '.env.example');
const envTarget = path.join(rootDir, '.env');
const serverEnvTarget = path.join(rootDir, 'server', '.env');

// Copy root .env if missing
if (!fs.existsSync(envTarget) && fs.existsSync(envExample)) {
  fs.copyFileSync(envExample, envTarget);
  console.log('[OK] Created root .env from .env.example');
} else if (fs.existsSync(envTarget)) {
  console.log('[INFO] Root .env already exists.');
}

// Copy server .env if missing
const serverDir = path.join(rootDir, 'server');
if (fs.existsSync(serverDir)) {
  if (!fs.existsSync(serverEnvTarget) && fs.existsSync(envExample)) {
    fs.copyFileSync(envExample, serverEnvTarget);
    console.log('[OK] Created server/.env from .env.example');
  }
}

// Check Node version
const [major] = process.versions.node.split('.').map(Number);
console.log(`[INFO] Current Node.js version: ${process.version}`);
if (major < 18) {
  console.warn('[WARN] Node.js 18 or higher is recommended.');
}

console.log('[OK] Environment preparation complete.');
