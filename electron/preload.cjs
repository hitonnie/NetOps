/**
 * Desktop-only bridge: gives the game a real autosave file on disk.
 * This is the only thing the page can reach outside the browser sandbox.
 * Calls are synchronous so the final save on close finishes before the window goes away.
 */
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('netopsDesktop', {
  saveLocation: ipcRenderer.sendSync('netops:save-location'),
  setupLanguage: ipcRenderer.sendSync('netops:setup-language'),
  readSave: (fromBackup = false) => ipcRenderer.sendSync('netops:save-read', fromBackup),
  writeSave: (json) => ipcRenderer.sendSync('netops:save-write', json),
  openSaveFolder: () => ipcRenderer.invoke('netops:save-open-folder'),
});
