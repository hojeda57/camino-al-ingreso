// Ventana de escritorio (Windows) que carga la app web local.
// La base de datos (IndexedDB) queda guardada en %APPDATA%\Camino al Ingreso
const { app, BrowserWindow, Menu, shell } = require('electron');
const path = require('path');

if (!app.requestSingleInstanceLock()) app.quit();

function createWindow() {
  const win = new BrowserWindow({
    width: 1100,
    height: 800,
    minWidth: 380,
    minHeight: 500,
    title: 'Camino al Ingreso',
    icon: path.join(__dirname, '..', 'resources', 'icon.ico'),
    backgroundColor: '#F7F5F0',
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true }
  });
  Menu.setApplicationMenu(null);
  win.loadFile(path.join(__dirname, '..', 'www', 'index.html'));
  // Links externos se abren en el navegador
  win.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: 'deny' }; });
  // F11 pantalla completa, F5 recargar, Ctrl +/- zoom
  win.webContents.on('before-input-event', (e, input) => {
    if (input.type !== 'keyDown') return;
    if (input.key === 'F11') win.setFullScreen(!win.isFullScreen());
    if (input.key === 'F5') win.reload();
    if (input.control && (input.key === '+' || input.key === '=')) win.webContents.setZoomLevel(win.webContents.getZoomLevel() + 0.5);
    if (input.control && input.key === '-') win.webContents.setZoomLevel(win.webContents.getZoomLevel() - 0.5);
    if (input.control && input.key === '0') win.webContents.setZoomLevel(0);
  });
}

app.whenReady().then(createWindow);
app.on('second-instance', () => { const w = BrowserWindow.getAllWindows()[0]; if (w) { if (w.isMinimized()) w.restore(); w.focus(); } });
app.on('window-all-closed', () => app.quit());
