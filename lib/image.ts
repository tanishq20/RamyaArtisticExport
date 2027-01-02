// Shrinks a photo in the browser before upload
export async function toJpeg(file: File) {
  const bm = await createImageBitmap(file), k = Math.min(1, 1200 / Math.max(bm.width, bm.height)), c = document.createElement("canvas");
  c.width = bm.width * k; c.height = bm.height * k;
  const x = c.getContext("2d")!; x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(bm, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", 0.82);
}
