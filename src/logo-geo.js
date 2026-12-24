// The InteractUp mark as filled polygons (SVG units, y down), built from the same
// geometry as public/mark.svg. Used by the 3D hero so the 3D logo matches the flat logo exactly.

export const COLORS = { navy: '#1F3885', blue: '#2563EB', orange: '#F26B35' };

const rad = (d) => (d * Math.PI) / 180;

function arcPts(cx, cy, r, a1, a2, n = 72) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const a = rad(a1 + ((a2 - a1) * i) / n);
    pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  return pts;
}

function cubicPts(p0, p1, p2, p3, n = 40, skipFirst = false) {
  const pts = [];
  for (let i = skipFirst ? 1 : 0; i <= n; i++) {
    const t = i / n, u = 1 - t;
    pts.push([
      u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
      u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
    ]);
  }
  return pts;
}

function quadPts(p0, p1, p2, n = 16, skipFirst = true) {
  const pts = [];
  for (let i = skipFirst ? 1 : 0; i <= n; i++) {
    const t = i / n, u = 1 - t;
    pts.push([u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]]);
  }
  return pts;
}

// Turn a centre-line into a closed outline of width w.
function stroke(line, w) {
  const left = [], right = [];
  for (let i = 0; i < line.length; i++) {
    const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)];
    let dx = b[0] - a[0], dy = b[1] - a[1];
    const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    left.push([line[i][0] - dy * (w / 2), line[i][1] + dx * (w / 2)]);
    right.push([line[i][0] + dy * (w / 2), line[i][1] - dx * (w / 2)]);
  }
  return left.concat(right.reverse());
}

export function logoParts() {
  const leftArc = arcPts(196, 308, 120, -80, -380, 120);
  const end = leftArc.at(-1);
  const leftLine = leftArc.concat(cubicPts(end, [316, 262], [300, 196], [264, 150], 30, true));
  const p = (a, b, c) => [a, b, c];
  const star = [[264, 10], ...quadPts([264, 10], [268, 36], [294, 40]), ...quadPts([294, 40], [268, 44], [264, 70]),
    ...quadPts([264, 70], [260, 44], [234, 40]), ...quadPts([234, 40], [260, 36], [264, 10])];
  star.pop();
  const flame = [...cubicPts([266, 216], [316, 264], [306, 354], [226, 406], 40), ...cubicPts([226, 406], [242, 352], [250, 284], [266, 216], 40, true)];
  flame.pop();
  return [
    { id: 'rightRing', color: 'blue', z: 0, pts: stroke(arcPts(330, 308, 108, -118, 122, 110), 36) },
    { id: 'rightTail', color: 'blue', z: 0, pts: p([365, 414], [441, 456], [422, 372]) },
    { id: 'leftRing', color: 'navy', z: 1, pts: stroke(leftLine, 36) },
    { id: 'leftTail', color: 'navy', z: 1, pts: p([157, 427], [76, 468], [94, 380]) },
    { id: 'flame', color: 'orange', z: 2, pts: flame },
    { id: 'stem', color: 'navy', z: 3, pts: stroke(cubicPts([216, 414], [170, 330], [254, 250], [264, 148], 50), 32) },
    { id: 'head', color: 'navy', z: 3, pts: p([264, 84], [304, 152], [224, 152]) },
    { id: 'star', color: 'orange', z: 3, pts: star },
  ];
}
