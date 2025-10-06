const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  selectFile: (options) => ipcRenderer.invoke('select-file', options),
  saveFile: (options) => ipcRenderer.invoke('save-file', options),
  executeCommand: (command) => ipcRenderer.invoke('execute-command', command),
  saveTempScript: (scriptContent) => ipcRenderer.invoke('save-temp-script', scriptContent),
  getVersion: () => ipcRenderer.invoke('get-version')
});