// GOBBLE'S GREAT ESCAPE — turkey: the player, Giblet.
// One file, one job: movement, dash, hiding, damage — no drawing, no DOM,
// so the node autopilot test can drive it directly.

import { PLAYER } from './config.js';

export function createTurkey(x, y) {
  return {
    x, y,
    r: PLAYER.radius,
    vx: 0, vy: 0,
    facing: 1,
    lives: PLAYER.lives,
    invuln: 0,
    dashTime: 0,
    dashCooldown: 0,
    dashDirX: 1, dashDirY: 0,
    hidden: null,
    pieTime: 0,
    stoveExposure: 0,
    // Set by the world when the farmer hears a dash nearby.
    noisyUntil: 0,
  };
}

export function resetTurkey(t, x, y) {
  t.x = x;
  t.y = y;
  t.vx = 0;
  t.vy = 0;
  t.invuln = 1.2;
  t.dashTime = 0;
  t.dashCooldown = 0;
  t.hidden = null;
  t.stoveExposure = 0;
}

// move: {x, y} normalized vector. dash: Space was pressed this frame.
// hidePressed: E was pressed this frame. now: game time in seconds.
export function updateTurkey(t, move, dash, hidePressed, world, dt, now) {
  if (t.invuln > 0) t.invuln -= dt;
  if (t.dashCooldown > 0) t.dashCooldown -= dt;
  if (t.pieTime > 0) t.pieTime -= dt;

  // Hidden in a haystack / laundry pile: only leaving is possible.
  if (t.hidden) {
    if (hidePressed || move.x !== 0 || move.y !== 0) {
      t.hidden = null;
    } else {
      t.vx = 0;
      t.vy = 0;
      return;
    }
  }

  // Try to hide when the player asks for it near a spot.
  if (hidePressed) {
    const spot = world.nearHideSpot(t.x, t.y);
    if (spot) {
      t.hidden = spot;
      t.x = spot.x;
      t.y = spot.y;
      t.vx = 0;
      t.vy = 0;
      return;
    }
  }

  // Dash: a short burst in the current move direction (or facing).
  // While the pie rush is active the dash cools down twice as fast — the
  // sugar rush makes the turkey snappier, not just faster.
  if (dash && t.dashCooldown <= 0 && t.dashTime <= 0) {
    const dx = move.x !== 0 || move.y !== 0 ? move.x : t.facing;
    const dy = move.x !== 0 || move.y !== 0 ? move.y : 0;
    const len = Math.hypot(dx, dy) || 1;
    t.dashDirX = dx / len;
    t.dashDirY = dy / len;
    t.dashTime = PLAYER.dashTime;
    t.dashCooldown = PLAYER.dashCooldown * (t.pieTime > 0 ? 0.5 : 1);
    t.noisyUntil = now + 0.6;
  }

  let speed = PLAYER.walkSpeed * (t.pieTime > 0 ? 1.35 : 1);
  if (t.dashTime > 0) {
    t.dashTime -= dt;
    t.vx = t.dashDirX * PLAYER.dashSpeed;
    t.vy = t.dashDirY * PLAYER.dashSpeed;
  } else {
    t.vx = move.x * speed;
    t.vy = move.y * speed;
  }
  if (move.x !== 0) t.facing = move.x > 0 ? 1 : -1;

  world.moveWithCollision(t, t.vx * dt, t.vy * dt);
}

export function damageTurkey(t, world) {
  if (t.invuln > 0) return false;
  t.lives -= 1;
  t.invuln = PLAYER.invulnTime;
  t.hidden = null;
  t.stoveExposure = 0;
  const [sx, sy] = world.stage.turkeyStart;
  t.x = sx;
  t.y = sy;
  t.vx = 0;
  t.vy = 0;
  return true;
}

export function isDashing(t) {
  return t.dashTime > 0;
}
