// Draws a drifting contour map. The pointer raises a hill, so the lines bend around it.

const LEVEL_STEP = 0.1; // height between lines
const INDEX_EVERY = 5; // every 5th line is drawn in the accent color
const DRIFT = 0.035; // terrain speed

function hash(x: number, y: number, z: number) {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

function noise(x: number, y: number, z: number) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const u = fade(x - xi), v = fade(y - yi), w = fade(z - zi);
  const plane = (k: number) =>
    mix(
      mix(hash(xi, yi, k), hash(xi + 1, yi, k), u),
      mix(hash(xi, yi + 1, k), hash(xi + 1, yi + 1, k), u),
      v,
    );
  return mix(plane(zi), plane(zi + 1), w);
}

export function startContours(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const styles = getComputedStyle(canvas);
  const lineColor = styles.getPropertyValue('--contour').trim();
  const accent = styles.getPropertyValue('--accent').trim();
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');

  let width = 0, height = 0, cell = 12, cols = 0, rows = 0;
  let field = new Float32Array(0);
  let frame = 0, visible = true;
  const hill = { x: 0, y: 0, tx: 0, ty: 0, size: 0, target: 0 };

  function resize() {
    const box = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = box.width;
    height = box.height;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    cell = width < 700 ? 9 : 13;
    cols = Math.ceil(width / cell) + 1;
    rows = Math.ceil(height / cell) + 1;
    field = new Float32Array(cols * rows);
    draw(performance.now());
  }

  function draw(now: number) {
    const z = (now / 1000) * DRIFT + 4;
    const scale = width < 700 ? 1 / 190 : 1 / 330;
    const radius = Math.max(110, Math.min(width, height) * 0.24);

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = c * cell, y = r * cell;
        let h = noise(x * scale, y * scale, z) * 1.25 + noise(x * scale * 2.3 + 9, y * scale * 2.3, z * 1.4) * 0.35;
        if (hill.size > 0.002) {
          const dx = (x - hill.x) / radius, dy = (y - hill.y) / radius;
          h += hill.size * Math.exp(-(dx * dx + dy * dy));
        }
        field[r * cols + c] = h / LEVEL_STEP;
      }
    }

    const fine = new Path2D(), index = new Path2D();
    for (let r = 0; r < rows - 1; r++) {
      for (let c = 0; c < cols - 1; c++) {
        const i = r * cols + c;
        const a = field[i], b = field[i + 1], d = field[i + cols], e = field[i + cols + 1];
        const lo = Math.ceil(Math.min(a, b, d, e)), hi = Math.floor(Math.max(a, b, d, e));
        for (let level = lo; level <= hi; level++) {
          // Where this height crosses each side of the cell: top, right, bottom, left.
          const x = c * cell, y = r * cell;
          const pts: number[] = [];
          if (a < level !== b < level) pts.push(x + ((level - a) / (b - a)) * cell, y);
          if (b < level !== e < level) pts.push(x + cell, y + ((level - b) / (e - b)) * cell);
          if (d < level !== e < level) pts.push(x + ((level - d) / (e - d)) * cell, y + cell);
          if (a < level !== d < level) pts.push(x, y + ((level - a) / (d - a)) * cell);
          const path = level % INDEX_EVERY === 0 ? index : fine;
          for (let p = 0; p + 3 < pts.length; p += 4) {
            path.moveTo(pts[p], pts[p + 1]);
            path.lineTo(pts[p + 2], pts[p + 3]);
          }
        }
      }
    }

    ctx!.clearRect(0, 0, width, height);
    ctx!.lineCap = 'round';
    ctx!.lineWidth = 1;
    ctx!.strokeStyle = lineColor;
    ctx!.stroke(fine);
    ctx!.lineWidth = 1.5;
    ctx!.strokeStyle = accent;
    ctx!.stroke(index);
  }

  function tick(now: number) {
    hill.x += (hill.tx - hill.x) * 0.09;
    hill.y += (hill.ty - hill.y) * 0.09;
    hill.size += (hill.target - hill.size) * 0.05;
    draw(now);
    frame = requestAnimationFrame(tick);
  }

  function sync() {
    cancelAnimationFrame(frame);
    if (visible && !still.matches && !document.hidden) frame = requestAnimationFrame(tick);
  }

  const area = canvas.parentElement!;
  area.addEventListener('pointermove', (event) => {
    const box = canvas.getBoundingClientRect();
    hill.tx = event.clientX - box.left;
    hill.ty = event.clientY - box.top;
    if (hill.size < 0.01) {
      hill.x = hill.tx;
      hill.y = hill.ty;
    }
    hill.target = 0.75;
  });
  for (const type of ['pointerleave', 'pointercancel']) {
    area.addEventListener(type, () => (hill.target = 0));
  }

  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(canvas);
  document.addEventListener('visibilitychange', sync);
  still.addEventListener('change', sync);
}
