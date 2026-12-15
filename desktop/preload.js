// Gives the page a save folder on disk, so profiles and pictures survive closing, crashes and updates.
const {contextBridge, ipcRenderer} = require('electron');
contextBridge.exposeInMainWorld('chessbrawlDisk', {
  get: name => ipcRenderer.sendSync('disk-get', String(name)),
  set: (name, text) => ipcRenderer.sendSync('disk-set', String(name), String(text)),
  all: prefix => ipcRenderer.sendSync('disk-all', String(prefix)),
});
