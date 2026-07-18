const api = () => {
  if (!window.desktopAPI) throw new Error("桌面服务不可用，请使用爱丽丝全景图工具桌面版。");
  return window.desktopAPI;
};
export const desktop = {
  selectImage: () => api().selectImage(), imagePathToUrl: (path) => api().imagePathToUrl(path),
  saveImage: (payload) => api().saveImage(payload), saveZip: (payload) => api().saveZip(payload),
  revealFile: (path) => api().revealFile(path), openExternal: (url) => api().openExternal(url), droppedPaths: (files) => api().getDroppedFilePaths(files)
};
