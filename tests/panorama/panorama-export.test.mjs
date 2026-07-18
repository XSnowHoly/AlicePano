import test from "node:test";
import assert from "node:assert/strict";
import { PANORAMA_EXPORT_MODES } from "../../src/utils/panorama.js";
import { buildPanoramaGridZipPayload, exportPanoramaGrid } from "../../src/utils/panoramaExport.js";

test("ZIP payload names each 2x2 screenshot", () => {
  const payload = buildPanoramaGridZipPayload({ mode: PANORAMA_EXPORT_MODES[0], now: () => 1, renderSnapshot: () => "data:image/png;base64,AA" });
  assert.equal(payload.suggestedName, "panorama-export-2x2-1.zip");
  assert.deepEqual(payload.items.map((item) => item.name), ["2x2-01-正面.png", "2x2-02-右面.png", "2x2-03-后面.png", "2x2-04-左面.png"]);
});

test("export skips when panorama not ready", async () => {
  let saved = false;
  const result = await exportPanoramaGrid({ hasImage: false, sceneReady: false, mode: PANORAMA_EXPORT_MODES[0], exportMode: "sheet", renderSnapshot: () => "", buildCompositeGridDataUrl: () => "", saveImageFromDataUrl: async () => { saved = true; }, saveImageBundleAsZip: async () => { saved = true; } });
  assert.deepEqual(result, { skipped: true, reason: "not-ready" });
  assert.equal(saved, false);
});
