const { contextBridge, ipcRenderer } = require('electron');

// Expose secure, clean desktop APIs to the React renderer
contextBridge.exposeInMainWorld('electron', {
  // Flag indicating we are running in the actual Desktop App
  isElectron: true,

  // Window frame styling operations
  minimize: () => ipcRenderer.send('window-control', 'minimize'),
  maximize: () => ipcRenderer.send('window-control', 'maximize'),
  close: () => ipcRenderer.send('window-control', 'close'),

  // USB Device Scanning
  detectiPhone: () => ipcRenderer.invoke('detect-iphone'),

  // Settings sync
  getSettings: () => ipcRenderer.invoke('get-settings'),
  saveSettings: (settings) => ipcRenderer.invoke('save-settings', settings),

  // File system utilities
  selectDirectory: () => ipcRenderer.invoke('select-directory'),

  // Real USB stream transfer trigger
  executeTransferTask: (payload) => ipcRenderer.invoke('execute-transfer-task', payload),
});
