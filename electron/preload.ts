import { contextBridge, ipcRenderer } from 'electron';

type CapyBounds = { x: number; y: number; width: number; height: number };
type CapyAgentRunConfig = Record<string, unknown>;
type CapyAgentUpdate = Record<string, unknown>;
type CapyPermissionRequest = Record<string, unknown>;

function on<T>(channel: string, cb: (value: T) => void) {
  const listener = (_event: Electron.IpcRendererEvent, value: T) => cb(value);
  ipcRenderer.on(channel, listener);
  return () => ipcRenderer.removeListener(channel, listener);
}

contextBridge.exposeInMainWorld('capy', {
  terminal: {
    create: (cols: number, rows: number) => ipcRenderer.invoke('terminal:create', cols, rows),
    write: (id: string, data: string) => ipcRenderer.send('terminal:write', id, data),
    resize: (id: string, cols: number, rows: number) => ipcRenderer.invoke('terminal:resize', id, cols, rows),
    onData: (cb: (payload: { id: string; data: string }) => void) => on('terminal:data', cb),
    kill: (id: string) => ipcRenderer.invoke('terminal:kill', id),
  },
  browser: {
    loadURL: (url: string) => ipcRenderer.invoke('browser:loadURL', url),
    goBack: () => ipcRenderer.invoke('browser:goBack'),
    goForward: () => ipcRenderer.invoke('browser:goForward'),
    reload: () => ipcRenderer.invoke('browser:reload'),
    onNavigate: (cb: (url: string) => void) => on('browser:navigated', cb),
    setBounds: (bounds: CapyBounds) => ipcRenderer.invoke('browser:setBounds', bounds),
    show: (bounds: CapyBounds) => ipcRenderer.invoke('browser:show', bounds),
    hide: () => ipcRenderer.invoke('browser:hide'),
  },
  agents: {
    run: (config: CapyAgentRunConfig) => ipcRenderer.invoke('agents:run', config),
    cancel: (id: string) => ipcRenderer.invoke('agents:cancel', id),
    onUpdate: (cb: (update: CapyAgentUpdate) => void) => on('agents:update', cb),
  },
  files: {
    readFile: (filePath: string) => ipcRenderer.invoke('files:read', filePath),
    writeFile: (filePath: string, content: string) => ipcRenderer.invoke('files:write', filePath, content),
    listDir: (dirPath: string) => ipcRenderer.invoke('files:list', dirPath),
    openDialog: () => ipcRenderer.invoke('files:openDialog'),
  },
  models: {
    list: () => ipcRenderer.invoke('models:list'),
  },
  permissions: {
    onRequest: (cb: (request: CapyPermissionRequest) => void) => on('permission:request', cb),
    respond: (id: string, allowed: boolean) => ipcRenderer.send('permission:respond', id, allowed),
  },
  window: {
    minimize: () => ipcRenderer.send('window:minimize'),
    maximize: () => ipcRenderer.send('window:maximize'),
    close: () => ipcRenderer.send('window:close'),
    isMaximized: () => ipcRenderer.invoke('window:isMaximized'),
  },
});
