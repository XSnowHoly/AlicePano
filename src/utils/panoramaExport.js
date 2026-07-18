import { getGridShots } from "./panorama.js";

export function buildPanoramaGridZipPayload({ mode, renderSnapshot, now = Date.now }) {
  return {
    suggestedName: `panorama-export-${mode.key}-${now()}.zip`,
    items: getGridShots(mode).map((shot, index) => ({
      name: `${mode.key}-${String(index + 1).padStart(2, "0")}-${shot.label}.png`,
      dataUrl: renderSnapshot({ yaw: shot.yaw, pitch: shot.pitch, width: 1280, height: 720, horizontalFov: 90 })
    }))
  };
}

export async function exportPanoramaCurrentView({ hasImage, sceneReady, renderSnapshot, saveImageFromDataUrl }) {
  if (!hasImage || !sceneReady) return { skipped: true, reason: "not-ready" };
  const dataUrl = renderSnapshot({ width: 1600, height: 900 });
  return { skipped: false, kind: "current-view", dataUrl, result: await saveImageFromDataUrl(dataUrl) };
}

export async function exportPanoramaGrid({ hasImage, sceneReady, mode, exportMode, renderSnapshot, buildCompositeGridDataUrl, saveImageFromDataUrl, saveImageBundleAsZip, now = Date.now }) {
  if (!hasImage || !sceneReady) return { skipped: true, reason: "not-ready" };
  if (exportMode === "zip") {
    const payload = buildPanoramaGridZipPayload({ mode, renderSnapshot, now });
    return { skipped: false, kind: "zip", payload, result: await saveImageBundleAsZip(payload) };
  }
  const dataUrl = await buildCompositeGridDataUrl(mode);
  return { skipped: false, kind: "sheet", dataUrl, result: await saveImageFromDataUrl(dataUrl) };
}
