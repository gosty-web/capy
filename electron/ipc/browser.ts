import { BrowserWindow, WebContentsView, ipcMain } from 'electron';

let browserView: WebContentsView | null = null;
let attached = false;

function normalizeUrl(url: string) {
  const trimmed = url.trim();
  if (!trimmed || trimmed === 'about:blank') return 'about:blank';
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

function ensureBrowserView(mainWindow: BrowserWindow) {
  if (!browserView) {
    browserView = new WebContentsView({
      webPreferences: {
        sandbox: true,
        nodeIntegration: false,
        contextIsolation: true,
      },
    });
    browserView.webContents.on('did-navigate', (_event, navUrl) => {
      mainWindow.webContents.send('browser:navigated', navUrl);
    });
    browserView.webContents.on('did-navigate-in-page', (_event, navUrl) => {
      mainWindow.webContents.send('browser:navigated', navUrl);
    });
  }
  if (!attached) {
    mainWindow.contentView.addChildView(browserView);
    attached = true;
  }
  return browserView;
}

export function setupBrowserIPC(mainWindow: BrowserWindow) {
  ipcMain.handle('browser:loadURL', async (_event, url: string) => {
    try {
      const view = ensureBrowserView(mainWindow);
      const normalized = normalizeUrl(url);
      if (normalized === 'about:blank') {
        await view.webContents.loadURL('about:blank');
      } else {
        await view.webContents.loadURL(normalized);
      }
      return { success: true, url: normalized };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Browser load failed.' };
    }
  });

  ipcMain.handle('browser:setBounds', async (_event, bounds: Electron.Rectangle) => {
    try {
      if (browserView) browserView.setBounds(bounds);
      return { success: true };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Browser bounds failed.' };
    }
  });

  ipcMain.handle('browser:show', async (_event, bounds: Electron.Rectangle) => {
    try {
      const view = ensureBrowserView(mainWindow);
      view.setBounds(bounds);
      return { success: true };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Browser show failed.' };
    }
  });

  ipcMain.handle('browser:hide', async () => {
    try {
      if (browserView && attached) {
        mainWindow.contentView.removeChildView(browserView);
        attached = false;
      }
      return { success: true };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Browser hide failed.' };
    }
  });

  ipcMain.handle('browser:goBack', async () => {
    try {
      if (browserView?.webContents.navigationHistory.canGoBack()) browserView.webContents.navigationHistory.goBack();
      return { success: true };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Browser back failed.' };
    }
  });

  ipcMain.handle('browser:goForward', async () => {
    try {
      if (browserView?.webContents.navigationHistory.canGoForward()) browserView.webContents.navigationHistory.goForward();
      return { success: true };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Browser forward failed.' };
    }
  });

  ipcMain.handle('browser:reload', async () => {
    try {
      browserView?.webContents.reload();
      return { success: true };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Browser reload failed.' };
    }
  });
}
