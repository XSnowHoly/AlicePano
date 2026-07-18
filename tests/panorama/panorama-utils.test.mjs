import test from "node:test";
import assert from "node:assert/strict";
import { PANORAMA_EXPORT_MODES, clamp, getGridShots, getHorizontalFov, getVerticalFov, wrapAngle } from "../../src/utils/panorama.js";

test("clamp limits values into range", () => {
  assert.equal(clamp(5, 0, 10), 5);
  assert.equal(clamp(-2, 0, 10), 0);
  assert.equal(clamp(20, 0, 10), 10);
});

test("wrapAngle normalizes overflow", () => {
  assert.equal(wrapAngle(190), -170);
  assert.equal(wrapAngle(-190), 170);
});

test("2x2 export creates four fixed direction labels", () => {
  const mode = PANORAMA_EXPORT_MODES.find((item) => item.key === "2x2");
  assert.deepEqual(getGridShots(mode).map(({ label }) => label), ["正面", "右面", "后面", "左面"]);
});

test("grid modes create stable cells and FOV respects zoom bounds", () => {
  assert.equal(getGridShots(PANORAMA_EXPORT_MODES[1]).length, 9);
  assert.equal(getGridShots(PANORAMA_EXPORT_MODES[2]).length, 12);
  assert.equal(getHorizontalFov(10), 20);
  assert.ok(getVerticalFov(90, 1600, 900) > 0);
});
