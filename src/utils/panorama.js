export const PANORAMA_FORWARD_OFFSET = -90;

export const PANORAMA_EXPORT_MODES = [
  { key: "2x2", label: "四宫格导出", cols: 2, rows: 2 },
  { key: "3x3", label: "九宫格导出", cols: 3, rows: 3 },
  { key: "4x3", label: "十二宫格导出", cols: 4, rows: 3 }
];

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function wrapAngle(angle) {
  let nextAngle = angle;
  while (nextAngle > 180) nextAngle -= 360;
  while (nextAngle < -180) nextAngle += 360;
  return nextAngle;
}

export function degreesToRadians(value) {
  return value * Math.PI / 180;
}

export function getHorizontalFov(zoom) {
  return clamp(90 / zoom, 20, 100);
}

export function getVerticalFov(horizontalFov, width, height) {
  return 2 * Math.atan(Math.tan(degreesToRadians(horizontalFov) / 2) / Math.max(width / height, 0.0001)) * 180 / Math.PI;
}

export function getDirectionLabel(yaw) {
  const normalized = ((yaw % 360) + 360) % 360;
  const directions = [
    { angle: 0, label: "正面" }, { angle: 45, label: "左前" },
    { angle: 90, label: "左面" }, { angle: 135, label: "左后" },
    { angle: 180, label: "后面" }, { angle: 225, label: "右后" },
    { angle: 270, label: "右面" }, { angle: 315, label: "右前" }
  ];
  return directions.reduce((nearest, item) => {
    const distance = Math.min(Math.abs(normalized - item.angle), 360 - Math.abs(normalized - item.angle));
    const nearestDistance = Math.min(Math.abs(normalized - nearest.angle), 360 - Math.abs(normalized - nearest.angle));
    return distance < nearestDistance ? item : nearest;
  }).label;
}

export function getPitchLabel(pitch) {
  if (pitch >= 18) return "上";
  if (pitch <= -18) return "下";
  return "";
}

export function getGridShots(mode) {
  if (mode.key === "2x2") {
    return [
      { row: 0, col: 0, yaw: 0, pitch: 0, label: "正面" },
      { row: 0, col: 1, yaw: -90, pitch: 0, label: "右面" },
      { row: 1, col: 0, yaw: 180, pitch: 0, label: "后面" },
      { row: 1, col: 1, yaw: 90, pitch: 0, label: "左面" }
    ];
  }
  const pitchStops = Array.from({ length: mode.rows }, (_, index) => -Math.round(24 - (index / (mode.rows - 1)) * 48));
  return Array.from({ length: mode.rows * mode.cols }, (_, index) => {
    const row = Math.floor(index / mode.cols);
    const col = index % mode.cols;
    const yaw = wrapAngle(-((col * (360 / mode.cols)) - 180 + (180 / mode.cols)));
    const pitch = pitchStops[row];
    const pitchLabel = getPitchLabel(pitch);
    const direction = getDirectionLabel(yaw);
    return { row, col, yaw, pitch, label: pitchLabel ? `${pitchLabel}${direction}` : direction };
  });
}
