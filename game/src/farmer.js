// GOBBLE'S GREAT ESCAPE — farmer: Farmer Bram and his dog Biscuit.
// One file, one job: the chase AI. The farmer patrols, chases what he sees,
// searches where he last saw the turkey, and checks haystacks; the dog
// patrols fast and barks the turkey's position to the farmer.

import { FARMER, DOG } from './config.js';

export function createFarmer(x, y, patrol) {
  return {
    x, y,
    r: FARMER.radius,
    state: 'patrol',
    patrol,
    patrolIndex: 0,
    lastSeen: null,
    lastSeenTime: -99,
    searchTimer: 0,
    chaseTimer: 0,
    checkSpot: null,
    facing: 1,
    speed: 0,
  };
}

export function createDog(x, y, patrol) {
  return {
    x, y,
    r: DOG.radius,
    patrol,
    patrolIndex: 0,
    barkCooldown: 0,
    facing: 1,
  };
}

function dist(ax, ay, bx, by) {
  return Math.hypot(ax - bx, ay - by);
}

function moveToward(e, tx, ty, speed, dt, world) {
  const d = Math.hypot(tx - e.x, ty - e.y);
  if (d < 3) return true;
  // Wall-aware steering: route around crates and fences instead of pushing
  // into them forever (a straight line into a wall corner used to wedge the
  // farmer in place for the whole game). The detour side persists across
  // frames so the walker commits to one side of an obstacle.
  const dir = world.seekDir(e.x, e.y, e.r, tx, ty, e._detourSign || 0);
  if (!dir) return false;
  e._detourSign = dir.detourSign || 0;
  const step = Math.min(d, speed * dt);
  e.x += dir.x * step;
  e.y += dir.y * step;
  if (Math.abs(dir.x) > 0.01) e.facing = dir.x > 0 ? 1 : -1;
  e.speed = speed;
  return d <= speed * dt + 3;
}

export function updateFarmer(f, turkey, world, dt, now, stageIndex) {
  const d = dist(f.x, f.y, turkey.x, turkey.y);
  const canSee = !turkey.hidden && d < FARMER.sightRadius[stageIndex] && world.lineOfSight(f.x, f.y, turkey.x, turkey.y);
  const heardDash = turkey.noisyUntil > now && d < FARMER.hearRadius;

  if (canSee || heardDash) {
    f.lastSeen = { x: turkey.x, y: turkey.y };
    f.lastSeenTime = now;
    if (f.state !== 'chase') {
      f.state = 'chase';
      f.chaseTimer = 0;
    }
  }

  if (f.state === 'chase') {
    f.chaseTimer += dt;
    // Give up: a chase that drags on ends with the farmer searching the
    // last seen spot, not with the turkey cornered forever.
    if (f.chaseTimer > FARMER.chaseMaxTime) {
      f.state = 'search';
      f.searchTimer = FARMER.searchTime;
      f.checkSpot = null;
      return;
    }
    // Interception: aim slightly ahead of the turkey, so he corners it.
    // The lead is short (0.15s): enough to cut a corner, not enough to
    // hard-intercept a turkey that jukes — a perfect interceptor made every
    // straight-line escape hopeless.
    const tx = turkey.x + turkey.vx * 0.15;
    const ty = turkey.y + turkey.vy * 0.15;
    moveToward(f, tx, ty, FARMER.chaseSpeed[stageIndex], dt, world);
    if (!canSee && !heardDash && now - f.lastSeenTime > 1.2) {
      f.state = 'search';
      f.searchTimer = FARMER.searchTime;
      f.checkSpot = null;
    }
    return;
  }

  if (f.state === 'search') {
    if (f.lastSeen) {
      const arrived = moveToward(f, f.lastSeen.x, f.lastSeen.y, FARMER.searchSpeed[stageIndex], dt, world);
      if (arrived && !f.checkSpot) {
        // He checks the nearest hide spot: a hidden turkey gets found.
        const spot = world.nearestHideSpot(f.x, f.y, 170);
        if (spot && turkey.hidden === spot) {
          turkey.hidden = null;
          f.lastSeen = { x: turkey.x, y: turkey.y };
          f.lastSeenTime = now;
          f.state = 'chase';
          return;
        }
        f.checkSpot = spot || true;
      }
    }
    f.searchTimer -= dt;
    if (f.searchTimer <= 0) {
      f.state = 'patrol';
      f.lastSeen = null;
    }
    return;
  }

  // Patrol: walk the waypoints.
  const wp = f.patrol[f.patrolIndex];
  const arrived = moveToward(f, wp[0], wp[1], FARMER.patrolSpeed[stageIndex], dt, world);
  if (arrived) f.patrolIndex = (f.patrolIndex + 1) % f.patrol.length;
}

// Returns 'bark' when the dog just barked, 'sniff' when it sniffed out a
// hidden turkey, or null. The caller plays the sound and alerts the farmer.
// `now` is the game clock: the farmer's lastSeenTime is stamped with it so a
// fresh bark never looks stale to the chase logic.
export function updateDog(dog, turkey, farmer, world, dt, stageIndex, now) {
  if (dog.barkCooldown > 0) dog.barkCooldown -= dt;
  const d = dist(dog.x, dog.y, turkey.x, turkey.y);

  if (!turkey.hidden && d < DOG.barkRadius && dog.barkCooldown <= 0) {
    dog.barkCooldown = 2.0;
    farmer.lastSeen = { x: turkey.x, y: turkey.y };
    farmer.lastSeenTime = now;
    if (farmer.state === 'patrol') {
      farmer.state = 'search';
      farmer.searchTimer = FARMER.searchTime;
      farmer.checkSpot = null;
    }
    return 'bark';
  }
  if (turkey.hidden && d < DOG.sniffRadius && dog.barkCooldown <= 0) {
    dog.barkCooldown = 2.0;
    turkey.hidden = null;
    farmer.lastSeen = { x: turkey.x, y: turkey.y };
    farmer.lastSeenTime = now;
    farmer.state = 'chase';
    return 'sniff';
  }

  const wp = dog.patrol[dog.patrolIndex];
  const arrived = moveToward(dog, wp[0], wp[1], DOG.patrolSpeed[stageIndex], dt, world);
  if (arrived) dog.patrolIndex = (dog.patrolIndex + 1) % dog.patrol.length;
  return null;
}
