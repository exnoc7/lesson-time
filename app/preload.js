const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('lessonApp', {
  relock: () => ipcRenderer.send('relock'),
  retry: () => ipcRenderer.send('retry'),
  quit: () => ipcRenderer.send('quit')
});
