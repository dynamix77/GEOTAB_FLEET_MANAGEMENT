/**
 * Fox Fuel Launcher - Main Process
 *
 * Professional Windows launcher for Fox Fuel Fleet Management System
 * Provides beautiful UI with real-time service status updates
 */

const { app, BrowserWindow, ipcMain, shell } = require('electron');
const path = require('path');
const { spawn } = require('child_process');
const http = require('http');
const net = require('net');

// Keep reference to prevent garbage collection
let mainWindow = null;
let serviceProcesses = {
  backend: null,
  web: null,
  ml: null
};

// Configuration
const CONFIG = {
  projectRoot: path.join(__dirname, '..', '..'),
  services: {
    backend: {
      name: 'Backend API',
      port: 3000,
      path: 'fox-fuel-app/backend',
      command: process.platform === 'win32' ? 'npm.cmd' : 'npm',
      args: ['start'],
      healthCheck: 'http://localhost:3000/health',
      startupTime: 8000
    },
    web: {
      name: 'Web Dashboard',
      port: 5173,
      path: 'fox-fuel-app/web',
      command: process.platform === 'win32' ? 'npm.cmd' : 'npm',
      args: ['run', 'dev'],
      healthCheck: 'http://localhost:5173',
      startupTime: 6000
    },
    ml: {
      name: 'ML Service',
      port: 5000,
      path: 'fox-fuel-app/ml-service',
      command: process.platform === 'win32' ? 'python' : 'python3',
      args: ['app.py'],
      healthCheck: 'http://localhost:5000/health',
      startupTime: 5000
    }
  }
};

// Create the main window
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 500,
    height: 600,
    resizable: false,
    maximizable: false,
    frame: false,
    transparent: false,
    backgroundColor: '#ffffff',
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    },
    icon: path.join(__dirname, '..', 'assets', 'icon.png')
  });

  mainWindow.loadFile(path.join(__dirname, 'index.html'));

  // Open DevTools in development
  // mainWindow.webContents.openDevTools();

  mainWindow.on('closed', () => {
    mainWindow = null;
    stopAllServices();
  });
}

// Check if a port is in use
function isPortInUse(port) {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.once('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        resolve(true);
      } else {
        resolve(false);
      }
    });
    server.once('listening', () => {
      server.close();
      resolve(false);
    });
    server.listen(port);
  });
}

// Check service health
function checkHealth(url, timeout = 5000) {
  return new Promise((resolve) => {
    const timeoutId = setTimeout(() => resolve(false), timeout);

    http.get(url, (res) => {
      clearTimeout(timeoutId);
      resolve(res.statusCode === 200 || res.statusCode === 304);
    }).on('error', () => {
      clearTimeout(timeoutId);
      resolve(false);
    });
  });
}

// Wait for service to be healthy
async function waitForService(healthUrl, maxAttempts = 30, interval = 1000) {
  for (let i = 0; i < maxAttempts; i++) {
    const isHealthy = await checkHealth(healthUrl);
    if (isHealthy) return true;
    await new Promise(r => setTimeout(r, interval));
  }
  return false;
}

// Start a single service
async function startService(serviceKey) {
  const service = CONFIG.services[serviceKey];
  const servicePath = path.join(CONFIG.projectRoot, service.path);

  return new Promise((resolve, reject) => {
    try {
      const proc = spawn(service.command, service.args, {
        cwd: servicePath,
        shell: true,
        windowsHide: true,
        stdio: ['ignore', 'pipe', 'pipe']
      });

      serviceProcesses[serviceKey] = proc;

      proc.stdout.on('data', (data) => {
        console.log(`[${serviceKey}] ${data.toString()}`);
      });

      proc.stderr.on('data', (data) => {
        console.error(`[${serviceKey}] ${data.toString()}`);
      });

      proc.on('error', (err) => {
        console.error(`[${serviceKey}] Failed to start:`, err);
        reject(new Error(`Failed to start ${service.name}: ${err.message}`));
      });

      proc.on('exit', (code) => {
        if (code !== 0 && code !== null) {
          console.log(`[${serviceKey}] Exited with code ${code}`);
        }
      });

      // Give it a moment to start, then resolve
      setTimeout(() => resolve(proc), 1000);
    } catch (err) {
      reject(err);
    }
  });
}

// Stop all services
function stopAllServices() {
  const treeKill = require('tree-kill');

  Object.keys(serviceProcesses).forEach(key => {
    const proc = serviceProcesses[key];
    if (proc && proc.pid) {
      try {
        treeKill(proc.pid, 'SIGTERM');
      } catch (err) {
        console.error(`Error stopping ${key}:`, err);
      }
    }
  });
}

// IPC Handlers
ipcMain.handle('check-prerequisites', async () => {
  const results = {
    projectExists: false,
    nodeInstalled: false,
    pythonInstalled: false,
    portsAvailable: {}
  };

  // Check project exists
  const fs = require('fs');
  results.projectExists = fs.existsSync(path.join(CONFIG.projectRoot, 'fox-fuel-app'));

  // Check Node.js
  try {
    const { execSync } = require('child_process');
    execSync('node --version', { stdio: 'pipe' });
    results.nodeInstalled = true;
  } catch {
    results.nodeInstalled = false;
  }

  // Check Python
  try {
    const { execSync } = require('child_process');
    execSync('python --version', { stdio: 'pipe' });
    results.pythonInstalled = true;
  } catch {
    results.pythonInstalled = false;
  }

  // Check ports
  for (const [key, service] of Object.entries(CONFIG.services)) {
    results.portsAvailable[key] = !(await isPortInUse(service.port));
  }

  return results;
});

ipcMain.handle('start-services', async (event) => {
  const sendStatus = (service, status, message, progress) => {
    if (mainWindow) {
      mainWindow.webContents.send('service-status', { service, status, message, progress });
    }
  };

  try {
    let progress = 0;

    // Start Backend
    sendStatus('backend', 'loading', 'Starting Backend API...', 10);
    progress = 10;

    const portInUse = await isPortInUse(3000);
    if (portInUse) {
      sendStatus('backend', 'error', 'Port 3000 is already in use', progress);
      return { success: false, error: 'PORT_IN_USE', port: 3000 };
    }

    await startService('backend');
    sendStatus('backend', 'waiting', 'Waiting for Backend to respond...', 20);
    progress = 20;

    const backendReady = await waitForService(CONFIG.services.backend.healthCheck, 40);
    if (!backendReady) {
      sendStatus('backend', 'error', 'Backend failed to start', progress);
      return { success: false, error: 'BACKEND_TIMEOUT' };
    }
    sendStatus('backend', 'running', 'Backend API is running', 35);
    progress = 35;

    // Start Web Dashboard
    sendStatus('web', 'loading', 'Starting Web Dashboard...', 40);
    progress = 40;

    await startService('web');
    sendStatus('web', 'waiting', 'Waiting for Web Dashboard...', 50);
    progress = 50;

    const webReady = await waitForService(CONFIG.services.web.healthCheck, 40);
    if (!webReady) {
      sendStatus('web', 'error', 'Web Dashboard failed to start', progress);
      return { success: false, error: 'WEB_TIMEOUT' };
    }
    sendStatus('web', 'running', 'Web Dashboard is running', 70);
    progress = 70;

    // Start ML Service
    sendStatus('ml', 'loading', 'Starting ML Service...', 75);
    progress = 75;

    await startService('ml');
    sendStatus('ml', 'waiting', 'Waiting for ML Service...', 85);
    progress = 85;

    const mlReady = await waitForService(CONFIG.services.ml.healthCheck, 30);
    if (!mlReady) {
      // ML service is optional - don't fail if it doesn't start
      sendStatus('ml', 'warning', 'ML Service not responding (optional)', 95);
    } else {
      sendStatus('ml', 'running', 'ML Service is running', 95);
    }

    sendStatus('all', 'complete', 'All services ready!', 100);
    return { success: true };

  } catch (err) {
    console.error('Error starting services:', err);
    return { success: false, error: err.message };
  }
});

ipcMain.handle('open-browser', async () => {
  shell.openExternal('http://localhost:5173');
});

ipcMain.handle('stop-services', async () => {
  stopAllServices();
  return { success: true };
});

ipcMain.handle('minimize-window', () => {
  if (mainWindow) mainWindow.minimize();
});

ipcMain.handle('close-window', () => {
  if (mainWindow) mainWindow.close();
});

// App lifecycle
app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  stopAllServices();
  app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

app.on('before-quit', () => {
  stopAllServices();
});
