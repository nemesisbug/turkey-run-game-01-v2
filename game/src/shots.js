// GOBBLE'S GREAT ESCAPE — shots: deterministic scenes for screenshots.
// One file, one job: given the game object, arrange one exact scene per
// screenshot name (title, mid-chase, kitchen, win). The main loop renders
// the arranged scene frozen, so headless Chrome captures a real render of
// the game's own code.

import { STAGES } from './config.js';
import { buildWorld } from './world.js';
import { createTurkey } from './turkey.js';
import { createFarmer, createDog } from './farmer.js';
import { seedFromString } from './rng.js';

function setStage(g, i) {
  g.stageIndex = i;
  g.world = buildWorld(STAGES[i], i);
  const [tx, ty] = STAGES[i].turkeyStart;
  g.turkey = createTurkey(tx, ty);
  const [fx, fy] = STAGES[i].farmerStart;
  g.farmer = createFarmer(fx, fy, STAGES[i].farmerPatrol);
  const [dx, dy] = STAGES[i].dogStart;
  g.dog = createDog(dx, dy, STAGES[i].dogPatrol);
  g.score = 0;
  g.distance = 0;
  g.alert = null;
}

export function applyShot(g, name) {
  g.shotMode = true;
  g.shotTime = 2.0;
  // The shot's seed is derived from its name, so the same scene always
  // renders the same way — the screenshots are reproducible, not lucky.
  g.seed = seedFromString(name);
  if (name === 'start') {
    setStage(g, 0);
    g.state = 'title';
    g.showHelp = false;
    return;
  }
  if (name === 'play') {
    setStage(g, 0);
    g.state = 'play';
    g.turkey.x = 430;
    g.turkey.y = 262;
    g.turkey.facing = 1;
    g.turkey.vx = 120;
    g.turkey.dashCooldown = 0.55;
    g.farmer.x = 520;
    g.farmer.y = 255;
    g.farmer.state = 'chase';
    g.dog.x = 310;
    g.dog.y = 420;
    g.dog.facing = 1;
    g.world.pickups[0].taken = true;
    g.world.pickups[1].taken = true;
    g.world.pickups[4].taken = true;
    g.score = 350;
    g.distance = 2100;
    g.alert = { text: 'SPOTTED!', color: '#ff4d3d', until: 99 };
    return;
  }
  if (name === 'kitchen') {
    setStage(g, 2);
    g.state = 'play';
    g.turkey.x = 400;
    g.turkey.y = 300;
    g.turkey.facing = 1;
    g.turkey.vx = 100;
    g.turkey.lives = 2;
    g.farmer.x = 380;
    g.farmer.y = 220;
    g.farmer.state = 'chase';
    g.dog.x = 620;
    g.dog.y = 300;
    g.dog.facing = -1;
    g.world.knife.mode = 'slide';
    g.world.knife.x = 420;
    g.world.knife.y = 200;
    g.world.knife.dir = 1;
    g.world.stovePhase = 3.2;
    g.world.pickups[0].taken = true;
    g.world.pickups[3].taken = true;
    g.score = 1250;
    g.distance = 9000;
    g.alert = { text: 'DODGE THE KNIFE!', color: '#ff4d3d', until: 99 };
    return;
  }
  if (name === 'end') {
    setStage(g, 2);
    g.state = 'win';
    g.turkey.x = 480;
    g.turkey.y = 40;
    g.turkey.lives = 2;
    g.score = 2450;
    g.distance = 19000;
    return;
  }
  // Unknown shot name: fall back to the title.
  setStage(g, 0);
  g.state = 'title';
}
