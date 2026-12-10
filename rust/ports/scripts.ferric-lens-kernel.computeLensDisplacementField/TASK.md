# Port `scripts.ferric-lens-kernel.computeLensDisplacementField` to Rust

You're in a Rust crate (napi-rs) fast-anything generated for this: `D:\code\project\portofolio landing page\.fast\ports\scripts.ferric-lens-kernel.computeLensDisplacementField`.
Write `computeLensDisplacementField` in `src/lib.rs` so it behaves **exactly** like the JavaScript below, and runs fast.
Only edit files in this folder. Don't touch the JavaScript project.

## The original (scripts/ferric-lens-kernel.js:75)

```js
export function computeLensDisplacementField(
  width,
  height,
  radius,
  refractionHeight,
  refractionAmount,
  domeX,
  domeY
) {
  const SMOOTH_CIRCLE_CAP = 0.82;
  const SMOOTH_CIRCLE_NORM = 1 - Math.sqrt(1 - SMOOTH_CIRCLE_CAP * SMOOTH_CIRCLE_CAP);

  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
  const smoothstep = (edge0, edge1, x) => {
    const t = clamp((x - edge0) / (edge1 - edge0 || 1e-6), 0, 1);
    return t * t * (3 - 2 * t);
  };
  const sdRoundedRect = (cx, cy, hx, hy, r) => {
    const ax = Math.abs(cx) - (hx - r);
    const ay = Math.abs(cy) - (hy - r);
    const ox = Math.max(ax, 0);
    const oy = Math.max(ay, 0);
    return Math.hypot(ox, oy) - r + Math.min(Math.max(ax, ay), 0);
  };
  const gradSdRoundedRect = (cx, cy, hx, hy, r) => {
    const ax = Math.abs(cx) - (hx - r);
    const ay = Math.abs(cy) - (hy - r);
    const sx = cx >= 0 ? 1 : -1;
    const sy = cy >= 0 ? 1 : -1;
    if (ax >= 0 || ay >= 0) {
      const ox = Math.max(ax, 0) + 1e-4;
      const oy = Math.max(ay, 0) + 1e-4;
      const len = Math.hypot(ox, oy) || 1;
      return [sx * (ox / len), sy * (oy / len)];
    }
    const band = Math.max(Math.min(hx, hy) * 0.62, 14);
    const w = smoothstep(-band, band, ax - ay);
    const gx = w + 1e-4;
    const gy = 1 - w + 1e-4;
    const len = Math.hypot(gx, gy) || 1;
    return [sx * (gx / len), sy * (gy / len)];
  };
  const smoothCircleMap = (x) => {
    const c = clamp(x, 0, 1) * SMOOTH_CIRCLE_CAP;
    return (1 - Math.sqrt(1 - c * c)) / SMOOTH_CIRCLE_NORM;
  };

  const hx = width * 0.5;
  const hy = height * 0.5;
  const minHalf = Math.min(hx, hy);
  const clampedR = Math.min(radius, minHalf);
  const gradR = Math.min(clampedR * 1.25, minHalf);
  const boxRatio = clamp((minHalf - clampedR) / Math.max(minHalf * 0.35, 1), 0, 1);

  const count = width * height;
  const shiftsX = new Float32Array(count);
  const shiftsY = new Float32Array(count);
  let maxAbs = 1;

  for (let y = 0; y < height; y++) {
    const cy = y + 0.5 - hy;
    const ayNorm = cy / hy;
    for (let x = 0; x < width; x++) {
      const cx = x + 0.5 - hx;
      const axNorm = cx / hx;
      const idx = y * width + x;

      const sd = Math.min(sdRoundedRect(cx, cy, hx, hy, clampedR), 0);
      const distIn = -sd;
      const ellipseR = clamp(Math.hypot(axNorm, ayNorm), 0, 1);
      const u = clamp(distIn / Math.max(minHalf, 1), 0, 1);
      const edgeT = clamp(1 - distIn / Math.max(refractionHeight, 1), 0, 1);

      const s = (1 - u) * (1 - boxRatio * (1 - edgeT)) + ellipseR * (boxRatio * (1 - edgeT));
      const fullSurfaceCurve = Math.sin(s * 1.5707963);
      const rimCurve = smoothCircleMap(edgeT);
      const combinedCurve = fullSurfaceCurve * 0.78 + rimCurve * 0.22;

      const [gbx, gby] = gradSdRoundedRect(cx, cy, hx, hy, gradR);
      const radLen = Math.hypot(axNorm, ayNorm);
      const rdx = radLen > 1e-5 ? axNorm / radLen : 0;
      const rdy = radLen > 1e-5 ? ayNorm / radLen : 0;

      const pWeight = 0.35 * (1 - 0.30 * u);
      let pgx = gbx + rdx * pWeight;
      let pgy = gby + rdy * pWeight;
      const pgLen = Math.hypot(pgx, pgy) || 1;
      pgx /= pgLen;
      pgy /= pgLen;

      const bMix = clamp(0.92 * (1 - edgeT * 0.55), 0, 1);
      let bgx = gbx * (1 - bMix) + rdx * bMix;
      let bgy = gby * (1 - bMix) + rdy * bMix;
      const bgLen = Math.hypot(bgx, bgy) || 1;
      bgx /= bgLen;
      bgy /= bgLen;

      let gx = pgx * (1 - boxRatio) + bgx * boxRatio;
      let gy = pgy * (1 - boxRatio) + bgy * boxRatio;
      const gLen = Math.hypot(gx, gy) || 1;
      gx /= gLen;
      gy /= gLen;

      const pullX = cx * domeX * (0.55 + 0.45 * u);
      const pullY = cy * domeY * (0.50 + 0.50 * u);
      const shiftX = -(pullX + gx * (combinedCurve * refractionAmount));
      const shiftY = -(pullY + gy * (combinedCurve * refractionAmount));

      shiftsX[idx] = shiftX;
      shiftsY[idx] = shiftY;
      const absX = Math.abs(shiftX);
      const absY = Math.abs(shiftY);
      if (absX > maxAbs) maxAbs = absX;
      if (absY > maxAbs) maxAbs = absY;
    }
  }

  const rg = Buffer.allocUnsafe(count * 2);
  const invMax = 127 / maxAbs;
  for (let i = 0; i < count; i++) {
    rg[i * 2] = clamp(Math.round(128 + shiftsX[i] * invMax), 0, 255);
    rg[i * 2 + 1] = clamp(Math.round(128 + shiftsY[i] * invMax), 0, 255);
  }

  const scale = +(maxAbs * 2).toFixed(2);
  return `${scale}|${rg.toString('base64')}`;
}
```

## Real calls

fast-anything recorded 48 real calls (out of 60 while the app ran). A few:

```
computeLensDisplacementField(192, 32, 16, 12, 9.5, 0.032, 0.12)  ->  "21.98|4djf2t3c2t7X4dTj0eXN58nqxezB7rzwt/Gx8qzzpvSj9aP1o/Wi…
computeLensDisplacementField(128, 36, 18, 14, 11, 0.055, 0.15)  ->  "25.46|4drf3Nze2uDX4tXk0ebO6Mvqx+zD7r/wu/K29LH1rPan9qL3n/ie…
computeLensDisplacementField(72, 72, 36, 24, 15, 0.15, 0.15)  ->  "35.55|4d/f4N3h3OLa49jk1uXU59Lo0OnO6svryezH7sTvwvC/8bzyuvO3…
computeLensDisplacementField(40, 160, 20, 14, 11, 0.14, 0.035)  ->  "24.6|4N/d4drj1uXT58/qy+zH7sPwvvK59bT3r/ip+qP8nf2X/ZD+iv6D/…
computeLensDisplacementField(192, 32, 16, 12, 9.5, 0.032, 0.12)  ->  "21.98|4djf2t3c2t7X4dTj0eXN58nqxezB7rzwt/Gx8qzzpvSj9aP1o/Wi…
computeLensDisplacementField(128, 36, 18, 14, 11, 0.055, 0.15)  ->  "25.46|4drf3Nze2uDX4tXk0ebO6Mvqx+zD7r/wu/K29LH1rPan9qL3n/ie…
computeLensDisplacementField(72, 72, 36, 24, 15, 0.15, 0.15)  ->  "35.55|4d/f4N3h3OLa49jk1uXU59Lo0OnO6svryezH7sTvwvC/8bzyuvO3…
computeLensDisplacementField(40, 160, 20, 14, 11, 0.14, 0.035)  ->  "24.6|4N/d4drj1uXT58/qy+zH7sPwvvK59bT3r/ip+qP8nf2X/ZD+iv6D/…
```

12 more recorded calls are held out: verify checks them too and reports a mismatch there without the values.

## Rules

- Same result for every input, edge cases included: empty input, zero, negatives, NaN and infinity, non-ASCII text, very long input. verify tests these too.
- JavaScript strings are UTF-16: `.length`, indexing and `charCodeAt` count UTF-16 code units. Use `s.encode_utf16()` for anything index- or length-based (bytes are fine after checking `is_ascii()`).
- JavaScript numbers are f64. Integer math is exact only up to 2^53; use `f64` unless the values are clearly small integers.
- Numbers must match within 1e-9 of their size (or of the largest value in the same array), and zeros keep their sign: -0 is not 0. Keep the same order of float operations.
- `.sum()` of an empty float iterator is -0.0 in Rust: start float sums with `fold(0.0, |a, x| a + x)`.
- Where JavaScript throws, return `Err(Error::from_reason(...))`.
- Each call crosses from JavaScript into Rust: keep conversions cheap, don't clone big inputs.
- Make it fast: no needless allocation, borrow, `with_capacity`, fast paths for common cases.
- Keep `#[napi(js_name = "computeLensDisplacementField", catch_unwind)]` as it is.
- Note: no TypeScript types, types are inferred from recorded calls.

## Check

Run `cargo check` here. Then fast-anything builds the crate in release mode and replays all 60 recorded calls against it
(`fast-anything verify scripts.ferric-lens-kernel.computeLensDisplacementField`).
