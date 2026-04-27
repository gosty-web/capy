import { app, BrowserWindow, ipcMain } from 'electron';
import { setupAgentIPC } from './ipc/agents.js';
import { setupBrowserIPC } from './ipc/browser.js';
import { setupFilesIPC } from './ipc/files.js';
import { setupModelsIPC } from './ipc/models.js';
import { setupTerminalIPC } from './ipc/terminal.js';
import { createMainWindow } from './windows/mainWindow.js';

let mainWindow: BrowserWindow | null = null;

function setupWindowIPC(win: BrowserWindow) {
  ipcMain.on('window:minimize', () => win.minimize());
  ipcMain.on('window:maximize', () => {
    if (win.isMaximized()) win.unmaximize();
    else win.maximize();
  });
  ipcMain.on('window:close', () => win.close());
  ipcMain.handle('window:isMaximized', async () => win.isMaximized());
}

app.whenReady().then(() => {
  mainWindow = createMainWindow();
  setupWindowIPC(mainWindow);
  setupModelsIPC();
  setupFilesIPC(mainWindow);
  setupBrowserIPC(mainWindow);
  setupTerminalIPC(mainWindow);
  setupAgentIPC(mainWindow);

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      mainWindow = createMainWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
