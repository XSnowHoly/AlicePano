export function createPanoramaFileUrl(filePath) {
  return `alice-panorama://file/${encodeURIComponent(filePath)}`;
}

export function parsePanoramaFileUrl(url) {
  const parsed = new URL(url);
  if (parsed.protocol !== "alice-panorama:" || parsed.hostname !== "file") {
    throw new Error("无效的全景图片地址。");
  }
  return decodeURIComponent(parsed.pathname.replace(/^\//, ""));
}
