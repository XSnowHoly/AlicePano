import { app, BrowserWindow, dialog, ipcMain, net, protocol, shell } from "electron";
import path from "node:path";
import fs from "node:fs/promises";
import { createWriteStream } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import archiver from "archiver";
import { createPanoramaFileUrl, parsePanoramaFileUrl } from "./panoramaFileUrl.js";
const root = path.dirname(fileURLToPath(import.meta.url));
const allowedImagePaths = new Set();
protocol.registerSchemesAsPrivileged([{ scheme: "alice-panorama", privileges: { secure: true, standard: true, supportFetchAPI: true } }]);
const toBuffer = (url) => Buffer.from(String(url).replace(/^data:image\/[a-zA-Z0-9.+-]+;base64,/, ""), "base64");
function win() { return new BrowserWindow({ width: 1440, height: 900, minWidth: 960, minHeight: 640, icon: path.join(root, "../build/icon.png"), webPreferences: { contextIsolation: true, nodeIntegration: false, preload: path.join(root, "preload.cjs") } }); }
app.whenReady().then(async () => { protocol.handle("alice-panorama", async (request) => { const filePath = parsePanoramaFileUrl(request.url); if (!allowedImagePaths.has(filePath)) return new Response("Not found", { status: 404 }); return net.fetch(pathToFileURL(filePath).toString()); }); const window = win(); if (app.isPackaged) await window.loadFile(path.join(root, "../dist/index.html")); else { await window.loadURL("http://127.0.0.1:5173"); window.webContents.openDevTools({ mode: "detach" }); } });
ipcMain.handle("panorama:select-image", async (event) => { const result = await dialog.showOpenDialog(BrowserWindow.fromWebContents(event.sender), { properties: ["openFile"], filters: [{ name: "图片", extensions: ["jpg", "jpeg", "png", "webp"] }] }); return result.canceled ? { canceled: true } : { filePath: result.filePaths[0] }; });
ipcMain.handle("panorama:image-path-to-url", async (_event, filePath) => { const resolved = path.resolve(String(filePath || "")); const stat = await fs.stat(resolved); if (!stat.isFile()) throw new Error("图片路径无效。"); allowedImagePaths.add(resolved); return createPanoramaFileUrl(resolved); });
ipcMain.handle("panorama:save-image", async (event, { dataUrl, suggestedName = "panorama.png" } = {}) => { const result = await dialog.showSaveDialog(BrowserWindow.fromWebContents(event.sender), { defaultPath: path.join(app.getPath("downloads"), suggestedName), filters: [{ name: "PNG", extensions: ["png"] }] }); if (result.canceled) return { canceled: true }; await fs.writeFile(result.filePath, toBuffer(dataUrl)); return { success: true, filePath: result.filePath }; });
ipcMain.handle("panorama:save-zip", async (event, { suggestedName, items = [] } = {}) => { const result = await dialog.showSaveDialog(BrowserWindow.fromWebContents(event.sender), { defaultPath: path.join(app.getPath("downloads"), suggestedName || "panorama.zip"), filters: [{ name: "ZIP", extensions: ["zip"] }] }); if (result.canceled) return { canceled: true }; await new Promise((resolve, reject) => { const archive = archiver("zip", { zlib: { level: 9 } }); const output = createWriteStream(result.filePath); output.on("close", resolve); archive.on("error", reject); archive.pipe(output); items.forEach((item) => archive.append(toBuffer(item.dataUrl), { name: path.basename(item.name) })); archive.finalize(); }); return { success: true, filePath: result.filePath }; });
ipcMain.handle("panorama:reveal-file", (_event, filePath) => shell.showItemInFolder(filePath));
ipcMain.handle("panorama:open-external", (_event, url) => {
  const normalized = String(url || "").trim();
  let parsed;
  try { parsed = new URL(normalized); } catch { throw new Error("产品链接无效。"); }
  if (parsed.protocol !== "https:" || parsed.hostname !== "my.feishu.cn") throw new Error("仅允许打开官方产品链接。");
  return shell.openExternal(normalized);
});
app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });
