const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const { exec } = require('child_process');
const fs = require('fs').promises;

// Determine if app is packaged
const isPackaged = app.isPackaged;
const resourcesPath = isPackaged
  ? process.resourcesPath
  : path.join(__dirname, '..');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1000,
    height: 700,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
      zoomFactor: 1.0
    },
    icon: path.join(__dirname, 'assets', 'icon.png')
  });

  mainWindow.loadFile('index.html');
  mainWindow.webContents.setZoomFactor(1.0);

  if (process.argv.includes('--dev')) {
    mainWindow.webContents.openDevTools();
  }
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// IPC Handlers

// File selection
ipcMain.handle('select-file', async (event, options) => {
  const result = await dialog.showOpenDialog(mainWindow, options);
  return result.filePaths[0] || null;
});

// Save file dialog
ipcMain.handle('save-file', async (event, options) => {
  const result = await dialog.showSaveDialog(mainWindow, options);
  return result.filePath || null;
});

// Execute splat-transform command
ipcMain.handle('execute-command', async (event, command) => {
  return new Promise((resolve, reject) => {
    const cliPath = path.join(resourcesPath, 'splat-transform-tool', 'bin', 'cli.mjs');
    const workingDir = resourcesPath;
    const fullCommand = `node "${cliPath}" ${command}`;

    console.log('Executing command:', fullCommand);
    console.log('Working directory:', workingDir);

    exec(fullCommand, {
      maxBuffer: 50 * 1024 * 1024,
      cwd: workingDir
    }, (error, stdout, stderr) => {
      if (error) {
        console.error('Execution error:', error);
        reject({ error: error.message, stderr });
        return;
      }
      resolve({ stdout, stderr });
    });
  });
});



ipcMain.handle('save-temp-script', async (event, scriptContent) => {
  const tempDir = app.getPath('temp');
  const tempFileName = `temp-generator-${Date.now()}.mjs`;
  const tempFilePath = path.join(tempDir, tempFileName);
  await fs.writeFile(tempFilePath, scriptContent, 'utf-8');
  return tempFilePath;
});

// Get version info
ipcMain.handle('get-version', async () => {
  const packagePath = path.join(resourcesPath, 'splat-transform-tool', 'package.json');
  try {
    const content = await fs.readFile(packagePath, 'utf-8');
    const pkg = JSON.parse(content);
    return pkg.version;
  } catch (error) {
    return 'unknown';
  }
});