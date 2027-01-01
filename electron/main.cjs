const { app, BrowserWindow } = require('electron');
const path = require('path');

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1360,
    height: 880,
    minWidth: 1024,
    minHeight: 700,
    autoHideMenuBar: true,
    title: 'Gem & Jewellery Report Studio',
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  // Enable Ctrl + Plus / Minus / 0 zoom shortcuts even with hidden menu bar
  mainWindow.webContents.on('before-input-event', (event, input) => {
    if (!(input.control || input.meta) || input.type !== 'keyDown') return;

    const current = mainWindow.webContents.getZoomFactor();
    if (input.key === '=' || input.key === '+') {
      event.preventDefault();
      mainWindow.webContents.setZoomFactor(Math.min(2.0, Number((current + 0.1).toFixed(2))));
    } else if (input.key === '-') {
      event.preventDefault();
      mainWindow.webContents.setZoomFactor(Math.max(0.5, Number((current - 0.1).toFixed(2))));
    } else if (input.key === '0') {
      event.preventDefault();
      mainWindow.webContents.setZoomFactor(1.0);
    }
  });

  const devServerUrl = process.env.VITE_DEV_SERVER_URL;
  if (devServerUrl) {
    mainWindow.loadURL(devServerUrl);
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
