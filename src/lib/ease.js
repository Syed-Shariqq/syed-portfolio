function sampleCurveX(t, ax, bx, cx) {
  return ((ax * t + bx) * t + cx) * t;
}

function sampleCurveY(t, ay, by, cy) {
  return ((ay * t + by) * t + cy) * t;
}

function sampleCurveDerivativeX(t, ax, bx, cx) {
  return (3 * ax * t + 2 * bx) * t + cx;
}

export function createCubicBezier(x1, y1, x2, y2) {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;

  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;

  const solveCurveX = (x) => {
    let t = x;
    for (let i = 0; i < 6; i += 1) {
      const err = sampleCurveX(t, ax, bx, cx) - x;
      if (Math.abs(err) < 1e-6) return t;
      const slope = sampleCurveDerivativeX(t, ax, bx, cx);
      if (Math.abs(slope) < 1e-6) break;
      t -= err / slope;
    }
    let lo = 0;
    let hi = 1;
    t = x;
    while (lo < hi) {
      const cur = sampleCurveX(t, ax, bx, cx);
      if (Math.abs(cur - x) < 1e-6) return t;
      if (x > cur) lo = t;
      else hi = t;
      t = (hi - lo) * 0.5 + lo;
    }
    return t;
  };

  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    return sampleCurveY(solveCurveX(x), ay, by, cy);
  };
}

export const easeStrata = createCubicBezier(0.22, 1, 0.36, 1);
