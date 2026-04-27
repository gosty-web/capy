import fs from 'node:fs/promises';
import path from 'node:path';
import { BrowserWindow, dialog, ipcMain } from 'electron';
import type { PermissionRequest } from '../types.js';

const pendingPermissions = new Map<string, (allowed: boolean) => void>();

function languageFor(filePath: string) {
  const ext = path.extname(filePath).toLowerCase();
  const map: Record<string, string> = {
    '.ts': 'typescript',
    '.tsx': 'typescript',
    '.js': 'javascript',
    '.jsx': 'javascript',
    '.json': 'json',
    '.md': 'markdown',
    '.css': 'css',
    '.html': 'html',
  };
  return map[ext] ?? 'text';
}

function requestPermission(mainWindow: BrowserWindow, request: Omit<PermissionRequest, 'id'>) {
  const id = `perm_${Date.now()}_${Math.random().toString(16).slice(2)}`;
  const payload: PermissionRequest = { id, ...request };
  mainWindow.webContents.send('permission:request', payload);
  return new Promise<boolean>((resolve) => {
    pendingPermissions.set(id, resolve);
    setTimeout(() => {
      const pending = pendingPermissions.get(id);
      if (pending) {
        pending(false);
        pendingPermissions.delete(id);
      }
    }, 60_000);
  });
}

export function setupFilesIPC(mainWindow: BrowserWindow) {
  ipcMain.handle('files:read', async (_event, filePath: string) => {
    try {
      const resolved = path.resolve(filePath);
      const content = await fs.readFile(resolved, 'utf8');
      return { path: resolved, content, language: languageFor(resolved) };
    } catch (error) {
      return { path: filePath, content: error instanceof Error ? error.message : 'File read failed.', language: 'text' };
    }
  });

  ipcMain.handle('files:write', async (_event, filePath: string, content: string) => {
    try {
      const resolved = path.resolve(filePath);
      const allowed = await requestPermission(mainWindow, {
        type: 'file-write',
        title: 'Allow file write?',
        detail: resolved,
      });
      if (!allowed) return { success: false, error: 'Permission denied.' };
      await fs.writeFile(resolved, content, 'utf8');
      return { success: true };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'File write failed.' };
    }
  });

  ipcMain.handle('files:list', async (_event, dirPath: string) => {
    try {
      const resolved = path.resolve(dirPath);
      const entries = await fs.readdir(resolved, { withFileTypes: true });
      return {
        entries: entries.map((entry) => ({
          name: entry.name,
          path: path.join(resolved, entry.name),
          isDirectory: entry.isDirectory(),
        })),
      };
    } catch {
      return { entries: [] };
    }
  });

  ipcMain.handle('files:openDialog', async () => {
    return dialog.showOpenDialog(mainWindow, {
      properties: ['openFile'],
    });
  });

  ipcMain.on('permission:respond', (_event, id: string, allowed: boolean) => {
    const resolve = pendingPermissions.get(id);
    if (!resolve) return;
    resolve(allowed);
    pendingPermissions.delete(id);
  });
}
