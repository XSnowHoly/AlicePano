const { contextBridge, ipcRenderer, webUtils } = require("electron");
contextBridge.exposeInMainWorld("desktopAPI", {
  selectImage: () => ipcRenderer.invoke("panorama:select-image"),
  imagePathToUrl: (filePath) => ipcRenderer.invoke("panorama:image-path-to-url", filePath),
  saveImage: (payload) => ipcRenderer.invoke("panorama:save-image", payload),
  saveZip: (payload) => ipcRenderer.invoke("panorama:save-zip", payload),
  revealFile: (filePath) => ipcRenderer.invoke("panorama:reveal-file", filePath),
  openExternal: (url) => ipcRenderer.invoke("panorama:open-external", url),
  getDroppedFilePaths: (files) => Array.from(files || []).map((file) => webUtils.getPathForFile(file)).filter(Boolean)
});
