import os from 'node:os';
import { BrowserWindow, ipcMain } from 'electron';
import * as pty from 'node-pty';

const terminals = new Map<string, pty.IPty>();

export function setupTerminalIPC(mainWindow: BrowserWindow) {
  ipcMain.handle('terminal:create', async (_event, cols: number, rows: number) => {
    try {
      const id = `term_${Date.now()}_${Math.random().toString(16).slice(2)}`;
      const shell = process.platform === 'win32' ? 'powershell.exe' : process.env.SHELL || 'bash';
      const term = pty.spawn(shell, [], {
        name: 'xterm-256color',
        cols,
        rows,
        cwd: process.cwd() || os.homedir(),
        env: process.env as Record<string, string>,
      });

      term.onData((data) => {
        mainWindow.webContents.send('terminal:data', { id, data });
      });

      term.onExit(({ exitCode }) => {
        mainWindow.webContents.send('terminal:exit', { id, exitCode });
        terminals.delete(id);
      });

      terminals.set(id, term);
      return { id, success: true };
    } catch (error) {
      return { id: '', success: false, error: error instanceof Error ? error.message : 'Terminal create failed.' };
    }
  });

  ipcMain.on('terminal:write', (_event, id: string, data: string) => {
    terminals.get(id)?.write(data);
  });

  ipcMain.handle('terminal:resize', async (_event, id: string, cols: number, rows: number) => {
    try {
      terminals.get(id)?.resize(cols, rows);
      return { success: true };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Terminal resize failed.' };
    }
  });

  ipcMain.handle('terminal:kill', async (_event, id: string) => {
    try {
      terminals.get(id)?.kill();
      terminals.delete(id);
      return { success: true };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Terminal kill failed.' };
    }
  });
}
