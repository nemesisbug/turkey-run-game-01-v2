// GOBBLE'S GREAT ESCAPE — world: one stage's walls, pickups and hazards.
// One file, one job: build a stage from config, answer collision and
// line-of-sight questions, and run the oven, knife and stove hazards.

import { VIEW } from './config.js';

function circleHitsRect(cx, cy, r, rect) {
  const nx = Math.max(rect.x, Math.min(cx, rect.x + rect.w));
  const ny = Math.max(rect.y, Math.min(cy, rect.y + rect.h));
  const dx = cx - nx;
  const dy = cy - ny;
  return dx * dx + dy * dy < r * r;
}

export function buildWorld(stage, stageIndex) {
  const world = {
    stage,
    stageIndex,
    time: 0,
    pickups: [],
    knife: null,
    knifePhase: 0,
    stovePhase: 0,
    score: 0,
  };

  for (const [x, y] of stage.corn) {
    world.pickups.push({ kind: 'corn', x, y, taken: false });
  }
  for (const [x, y] of stage.goldenCorn) {
    world.pickups.push({ kind: 'golden', x, y, taken: false });
  }
  if (stage.pie) world.pickups.push({ kind: 'pie', x: stage.pie[0], y: stage.pie[1], taken: false });
  if (stage.feather) world.pickups.push({ kind: 'feather', x: stage.feather[0], y: stage.feather[1], taken: false });

  // Kitchen only: one carving knife slides across two lanes, alternating.
  if (stage.knifeLanes) {
    world.knife = { lane: 0, x: -80, y: stage.knifeLanes[0], w: 66, h: 12, dir: 1, mode: 'rest', timer: 1.2 };
  }

  world.collidesCircle = (x, y, r) => {
    if (x - r < 8 || x + r > VIEW.w - 8 || y - r < 8 || y + r > VIEW.h - 8) return true;
    for (const w of stage.walls) {
      if (circleHitsRect(x, y, r, w)) return true;
    }
    return false;
  };

  world.moveWithCollision = (e, dx, dy) => {
    const nx = e.x + dx;
    if (!world.collidesCircle(nx, e.y, e.r)) e.x = nx;
    const ny = e.y + dy;
    if (!world.collidesCircle(e.x, ny, e.r)) e.y = ny;
    e.x = Math.max(8 + e.r, Math.min(VIEW.w - 8 - e.r, e.x));
    e.y = Math.max(8 + e.r, Math.min(VIEW.h - 8 - e.r, e.y));
  };

  world.lineOfSight = (x1, y1, x2, y2) => {
    const steps = 24;
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const px = x1 + (x2 - x1) * t;
      const py = y1 + (y2 - y1) * t;
      for (const w of stage.walls) {
        if (px >= w.x && px <= w.x + w.w && py >= w.y && py <= w.y + w.h) return false;
      }
    }
    return true;
  };

  world.nearHideSpot = (x, y) => {
    for (const s of stage.hideSpots) {
      if (Math.hypot(x - s.x, y - s.y) < s.r + 14) return s;
    }
    return null;
  };

  world.nearestHideSpot = (x, y, maxDist) => {
    let best = null;
    let bestD = maxDist;
    for (const s of stage.hideSpots) {
      const d = Math.hypot(x - s.x, y - s.y);
      if (d < bestD) {
        bestD = d;
        best = s;
      }
    }
    return best;
  };

  // Returns 'oven' | 'knife' | 'stove' when the turkey touches a hazard.
  world.hazardAt = (t) => {
    if (stage.oven && circleHitsRect(t.x, t.y, t.r - 2, stage.oven)) return 'oven';
    if (world.knife && world.knife.mode === 'slide') {
      const k = world.knife;
      if (circleHitsRect(t.x, t.y, t.r - 2, { x: k.x, y: k.y - k.h / 2, w: k.w, h: k.h })) return 'knife';
    }
    if (stage.stoveStrips && world.stoveHot()) {
      for (const s of stage.stoveStrips) {
        if (circleHitsRect(t.x, t.y, t.r - 2, s)) return 'stove';
      }
    }
    return null;
  };

  // Stove cycle: 4s total — 2s cool, 0.5s warming, 1.5s hot.
  world.stoveHot = () => {
    const phase = world.stovePhase % 4;
    return phase >= 2.5;
  };

  world.stoveWarming = () => {
    const phase = world.stovePhase % 4;
    return phase >= 2 && phase < 2.5;
  };

  world.exitReached = (t) => {
    const e = stage.exit;
    return t.y - t.r <= e.h + 4 && t.x > e.x && t.x < e.x + e.w;
  };

  // Greedy steering: a normalized step direction toward (tx, ty) that does
  // not run into a wall. Tries the direct line first, then rotations around
  // it, and keeps the step that most reduces the distance to the target.
  // The farmer and the dog use it so they route around crates and fences
  // instead of pushing into a wall forever; null means already there.
  // `preferSign` breaks the tie when the way is blocked head-on: without it
  // the left and right detours score identically and the walker oscillates
  // in place forever (the dog wedged against the kitchen island). Callers
  // keep the returned `detourSign` and pass it back next step so the walker
  // commits to one side until the direct line opens again.
  world.seekDir = (x, y, r, tx, ty, preferSign = 0) => {
    const dx = tx - x;
    const dy = ty - y;
    const d = Math.hypot(dx, dy);
    if (d < 3) return null;
    const base = Math.atan2(dy, dx);
    const offsets = [0, 0.45, -0.45, 0.9, -0.9, 1.4, -1.4, 2.0, -2.0, Math.PI];
    let best = null;
    let bestScore = Infinity;
    for (const off of offsets) {
      const a = base + off;
      const step = Math.min(d, 6);
      const nx = x + Math.cos(a) * step;
      const ny = y + Math.sin(a) * step;
      if (world.collidesCircle(nx, ny, r)) continue;
      const nd = Math.hypot(tx - nx, ty - ny);
      let score = nd + Math.abs(off) * 10;
      if (preferSign !== 0 && off !== 0 && Math.sign(off) !== preferSign) score += 15;
      if (score < bestScore) {
        bestScore = score;
        best = { x: Math.cos(a), y: Math.sin(a), detourSign: off === 0 ? 0 : Math.sign(off) };
      }
    }
    return best;
  };

  world.update = (dt) => {
    world.time += dt;
    world.stovePhase += dt;
    if (!world.knife) return;
    const k = world.knife;
    const lanes = stage.knifeLanes;
    k.timer -= dt;
    if (k.mode === 'rest' && k.timer <= 0) {
      k.mode = 'telegraph';
      k.timer = 1.0;
      k.y = lanes[k.lane];
      k.dir = k.lane % 2 === 0 ? 1 : -1;
      k.x = k.dir === 1 ? -k.w - 10 : VIEW.w + 10;
    } else if (k.mode === 'telegraph' && k.timer <= 0) {
      k.mode = 'slide';
      k.timer = 1.0;
    } else if (k.mode === 'slide') {
      k.x += k.dir * 620 * dt;
      if (k.timer <= 0 || k.x < -100 || k.x > VIEW.w + 40) {
        k.mode = 'rest';
        k.timer = 1.6;
        k.lane = (k.lane + 1) % lanes.length;
      }
    }
  };

  return world;
}
