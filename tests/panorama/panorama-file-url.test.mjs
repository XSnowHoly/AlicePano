import test from "node:test";
import assert from "node:assert/strict";
import { createPanoramaFileUrl, parsePanoramaFileUrl } from "../../electron/panoramaFileUrl.js";

test("panorama protocol preserves a Windows path with spaces and Chinese characters", () => {
  const filePath = "D:\\图片素材\\全景 图.jpg";
  const url = createPanoramaFileUrl(filePath);
  assert.equal(url.startsWith("alice-panorama://file/"), true);
  assert.equal(parsePanoramaFileUrl(url), filePath);
});
