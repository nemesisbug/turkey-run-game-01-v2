// GOBBLE'S GREAT ESCAPE — main: the game loop and state machine.
// One file, one job: own the game object, wire input to the turkey, run
// the farmer, the dog and the hazards, and hand every frame to the renderer.

import { VIEW, STAGES, PICKUP } from './config.js';
import { buildWorld } from './world.js';
import { createTurkey, updateTurkey, damageTurkey } from './turkey.js';
import { createFarmer, createDog, updateFarmer, updateDog } from './farmer.js';
import {
  unlockAudio, setMuted, isMuted,
  sfxGobble, sfxPickup, sfxGolden, sfxDash, sfxSpotted,
  sfxBark, sfxCaught, sfxWin, sfxClick, sfxKnife, sfxHide,
} from './audio.js';
import {
  attachInput, isDown, wasPressed, moveVector, mouseState, endFrame, clearAllKeys,
} from './input.js';
import { draw, TITLE_BUTTONS } from './render.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const g = {
  state: 'title',
  stageIndex: 0,
  world: null,
  turkey: null,
  farmer: null,
  dog: null,
  score: 0,
  distance: 0,
  time: 0,
  alert: null,
  showHelp: false,
  shotMode: false,
  shotTime: 0,
  autoplay: false,
  result: null,
};

function setAlert(text, color, dur = 1.6) {
  g.alert = { text, color, until: g.time + dur };
}

function startStage(i) {
  g.stageIndex = i;
  g.world = buildWorld(STAGES[i], i);
  const [tx, ty] = STAGES[i].turkeyStart;
  g.turkey = createTurkey(tx, ty);
  // Keep lives and score across stages; fresh turkey otherwise.
  if (g._lives !== undefined) g.turkey.lives = g._lives;
  const [fx, fy] = STAGES[i].farmerStart;
  g.farmer = createFarmer(fx, fy, STAGES[i].farmerPatrol);
  const [dx, dy] = STAGES[i].dogStart;
  g.dog = createDog(dx, dy, STAGES[i].dogPatrol);
  // Fresh autopilot state per stage: a stale route index or detour side
  // from the last stage would steer the turkey wrong from the first frame.
  g._routeIdx = 0;
  g._detourSign = 0;
  g.state = 'play';
}

function startGame() {
  g.score = 0;
  g.distance = 0;
  g._lives = 3;
  clearAllKeys();
  startStage(0);
  sfxGobble();
}

function toTitle() {
  g.state = 'title';
  g.showHelp = false;
  clearAllKeys();
  startStage(0);
  g.state = 'title';
}

function collectPickups() {
  const t = g.turkey;
  for (const p of g.world.pickups) {
    if (p.taken) continue;
    if (Math.hypot(t.x - p.x, t.y - p.y) < t.r + 14) {
      p.taken = true;
      if (p.kind === 'corn') {
        g.score += PICKUP.cornScore;
        sfxPickup();
      } else if (p.kind === 'golden') {
        g.score += PICKUP.goldenScore;
        sfxGolden();
        setAlert('GOLDEN CORN! +200', '#ffd700', 1.2);
      } else if (p.kind === 'pie') {
        t.pieTime = PICKUP.pieBoostTime;
        sfxPickup();
        setAlert('PIE RUSH! Faster!', '#ffb347', 1.4);
      } else if (p.kind === 'feather') {
        if (t.lives < 3) t.lives += 1;
        g.score += 100;
        sfxGolden();
        setAlert('+1 FEATHER (life)', '#ffffff', 1.4);
      }
    }
  }
}

function hurtTurkey(cause) {
  const t = g.turkey;
  if (t.invuln > 0) return;
  const lost = damageTurkey(t, g.world);
  if (!lost) return;
  g._lives = t.lives;
  g.farmer.state = 'patrol';
  g.farmer.lastSeen = null;
  sfxCaught();
  if (t.lives <= 0) {
    g.state = 'gameover';
    finish('caught');
  } else if (cause === 'oven') {
    setAlert('THE OVEN BURNS!', '#ff4d3d', 1.6);
  } else if (cause === 'knife') {
    setAlert('THE KNIFE GOT YOU!', '#ff4d3d', 1.6);
  } else if (cause === 'stove') {
    setAlert('HOT STOVE!', '#ff4d3d', 1.6);
  } else {
    setAlert('CAUGHT!', '#ff4d3d', 1.6);
  }
}

function finish(result) {
  g.result = result;
  document.title = `RESULT ${result} score=${g.score} dist=${Math.floor(g.distance / 50)}m`;
  console.log(`GAME_RESULT ${result} score=${g.score} dist=${Math.floor(g.distance / 50)}m`);
}

function autopilot(dt) {
  // A simple bot: run for the exit with wall-aware steering, flee + dash
  // when the farmer closes in, hide when cornered, and wait out the knife.
  // The barn stage routes around the left side of the crates, the way a
  // player would, instead of beelining into the middle.
  const ROUTES = { 0: [], 1: [[250, 380], [250, 120]], 2: [] };
  const t = g.turkey;
  const f = g.farmer;
  if (t.hidden) {
    const fd = Math.hypot(f.x - t.x, f.y - t.y);
    if (f.state === 'patrol' || fd > 220) return { move: { x: 0, y: -1 }, dash: false, hide: false };
    return { move: { x: 0, y: 0 }, dash: false, hide: false };
  }
  const exit = g.world.stage.exit;
  const ex = exit.x + exit.w / 2;
  // Stove escape first: never stand on a strip that is hot or warming —
  // step straight off it before the 0.5s exposure burns a life.
  if ((g.world.stoveHot() || g.world.stoveWarming()) && g.world.stage.stoveStrips) {
    for (const strip of g.world.stage.stoveStrips) {
      if (t.x > strip.x - 10 && t.x < strip.x + strip.w + 10 && t.y > strip.y - 20 && t.y < strip.y + strip.h + 20) {
        const dirY = (t.y - strip.y) < (strip.y + strip.h - t.y) ? -1 : 1;
        return { move: { x: 0, y: dirY }, dash: false, hide: false };
      }
    }
  }
  const k = g.world.knife;
  if (k && (k.mode === 'telegraph' || k.mode === 'slide') && Math.abs(t.y - k.y) < 70) {
    return { move: { x: Math.sign(ex - t.x) * 0.4, y: 0 }, dash: false, hide: false };
  }
  // Patience: don't walk into the farmer. If he is patrolling close by and
  // roughly between the turkey and the exit, hold still (or drift to the
  // nearest hide spot) until he moves on — charging at him is how the
  // turkey gets cornered against the top wall.
  const toExitX = ex - t.x;
  const toExitY = 20 - t.y;
  const toExitLen = Math.hypot(toExitX, toExitY) || 1;
  const fd2 = Math.hypot(f.x - t.x, f.y - t.y);
  const farmerBetween =
    ((f.x - t.x) * toExitX + (f.y - t.y) * toExitY) / ((fd2 || 1) * toExitLen) > 0.6;
  if (f.state === 'patrol' && fd2 < 260 && farmerBetween) {
    const spot = g.world.nearestHideSpot(t.x, t.y, 130);
    if (spot) {
      const sd = g.world.seekDir(t.x, t.y, t.r, spot.x, spot.y, g._detourSign || 0);
      if (sd) {
        g._detourSign = sd.detourSign || 0;
        return { move: { x: sd.x, y: sd.y }, dash: false, hide: false };
      }
    }
    return { move: { x: 0, y: 0 }, dash: false, hide: false };
  }
  // Follow the route, then the exit.
  let tx = ex;
  let ty = 20;
  const route = ROUTES[g.stageIndex];
  if (g._routeIdx === undefined) g._routeIdx = 0;
  if (g._routeIdx < route.length) {
    tx = route[g._routeIdx][0];
    ty = route[g._routeIdx][1];
    if (Math.hypot(t.x - tx, t.y - ty) < 30) g._routeIdx++;
  }
  let dir = g.world.seekDir(t.x, t.y, t.r, tx, ty, g._detourSign || 0);
  if (!dir) dir = { x: 0, y: -1, detourSign: 0 };
  g._detourSign = dir.detourSign || 0;
  let mx = dir.x;
  let my = dir.y;
  const fd = Math.hypot(f.x - t.x, f.y - t.y);
  let dash = false;
  if (f.state === 'chase' && fd < 200) {
    // Retreat, don't push: while the farmer is chasing, the exit is a trap —
    // pushing toward it pins the turkey against the top wall. Run away from
    // the farmer toward open ground (a dynamic point, so the turkey never
    // stands still against a wall), dash to break contact, and let the
    // farmer's 4-second chase give up. Then re-approach the exit.
    const fx = (t.x - f.x) / (fd || 1);
    const fy = (t.y - f.y) / (fd || 1);
    const rx = Math.max(60, Math.min(900, t.x + fx * 220));
    const ry = Math.max(60, Math.min(500, t.y + fy * 220));
    const rdir = g.world.seekDir(t.x, t.y, t.r, rx, ry, g._detourSign || 0);
    if (rdir) {
      g._detourSign = rdir.detourSign || 0;
      mx = rdir.x;
      my = rdir.y;
    } else {
      mx = fx;
      my = fy;
    }
    // Juke: weave side to side while retreating, so the farmer's
    // interception (he aims ahead of the turkey) keeps missing.
    const perp = Math.sin(g.time * 6) > 0 ? 1 : -1;
    mx += -fy * perp * 0.6;
    my += fx * perp * 0.6;
    if (fd < 130 && t.dashCooldown <= 0) dash = true;
    const len = Math.hypot(mx, my) || 1;
    return { move: { x: mx / len, y: my / len }, dash, hide: false };
  }
  // Hide while the farmer is searching (he lost the turkey): duck into a
  // nearby spot and let him check the wrong place.
  if (f.state === 'search') {
    const spot = g.world.nearHideSpot(t.x, t.y);
    if (spot && fd < 260) return { move: { x: 0, y: 0 }, dash: false, hide: true };
  }
  const len = Math.hypot(mx, my) || 1;
  return { move: { x: mx / len, y: my / len }, dash, hide: false };
}

function update(dt) {
  const t = g.turkey;
  const prevX = t.x;
  const prevY = t.y;

  let move;
  let dash = false;
  let hide = false;
  if (g.autoplay) {
    const a = autopilot(dt);
    move = a.move;
    dash = a.dash;
    hide = a.hide;
  } else {
    move = moveVector();
    dash = wasPressed('Space');
    hide = wasPressed('KeyE');
  }

  const wasDashing = t.dashTime > 0;
  const wasHidden = !!t.hidden;
  updateTurkey(t, move, dash, hide, g.world, dt, g.time);
  if (!wasDashing && t.dashTime > 0) sfxDash();
  if (!wasHidden && t.hidden) sfxHide();

  const prevFarmerState = g.farmer.state;
  updateFarmer(g.farmer, t, g.world, dt, g.time, g.stageIndex);
  if (prevFarmerState !== 'chase' && g.farmer.state === 'chase') {
    sfxSpotted();
    setAlert('SPOTTED!', '#ff4d3d', 1.4);
  }
  const dogEvent = updateDog(g.dog, t, g.farmer, g.world, dt, g.stageIndex, g.time);
  if (dogEvent === 'bark') {
    sfxBark();
    setAlert('BARK! Biscuit gave you away!', '#ffb347', 1.4);
  } else if (dogEvent === 'sniff') {
    sfxBark();
    setAlert('SNIFFED OUT!', '#ff4d3d', 1.4);
  }

  g.world.update(dt);
  if (g.world.knife && g.world.knife.mode === 'telegraph' && g.world.knife._sounded !== true) {
    g.world.knife._sounded = true;
    sfxKnife();
  }
  if (g.world.knife && g.world.knife.mode !== 'telegraph') g.world.knife._sounded = false;

  // Hazards: oven and knife hurt at once; the stove needs 0.5s standing on it.
  const hazard = g.world.hazardAt(t);
  if (hazard === 'oven' || hazard === 'knife') {
    hurtTurkey(hazard);
  } else if (hazard === 'stove') {
    t.stoveExposure += dt;
    if (t.stoveExposure >= 0.5) hurtTurkey('stove');
  } else {
    t.stoveExposure = 0;
  }

  // Farmer catch.
  if (g.state === 'play' && Math.hypot(t.x - g.farmer.x, t.y - g.farmer.y) < 27) {
    hurtTurkey('farmer');
  }

  collectPickups();
  g.distance += Math.hypot(t.x - prevX, t.y - prevY);
  g.score += Math.floor(dt * 10);

  if (g.state === 'play' && g.world.exitReached(t)) {
    g.score += PICKUP.stageClearBonus;
    g._lives = t.lives;
    if (g.stageIndex >= STAGES.length - 1) {
      g.score += t.lives * PICKUP.lifeBonus;
      g.state = 'win';
      sfxWin();
      finish('win');
    } else {
      g.state = 'levelclear';
      sfxWin();
    }
  }
}

function handleTitleInput() {
  const m = mouseState();
  if (m.clicked) {
    const b = TITLE_BUTTONS.start;
    if (m.x >= b.x && m.x <= b.x + b.w && m.y >= b.y && m.y <= b.y + b.h) {
      unlockAudio();
      sfxClick();
      startGame();
      return;
    }
    const h = TITLE_BUTTONS.help;
    if (m.x >= h.x && m.x <= h.x + h.w && m.y >= h.y && m.y <= h.y + h.h) {
      g.showHelp = !g.showHelp;
      sfxClick();
      return;
    }
  }
  if (wasPressed('Enter') || wasPressed('Space')) {
    unlockAudio();
    startGame();
  }
}

let last = 0;
function loop(ts) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (ts - last) / 1000 || 0.016);
  last = ts;

  if (g.shotMode) {
    draw(ctx, g, g.shotTime);
    endFrame();
    return;
  }

  g.time += dt;

  if (wasPressed('KeyM')) setMuted(!isMuted());

  if (g.state === 'title') {
    handleTitleInput();
  } else if (g.state === 'play') {
    if (wasPressed('KeyP')) {
      g.state = 'paused';
    } else {
      update(dt);
    }
  } else if (g.state === 'paused') {
    if (wasPressed('KeyP')) g.state = 'play';
  } else if (g.state === 'levelclear') {
    if (wasPressed('Enter') || wasPressed('Space')) {
      sfxClick();
      startStage(g.stageIndex + 1);
    } else if (g.autoplay) {
      // The autopilot plays straight through: no human to press ENTER.
      startStage(g.stageIndex + 1);
    }
  } else if (g.state === 'gameover' || g.state === 'win') {
    if (wasPressed('KeyR')) {
      sfxClick();
      toTitle();
    }
  }

  draw(ctx, g, g.time);
  endFrame();
}

attachInput(canvas);
canvas.width = VIEW.w;
canvas.height = VIEW.h;

// Test hook: the browser harness reads the live state from here.
window.__game = g;

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const autoplay = params.get('autoplay');
if (shot) {
  startStage(0);
  applyShot(g, shot);
  document.title = `shot:${shot}`;
} else {
  startStage(0);
  g.state = 'title';
}
if (autoplay) {
  g.autoplay = true;
  startGame();
}

requestAnimationFrame(loop);
