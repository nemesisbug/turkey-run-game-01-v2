// GOBBLE'S GREAT ESCAPE — config: constants, palette, stage layouts.
// One file, one job: every tunable number lives here, no magic numbers
// scattered through the game. Stages grow harder from farmyard to kitchen.

export const VIEW = { w: 960, h: 540 };

export const PALETTE = {
  sky: '#f7c873',
  skyTop: '#f2a65e',
  grass: '#7fb069',
  grassDark: '#5d9150',
  dirt: '#c98f4e',
  barnRed: '#b8452e',
  barnDark: '#8f3320',
  wood: '#8a5a2b',
  woodDark: '#6b4423',
  hay: '#e9c46a',
  hayDark: '#d4a94e',
  kitchenWall: '#e8dcc8',
  kitchenFloor: '#d9c7a7',
  tile: '#c9b18c',
  ovenGlow: '#ff7a1a',
  knifeSteel: '#dfe6ea',
  turkeyBody: '#8d5a2b',
  turkeyDark: '#6b4423',
  turkeyFeather: '#a06a35',
  turkeyRed: '#d64541',
  turkeyBeak: '#f39c12',
  farmerShirt: '#4a6fa5',
  farmerPants: '#3b3b3b',
  farmerHat: '#e8d44d',
  dogBrown: '#a9743f',
  hudBg: 'rgba(43, 30, 16, 0.82)',
  hudText: '#ffe9b0',
  alertRed: '#ff4d3d',
  alertGreen: '#7ee787',
};

export const PLAYER = {
  radius: 14,
  walkSpeed: 185,
  dashSpeed: 540,
  dashTime: 0.22,
  dashCooldown: 0.9,
  lives: 3,
  invulnTime: 1.6,
  hideRadius: 34,
};

export const FARMER = {
  radius: 17,
  catchRadius: 27,
  sightRadius: [265, 265, 225],
  hearRadius: 210,
  searchTime: 2.6,
  // A chase never lasts forever: if the farmer has chased for this long
  // without catching the turkey, he gives up and goes back to searching,
  // then patrolling. A chase is a short, survivable scare — the turkey's
  // dash and a bit of running are always enough to outlast it — instead of
  // a pursuit that only ends when the turkey is caught. 2.5 seconds is
  // enough for him to catch a careless turkey, and short enough that a
  // turkey that runs and jukes always survives it.
  chaseMaxTime: 2.5,
  // patrol / chase / search speeds per stage (farmyard, barn, kitchen).
  // Stage 3's chase (180) sits just below the turkey's walk (185) on purpose:
  // the open kitchen gives the farmer nowhere to lose the turkey, so a faster
  // farmer made the stage luck, not skill — he still cuts the turkey off by
  // aiming ahead, and the dog, knife and stove do the catching. Sight is
  // shorter in the kitchen too, so the turkey can cross the bottom unseen.
  // The same holds in the earlier stages: the farmer is always clearly
  // slower than the turkey, so a chase is escapable by running — his threat
  // is that he starts ahead, between the turkey and the exit, and cuts the
  // turkey off, not that he outruns it in a straight line. The dog, the
  // knife, the stove and the oven do the catching.
  patrolSpeed: [88, 102, 118],
  chaseSpeed: [160, 165, 172],
  searchSpeed: [122, 132, 144],
};

export const DOG = {
  radius: 12,
  patrolSpeed: [150, 165, 180],
  barkRadius: 72,
  sniffRadius: 62,
};

export const PICKUP = {
  cornScore: 50,
  goldenScore: 200,
  pieBoostTime: 5,
  pieBoostMult: 1.35,
  stageClearBonus: 500,
  lifeBonus: 300,
};

// Stage layouts. Walls are solid rects, hideSpots are circles the turkey can
// crouch in (haystacks outside, laundry piles in the kitchen), pickups are
// placed by kind, exit is the goal rect on the top edge.
export const STAGES = [
  {
    name: 'THE FARMYARD',
    sub: 'Day 3 before Thanksgiving',
    sky: ['#f7c873', '#f2a65e'],
    floor: '#7fb069',
    floorDark: '#5d9150',
    walls: [
      { x: 60, y: 60, w: 150, h: 90, kind: 'barn' },
      { x: 600, y: 80, w: 200, h: 40, kind: 'fence' },
      { x: 350, y: 300, w: 120, h: 50, kind: 'trough' },
      { x: 700, y: 350, w: 140, h: 60, kind: 'cart' },
    ],
    hideSpots: [
      { x: 250, y: 150, r: 32, kind: 'hay' },
      { x: 520, y: 420, r: 36, kind: 'hay' },
      { x: 820, y: 180, r: 32, kind: 'hay' },
    ],
    corn: [
      [140, 220], [330, 120], [470, 200], [620, 250],
      [180, 380], [420, 470], [760, 300], [880, 420],
    ],
    goldenCorn: [[900, 90]],
    pie: [120, 460],
    feather: [880, 470],
    turkeyStart: [480, 485],
    farmerStart: [480, 120],
    farmerPatrol: [[260, 120], [480, 120], [760, 160], [480, 380]],
    dogStart: [300, 430],
    // The dog patrols the left side, away from the main route up the middle:
    // a dog shadowing the center line barked the turkey's position to the
    // farmer constantly and made the stage unwinnable, not harder.
    dogPatrol: [[150, 430], [150, 200], [320, 200], [320, 430]],
    exit: { x: 700, y: 0, w: 80, h: 26, label: 'GATE' },
  },
  {
    name: 'THE BARN',
    sub: 'Day 2 before Thanksgiving',
    sky: ['#6b4a2f', '#4e3421'],
    floor: '#a9834f',
    floorDark: '#8f6d3e',
    walls: [
      { x: 380, y: 180, w: 200, h: 160, kind: 'crates' },
      { x: 120, y: 120, w: 90, h: 90, kind: 'crates' },
      { x: 760, y: 300, w: 90, h: 90, kind: 'crates' },
      { x: 350, y: 80, w: 260, h: 30, kind: 'beam' },
    ],
    hideSpots: [
      { x: 180, y: 420, r: 34, kind: 'hay' },
      { x: 780, y: 120, r: 32, kind: 'hay' },
      { x: 480, y: 450, r: 34, kind: 'hay' },
      { x: 850, y: 450, r: 30, kind: 'hay' },
    ],
    corn: [
      [140, 250], [300, 140], [520, 120], [700, 180],
      [240, 350], [640, 420], [860, 240], [480, 60],
    ],
    goldenCorn: [[480, 95]],
    pie: [120, 300],
    feather: [880, 140],
    turkeyStart: [480, 500],
    farmerStart: [480, 120],
    farmerPatrol: [[200, 300], [300, 420], [700, 300], [480, 120]],
    dogStart: [150, 280],
    dogPatrol: [[150, 280], [800, 150], [800, 450], [150, 450]],
    exit: { x: 430, y: 0, w: 100, h: 26, label: 'LOFT DOOR' },
  },
  {
    name: 'THE KITCHEN',
    sub: 'Thanksgiving morning',
    sky: ['#e8dcc8', '#d9c7a7'],
    floor: '#d9c7a7',
    floorDark: '#c9b18c',
    walls: [
      { x: 600, y: 80, w: 220, h: 70, kind: 'table' },
      { x: 150, y: 420, w: 220, h: 60, kind: 'counter' },
      { x: 430, y: 240, w: 100, h: 140, kind: 'island' },
    ],
    // The oven is a hazard rect on the left wall, not a wall block.
    oven: { x: 0, y: 180, w: 92, h: 180 },
    // Hot stove strips: cycle hot/cool, standing on a hot strip hurts.
    stoveStrips: [
      { x: 300, y: 120, w: 360, h: 36 },
      { x: 300, y: 400, w: 360, h: 36 },
    ],
    // Carving-knife lanes: the knife slides across on a timer.
    knifeLanes: [200, 340],
    hideSpots: [
      { x: 600, y: 300, r: 32, kind: 'laundry' },
      { x: 850, y: 300, r: 30, kind: 'laundry' },
    ],
    corn: [
      [200, 200], [420, 150], [700, 260], [250, 320],
      [620, 460], [880, 180],
    ],
    goldenCorn: [[380, 300]],
    pie: [880, 90],
    feather: [120, 90],
    turkeyStart: [480, 500],
    farmerStart: [300, 150],
    farmerPatrol: [[300, 200], [650, 200], [650, 420], [300, 380]],
    dogStart: [200, 300],
    dogPatrol: [[200, 300], [760, 300], [760, 420], [200, 400]],
    exit: { x: 430, y: 0, w: 100, h: 26, label: 'WINDOW' },
  },
];
