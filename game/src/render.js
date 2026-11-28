// GOBBLE'S GREAT ESCAPE — render: every pixel the game shows.
// One file, one job: draw the world, the characters, the HUD and the menus
// on the canvas. All art is drawn shapes — no images, no emoji art.

import { VIEW, PALETTE, PLAYER } from './config.js';

export const TITLE_BUTTONS = {
  start: { x: 330, y: 400, w: 300, h: 56 },
  help: { x: 330, y: 468, w: 300, h: 40 },
};

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function text(ctx, str, x, y, size, color, align = 'center', bold = true) {
  ctx.fillStyle = color;
  ctx.font = `${bold ? 'bold' : 'normal'} ${size}px Trebuchet MS, Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

export function drawBackground(ctx, stage, time) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  grad.addColorStop(0, stage.sky[0]);
  grad.addColorStop(1, stage.sky[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);

  // Floor: the bottom two-thirds, with a subtle checker of dirt/grass.
  ctx.fillStyle = stage.floor;
  ctx.fillRect(0, 120, VIEW.w, VIEW.h - 120);
  ctx.fillStyle = stage.floorDark;
  for (let y = 140; y < VIEW.h; y += 44) {
    for (let x = ((y / 44) % 2) * 44; x < VIEW.w; x += 88) {
      ctx.fillRect(x, y, 44, 22);
    }
  }
  // Fence line along the top edge.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(0, 8, VIEW.w, 6);
  ctx.fillStyle = PALETTE.wood;
  for (let x = 20; x < VIEW.w; x += 60) ctx.fillRect(x, 0, 10, 22);
}

function drawWall(ctx, w, time) {
  if (w.kind === 'barn') {
    ctx.fillStyle = PALETTE.barnRed;
    ctx.fillRect(w.x, w.y, w.w, w.h);
    ctx.fillStyle = PALETTE.barnDark;
    ctx.fillRect(w.x, w.y + w.h - 12, w.w, 12);
    ctx.strokeStyle = PALETTE.barnDark;
    ctx.lineWidth = 3;
    for (let x = w.x + 25; x < w.x + w.w; x += 25) {
      ctx.beginPath();
      ctx.moveTo(x, w.y);
      ctx.lineTo(x, w.y + w.h);
      ctx.stroke();
    }
    return;
  }
  if (w.kind === 'fence') {
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(w.x, w.y, w.w, 10);
    ctx.fillRect(w.x, w.y + w.h - 10, w.w, 10);
    for (let x = w.x + 6; x < w.x + w.w; x += 28) ctx.fillRect(x, w.y, 8, w.h);
    return;
  }
  if (w.kind === 'crates') {
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(w.x, w.y, w.w, w.h);
    ctx.strokeStyle = PALETTE.woodDark;
    ctx.lineWidth = 3;
    ctx.strokeRect(w.x + 2, w.y + 2, w.w - 4, w.h - 4);
    ctx.beginPath();
    ctx.moveTo(w.x, w.y);
    ctx.lineTo(w.x + w.w, w.y + w.h);
    ctx.moveTo(w.x + w.w, w.y);
    ctx.lineTo(w.x, w.y + w.h);
    ctx.stroke();
    return;
  }
  if (w.kind === 'beam') {
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(w.x, w.y, w.w, w.h);
    return;
  }
  if (w.kind === 'table') {
    ctx.fillStyle = '#b08954';
    rr(ctx, w.x, w.y, w.w, w.h, 8);
    ctx.fill();
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(w.x + 10, w.y + w.h - 8, 14, 26);
    ctx.fillRect(w.x + w.w - 24, w.y + w.h - 8, 14, 26);
    // A pie cooling on the table — the irony is the point.
    ctx.fillStyle = '#d9a05b';
    ellipse(ctx, w.x + w.w / 2, w.y + 26, 34, 12);
    ctx.fillStyle = '#a34d1f';
    ellipse(ctx, w.x + w.w / 2, w.y + 22, 28, 9);
    return;
  }
  if (w.kind === 'counter') {
    ctx.fillStyle = '#7d8a96';
    rr(ctx, w.x, w.y, w.w, w.h, 6);
    ctx.fill();
    ctx.fillStyle = '#5d6b78';
    ctx.fillRect(w.x, w.y, w.w, 10);
    return;
  }
  if (w.kind === 'island') {
    // Kitchen island: a wooden counter with a cutting board — and, crucially,
    // the only line-of-sight cover in the open kitchen, so the turkey can
    // break the farmer's chase by slipping behind it.
    ctx.fillStyle = '#8a5a2b';
    rr(ctx, w.x, w.y, w.w, w.h, 8);
    ctx.fill();
    ctx.fillStyle = '#b08954';
    rr(ctx, w.x + 6, w.y + 6, w.w - 12, 26, 4);
    ctx.fill();
    ctx.fillStyle = '#e8dcc8';
    ctx.fillRect(w.x + 24, w.y + 52, 52, 34);
    ctx.strokeStyle = '#c9b18c';
    ctx.lineWidth = 2;
    ctx.strokeRect(w.x + 24, w.y + 52, 52, 34);
    ctx.fillStyle = '#d64541';
    ellipse(ctx, w.x + 38, w.y + 66, 7, 5);
    ctx.fillStyle = '#7fb069';
    ellipse(ctx, w.x + 62, w.y + 72, 8, 5);
    return;
  }
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(w.x, w.y, w.w, w.h);
}

function drawHideSpot(ctx, s, time) {
  if (s.kind === 'hay') {
    ctx.fillStyle = PALETTE.hayDark;
    ctx.beginPath();
    ctx.moveTo(s.x - s.r, s.y + s.r * 0.7);
    ctx.quadraticCurveTo(s.x, s.y - s.r * 1.4, s.x + s.r, s.y + s.r * 0.7);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.hay;
    ctx.lineWidth = 3;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(s.x + i * 10, s.y - s.r * 0.9);
      ctx.quadraticCurveTo(s.x + i * 12, s.y, s.x + i * 9, s.y + s.r * 0.6);
      ctx.stroke();
    }
  } else {
    // Laundry pile: soft white mound with blue folds.
    ctx.fillStyle = '#f2f0ea';
    ctx.beginPath();
    ctx.moveTo(s.x - s.r, s.y + s.r * 0.6);
    ctx.quadraticCurveTo(s.x, s.y - s.r * 1.1, s.x + s.r, s.y + s.r * 0.6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#7fa8c9';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(s.x - s.r * 0.5, s.y - s.r * 0.3);
    ctx.quadraticCurveTo(s.x, s.y + s.r * 0.2, s.x + s.r * 0.5, s.y - s.r * 0.3);
    ctx.stroke();
  }
}

function drawPickup(ctx, p, time) {
  const bob = Math.sin(time * 3 + p.x) * 3;
  if (p.kind === 'corn') {
    ctx.fillStyle = '#f4d35e';
    ellipse(ctx, p.x, p.y + bob, 9, 13);
    ctx.strokeStyle = '#3f7d2c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(p.x - 8, p.y + bob + 8);
    ctx.quadraticCurveTo(p.x - 14, p.y + bob - 6, p.x - 6, p.y + bob - 12);
    ctx.moveTo(p.x + 8, p.y + bob + 8);
    ctx.quadraticCurveTo(p.x + 14, p.y + bob - 6, p.x + 6, p.y + bob - 12);
    ctx.stroke();
  } else if (p.kind === 'golden') {
    const glow = 0.5 + 0.5 * Math.sin(time * 5);
    ctx.fillStyle = `rgba(255, 215, 0, ${0.25 + glow * 0.3})`;
    ellipse(ctx, p.x, p.y + bob, 20, 20);
    ctx.fillStyle = '#ffd700';
    ellipse(ctx, p.x, p.y + bob, 11, 15);
    ctx.fillStyle = '#fff3a0';
    ellipse(ctx, p.x, p.y + bob - 3, 5, 7);
  } else if (p.kind === 'pie') {
    ctx.fillStyle = '#e8b04b';
    ctx.beginPath();
    ctx.moveTo(p.x - 12, p.y + bob + 8);
    ctx.lineTo(p.x + 12, p.y + bob + 8);
    ctx.lineTo(p.x, p.y + bob - 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#a34d1f';
    ctx.beginPath();
    ctx.moveTo(p.x - 8, p.y + bob + 5);
    ctx.lineTo(p.x + 8, p.y + bob + 5);
    ctx.lineTo(p.x, p.y + bob - 8);
    ctx.closePath();
    ctx.fill();
  } else if (p.kind === 'feather') {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + bob, 6, 14, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c9c9c9';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(p.x - 4, p.y + bob + 12);
    ctx.lineTo(p.x + 4, p.y + bob - 12);
    ctx.stroke();
  }
}

function drawOven(ctx, oven, time) {
  const pulse = 0.6 + 0.4 * Math.sin(time * 4);
  ctx.fillStyle = `rgba(255, 122, 26, ${0.25 * pulse})`;
  ctx.fillRect(oven.x, oven.y - 20, oven.w + 60, oven.h + 40);
  ctx.fillStyle = '#3b3b3b';
  ctx.fillRect(oven.x, oven.y, oven.w, oven.h);
  ctx.fillStyle = `rgba(255, ${120 + Math.floor(80 * pulse)}, 20, 0.95)`;
  rr(ctx, oven.x + 14, oven.y + 30, oven.w - 28, oven.h - 70, 8);
  ctx.fill();
  ctx.fillStyle = '#2b2b2b';
  ctx.fillRect(oven.x + 14, oven.y + oven.h - 28, oven.w - 28, 8);
  text(ctx, 'OVEN', oven.x + oven.w / 2, oven.y + 16, 13, '#ffb27a');
}

function drawStove(ctx, strips, hot, warming, time) {
  for (const s of strips) {
    ctx.fillStyle = hot ? '#ff5a2a' : warming ? '#ff9a4d' : '#9aa5ad';
    ctx.fillRect(s.x, s.y, s.w, s.h);
    ctx.strokeStyle = '#5d6b78';
    ctx.lineWidth = 2;
    for (let x = s.x + 30; x < s.x + s.w; x += 60) {
      ctx.beginPath();
      ctx.moveTo(x, s.y);
      ctx.lineTo(x, s.y + s.h);
      ctx.stroke();
    }
    if (hot) {
      ctx.fillStyle = `rgba(255, 200, 80, ${0.4 + 0.3 * Math.sin(time * 8)})`;
      ctx.fillRect(s.x, s.y, s.w, 6);
    }
  }
}

function drawKnife(ctx, knife, time) {
  if (!knife || knife.mode === 'rest') return;
  if (knife.mode === 'telegraph') {
    // The glint line warns where the blade is about to slide.
    ctx.strokeStyle = 'rgba(255, 60, 40, 0.9)';
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.moveTo(0, knife.y);
    ctx.lineTo(VIEW.w, knife.y);
    ctx.stroke();
    ctx.setLineDash([]);
    const ex = knife.dir === 1 ? 24 : VIEW.w - 24;
    text(ctx, '!', ex, knife.y, 30, '#ff3c28');
    return;
  }
  // The blade, mid-slide, with motion lines.
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 3;
  for (let i = 1; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(knife.x - knife.dir * i * 18, knife.y);
    ctx.lineTo(knife.x - knife.dir * (i * 18 + 10), knife.y);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.knifeSteel;
  ctx.beginPath();
  ctx.moveTo(knife.x, knife.y - 6);
  ctx.lineTo(knife.x + knife.w * knife.dir, knife.y);
  ctx.lineTo(knife.x, knife.y + 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3b2f2f';
  ctx.fillRect(knife.x - knife.dir * 14 - (knife.dir === 1 ? 0 : 0), knife.y - 5, 14, 10);
}

function drawExit(ctx, exit, stageIndex, time) {
  const glow = 0.5 + 0.5 * Math.sin(time * 3);
  ctx.fillStyle = `rgba(126, 231, 135, ${0.35 + glow * 0.3})`;
  ctx.fillRect(exit.x - 6, 0, exit.w + 12, exit.h + 14);
  if (stageIndex === 2) {
    ctx.fillStyle = '#bfe8ff';
    ctx.fillRect(exit.x, 0, exit.w, exit.h);
    ctx.strokeStyle = '#7d8a96';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(exit.x + exit.w / 2, 0);
    ctx.lineTo(exit.x + exit.w / 2, exit.h);
    ctx.moveTo(exit.x, exit.h / 2);
    ctx.lineTo(exit.x + exit.w, exit.h / 2);
    ctx.stroke();
  } else {
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(exit.x, 0, exit.w, exit.h);
    ctx.fillStyle = PALETTE.woodDark;
    for (let x = exit.x + 8; x < exit.x + exit.w; x += 18) ctx.fillRect(x, 0, 5, exit.h);
  }
  text(ctx, exit.label, exit.x + exit.w / 2, exit.h + 16, 11, '#ffffff');
}

function drawTurkey(ctx, t, time) {
  if (t.invuln > 0 && Math.floor(time * 12) % 2 === 0) return; // blink while hurt
  const x = t.x;
  const y = t.y;
  const run = t.vx !== 0 || t.vy !== 0 ? Math.sin(time * 14) * 4 : 0;
  const f = t.facing;

  if (t.hidden) {
    // Only the tail feathers poke out of the haystack.
    ctx.fillStyle = PALETTE.turkeyFeather;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.ellipse(t.hidden.x + i * 9, t.hidden.y - t.hidden.r * 0.7, 5, 13, i * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  // Tail feathers.
  ctx.fillStyle = PALETTE.turkeyFeather;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.ellipse(x - f * 14, y - 12 + i * 6, 12, 5, -f * i * 0.35, 0, Math.PI * 2);
    ctx.fill();
  }
  // Legs.
  ctx.strokeStyle = PALETTE.turkeyBeak;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - 4, y + 10);
  ctx.lineTo(x - 4 + run, y + 16);
  ctx.moveTo(x + 5, y + 10);
  ctx.lineTo(x + 5 - run, y + 16);
  ctx.stroke();
  // Body.
  ctx.fillStyle = PALETTE.turkeyBody;
  ellipse(ctx, x, y, 15, 12);
  ctx.fillStyle = PALETTE.turkeyDark;
  ellipse(ctx, x - f * 4, y + 4, 10, 7);
  // Wing.
  ctx.fillStyle = PALETTE.turkeyFeather;
  ctx.beginPath();
  ctx.ellipse(x - f * 2, y - 1, 8, 6, -0.4 * f, 0, Math.PI * 2);
  ctx.fill();
  // Head.
  ctx.fillStyle = PALETTE.turkeyBody;
  ellipse(ctx, x + f * 12, y - 12, 8, 8);
  // Beak.
  ctx.fillStyle = PALETTE.turkeyBeak;
  ctx.beginPath();
  ctx.moveTo(x + f * 18, y - 13);
  ctx.lineTo(x + f * 26, y - 10);
  ctx.lineTo(x + f * 18, y - 8);
  ctx.closePath();
  ctx.fill();
  // Wattle.
  ctx.fillStyle = PALETTE.turkeyRed;
  ellipse(ctx, x + f * 17, y - 5, 3, 5);
  // Eye.
  ctx.fillStyle = '#ffffff';
  ellipse(ctx, x + f * 14, y - 15, 3, 3);
  ctx.fillStyle = '#111111';
  ellipse(ctx, x + f * 15, y - 15, 1.5, 1.5);

  if (t.dashTime > 0) {
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 2;
    for (let i = 1; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(x - f * (18 + i * 10), y - 6 + i * 5);
      ctx.lineTo(x - f * (28 + i * 10), y - 6 + i * 5);
      ctx.stroke();
    }
  }
}

function drawFarmer(ctx, f, time) {
  const x = f.x;
  const y = f.y;
  const walk = Math.sin(time * 10) * 3;
  // Legs.
  ctx.strokeStyle = PALETTE.farmerPants;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x - 5, y + 8);
  ctx.lineTo(x - 5 + walk, y + 20);
  ctx.moveTo(x + 5, y + 8);
  ctx.lineTo(x + 5 - walk, y + 20);
  ctx.stroke();
  // Body: blue shirt, belly out.
  ctx.fillStyle = PALETTE.farmerShirt;
  ellipse(ctx, x, y, 15, 14);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x - 3, y - 12, 6, 20);
  // Arms.
  ctx.strokeStyle = PALETTE.farmerShirt;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x - 12, y - 4);
  ctx.lineTo(x - 18, y + 6);
  ctx.moveTo(x + 12, y - 4);
  ctx.lineTo(x + 18, y + 4);
  ctx.stroke();
  // Head.
  ctx.fillStyle = '#f2c79b';
  ellipse(ctx, x, y - 20, 10, 10);
  // Straw hat.
  ctx.fillStyle = PALETTE.farmerHat;
  ellipse(ctx, x, y - 28, 15, 5);
  ellipse(ctx, x, y - 31, 8, 6);
  // Mustache.
  ctx.fillStyle = '#5b3a1a';
  ctx.fillRect(x - 6, y - 17, 12, 3);
  // Eyes: angry when chasing.
  ctx.fillStyle = '#111111';
  ellipse(ctx, x - 4, y - 22, 1.6, 1.6);
  ellipse(ctx, x + 4, y - 22, 1.6, 1.6);

  if (f.state === 'chase') {
    text(ctx, '!', x, y - 48, 26, PALETTE.alertRed);
  } else if (f.state === 'search') {
    text(ctx, '?', x, y - 48, 24, '#ffe9b0');
  }
}

function drawDog(ctx, d, time) {
  const x = d.x;
  const y = d.y;
  const wag = Math.sin(time * 12) * 4;
  // Tail.
  ctx.strokeStyle = PALETTE.dogBrown;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - d.facing * 12, y - 4);
  ctx.lineTo(x - d.facing * 18, y - 10 + wag);
  ctx.stroke();
  // Body.
  ctx.fillStyle = PALETTE.dogBrown;
  ellipse(ctx, x, y, 13, 8);
  // Head + ear.
  ellipse(ctx, x + d.facing * 12, y - 5, 7, 6);
  ctx.fillStyle = '#7a4e24';
  ellipse(ctx, x + d.facing * 10, y - 10, 4, 5);
  // Legs.
  ctx.strokeStyle = '#7a4e24';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - 7, y + 6);
  ctx.lineTo(x - 7, y + 12);
  ctx.moveTo(x + 7, y + 6);
  ctx.lineTo(x + 7, y + 12);
  ctx.stroke();
  // Eye.
  ctx.fillStyle = '#111111';
  ellipse(ctx, x + d.facing * 14, y - 6, 1.5, 1.5);
}

function drawHUD(ctx, g) {
  ctx.fillStyle = PALETTE.hudBg;
  ctx.fillRect(0, 0, VIEW.w, 36);
  text(ctx, `SCORE ${String(g.score).padStart(5, '0')}`, 16, 19, 17, PALETTE.hudText, 'left');
  text(ctx, `DIST ${Math.floor(g.distance / 50)}m`, 200, 19, 15, PALETTE.hudText, 'left');
  text(ctx, `${g.world.stage.name}  •  Thanksgiving in ${3 - g.stageIndex} day${3 - g.stageIndex === 1 ? '' : 's'}`, VIEW.w / 2, 19, 15, PALETTE.hudText);
  // Lives as feathers.
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < g.turkey.lives ? '#ffffff' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.ellipse(VIEW.w - 150 + i * 22, 18, 5, 10, 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Dash cooldown bar.
  const cd = Math.max(0, g.turkey.dashCooldown);
  const frac = 1 - cd / PLAYER.dashCooldown;
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(VIEW.w - 84, 12, 68, 10);
  ctx.fillStyle = frac >= 1 ? PALETTE.alertGreen : '#ffd166';
  ctx.fillRect(VIEW.w - 84, 12, 68 * frac, 10);
  text(ctx, 'DASH', VIEW.w - 88, 18, 10, PALETTE.hudText, 'right');
  if (g.turkey.pieTime > 0) text(ctx, 'PIE RUSH!', VIEW.w - 170, 32, 11, '#ffb347', 'right');

  if (g.alert && g.time < g.alert.until) {
    const a = g.alert;
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    const w = ctx.measureText(a.text).width + 40;
    rr(ctx, VIEW.w / 2 - w / 2, 44, w, 34, 8);
    ctx.fill();
    text(ctx, a.text, VIEW.w / 2, 62, 20, a.color);
  }
}

function drawTitle(ctx, g, time) {
  ctx.fillStyle = 'rgba(43, 26, 10, 0.55)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  text(ctx, "GOBBLE'S GREAT ESCAPE", VIEW.w / 2, 96, 44, '#ffe9b0');
  text(ctx, 'Three Days to Thanksgiving', VIEW.w / 2, 138, 20, '#ffb347');
  text(ctx, 'Giblet the turkey has three days to live — unless he runs.', VIEW.w / 2, 168, 15, '#ffffff', 'center', false);
  // Big turkey portrait.
  const fake = { x: VIEW.w / 2, y: 250, r: 14, vx: 0, vy: 0, facing: 1, invuln: 0, dashTime: 0, hidden: null };
  ctx.save();
  ctx.scale(2.6, 2.6);
  ctx.translate(VIEW.w / 2 / 2.6 - VIEW.w / 2, 250 / 2.6 - 250);
  drawTurkey(ctx, fake, time);
  ctx.restore();
  // Farmer peeking from the side.
  const fakeFarmer = { x: 120, y: 250, r: 17, state: 'patrol', facing: 1 };
  drawFarmer(ctx, fakeFarmer, time);
  text(ctx, 'Farmer Bram is coming. The oven is already hot.', VIEW.w / 2, 330, 15, '#ffe9b0', 'center', false);

  const b = TITLE_BUTTONS.start;
  ctx.fillStyle = '#e4572e';
  rr(ctx, b.x, b.y, b.w, b.h, 10);
  ctx.fill();
  text(ctx, '▶  START ESCAPE', VIEW.w / 2, b.y + b.h / 2 + 1, 22, '#ffffff');
  const h = TITLE_BUTTONS.help;
  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  rr(ctx, h.x, h.y, h.w, h.h, 8);
  ctx.fill();
  text(ctx, g.showHelp ? 'HIDE HOW TO PLAY ▲' : 'HOW TO PLAY ▼', VIEW.w / 2, h.y + h.h / 2 + 1, 14, '#ffffff');
  if (g.showHelp) {
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    rr(ctx, 210, 516 - 118, 540, 112, 10);
    ctx.fill();
    text(ctx, 'WASD / Arrows — run    SPACE — dash    E — hide in hay / laundry', VIEW.w / 2, 516 - 92, 13, '#ffffff', 'center', false);
    text(ctx, 'Dodge the farmer, his dog Biscuit, the oven and the carving knife.', VIEW.w / 2, 516 - 68, 13, '#ffffff', 'center', false);
    text(ctx, 'Eat corn for points. Reach the gate, the loft door, then the window.', VIEW.w / 2, 516 - 44, 13, '#ffffff', 'center', false);
    text(ctx, 'P pause    M mute    R restart', VIEW.w / 2, 516 - 20, 13, '#ffe9b0', 'center', false);
  }
}

function drawLevelClear(ctx, g) {
  ctx.fillStyle = 'rgba(43, 26, 10, 0.6)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  text(ctx, 'STAGE CLEAR!', VIEW.w / 2, 200, 40, PALETTE.alertGreen);
  text(ctx, `+${500} stage bonus`, VIEW.w / 2, 250, 20, '#ffffff');
  text(ctx, `Score: ${g.score}`, VIEW.w / 2, 285, 20, '#ffe9b0');
  text(ctx, 'Press ENTER for the next stage', VIEW.w / 2, 340, 17, '#ffffff', 'center', false);
}

function drawGameOver(ctx, g) {
  ctx.fillStyle = 'rgba(60, 10, 5, 0.65)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  text(ctx, 'CAUGHT!', VIEW.w / 2, 190, 48, PALETTE.alertRed);
  text(ctx, 'Farmer Bram serves Giblet for Thanksgiving dinner.', VIEW.w / 2, 240, 16, '#ffffff', 'center', false);
  text(ctx, `Score: ${g.score}   •   Distance: ${Math.floor(g.distance / 50)}m`, VIEW.w / 2, 280, 18, '#ffe9b0');
  text(ctx, 'Press R to try again', VIEW.w / 2, 340, 17, '#ffffff', 'center', false);
}

function drawWin(ctx, g) {
  ctx.fillStyle = 'rgba(20, 50, 20, 0.6)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  text(ctx, 'ESCAPED!', VIEW.w / 2, 180, 52, PALETTE.alertGreen);
  text(ctx, 'Giblet slipped out the kitchen window — free for another year!', VIEW.w / 2, 235, 16, '#ffffff', 'center', false);
  text(ctx, `Final score: ${g.score}   •   Distance: ${Math.floor(g.distance / 50)}m`, VIEW.w / 2, 275, 18, '#ffe9b0');
  text(ctx, `Lives left: ${g.turkey.lives}  (+${g.turkey.lives * 300} bonus)`, VIEW.w / 2, 305, 16, '#ffe9b0');
  text(ctx, 'Press R to play again', VIEW.w / 2, 360, 17, '#ffffff', 'center', false);
}

export function draw(ctx, g, time) {
  const stage = g.world.stage;
  drawBackground(ctx, stage, time);
  for (const w of stage.walls) drawWall(ctx, w, time);
  if (stage.oven) drawOven(ctx, stage.oven, time);
  if (stage.stoveStrips) drawStove(ctx, stage.stoveStrips, g.world.stoveHot(), g.world.stoveWarming(), time);
  drawExit(ctx, stage.exit, g.stageIndex, time);
  for (const s of stage.hideSpots) drawHideSpot(ctx, s, time);
  for (const p of g.world.pickups) {
    if (!p.taken) drawPickup(ctx, p, time);
  }
  drawKnife(ctx, g.world.knife, time);
  drawTurkey(ctx, g.turkey, time);
  drawFarmer(ctx, g.farmer, time);
  drawDog(ctx, g.dog, time);
  drawHUD(ctx, g);
  if (g.state === 'title') drawTitle(ctx, g, time);
  else if (g.state === 'levelclear') drawLevelClear(ctx, g);
  else if (g.state === 'gameover') drawGameOver(ctx, g);
  else if (g.state === 'win') drawWin(ctx, g);
  else if (g.state === 'paused') {
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    text(ctx, 'PAUSED', VIEW.w / 2, 250, 40, '#ffffff');
    text(ctx, 'Press P to resume', VIEW.w / 2, 300, 16, '#ffe9b0', 'center', false);
  }
}
