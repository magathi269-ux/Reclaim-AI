// Coarse-to-fine template search with zero-mean normalized RGB correlation.
// Only compare the central disk to accommodate circular profile crops.
function search(a, b) {
  let best = { v: 0 };
  function test(x, y, w, h, sx, sy, sw, sh, n) {
    let sum = 0,
      ref = 0,
      ss = 0,
      rr = 0,
      sr = 0,
      count = 0,
      error = 0;
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++) {
        const u = (i + 0.5) / n,
          v = (j + 0.5) / n;
        if ((u - 0.5) ** 2 + (v - 0.5) ** 2 > 0.23) continue;
        const l =
          4 * (Math.floor(sx + sw * u) + a.width * Math.floor(sy + sh * v));
        const r = 4 * (Math.floor(x + w * u) + b.width * Math.floor(y + h * v));
        for (let k = 0; k < 3; k++) {
          const A = a.data[l + k],
            B = b.data[r + k];
          sum += A;
          ref += B;
          ss += A * A;
          rr += B * B;
          sr += A * B;
          error += Math.abs(A - B);
          count++;
        }
      }
    const va = ss - (sum * sum) / count,
      vb = rr - (ref * ref) / count;
    if (Math.min(va, vb) < 160 * count) return 0;
    return (
      (sr - (sum * ref) / count) / Math.sqrt(va * vb) - error / count / 350
    );
  }
  const side = Math.min(a.width, a.height);
  if (side < 36) return null;
  for (const [sw, sh] of [
    [a.width, a.height],
    [side, side],
    [side * 0.8, side * 0.8],
    [side * 0.6, side * 0.6],
  ]) {
    const sx = (a.width - sw) / 2,
      sy = (a.height - sh) / 2;
    for (let w = Math.min(b.width, (b.height * sw) / sh); w >= 36; w *= 0.9) {
      const h = (w * sh) / sw,
        step = Math.max(4, Math.min(w, h) / 10);
      if (h < 36) break;
      for (let y = 0; y <= b.height - h; y += step)
        for (let x = 0; x <= b.width - w; x += step) {
          const v = test(x, y, w, h, sx, sy, sw, sh, 7);
          if (v > best.v) best = { v, x, y, w, h, sx, sy, sw, sh };
        }
    }
  }
  if (best.v < 0.58) return null;
  for (const n of [14, 28]) {
    const prev = best,
      { sw, sh, sx, sy } = prev;
    best = { v: 0 };
    for (let i = -4; i <= 4; i++)
      for (let j = -4; j <= 4; j++)
        for (let k = -3; k <= 3; k++) {
          const w = prev.w * (1 + (k * 0.3) / n),
            h = (w * sh) / sw,
            x = prev.x + (i * prev.w * 0.35) / n,
            y = prev.y + (j * prev.h * 0.35) / n;
          if (
            x < 0 ||
            y < 0 ||
            x + w > b.width + 0.01 ||
            y + h > b.height + 0.01
          )
            continue;
          const v = test(x, y, w, h, sx, sy, sw, sh, n);
          if (v > best.v) best = { v, x, y, w, h, sx, sy, sw, sh };
        }
    if (best.v < 0.65) return null;
  }
  return best.v > 0.86 ? best : null;
}
self.onmessage = (e) => self.postMessage(search(...e.data));
