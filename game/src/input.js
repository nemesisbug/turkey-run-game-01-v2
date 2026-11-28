// GOBBLE'S GREAT ESCAPE — input: keyboard + mouse, nothing else.
// One file, one job: track which keys are down, expose a per-frame
// direction vector, and report fresh key presses (edge-triggered).

const keysDown = new Set();
const pressed = new Set();
let mouse = { x: 0, y: 0, clicked: false };

const MOVE_KEYS = {
  ArrowUp: [0, -1], KeyW: [0, -1],
  ArrowDown: [0, 1], KeyS: [0, 1],
  ArrowLeft: [-1, 0], KeyA: [-1, 0],
  ArrowRight: [1, 0], KeyD: [1, 0],
};

export function attachInput(canvas) {
  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
    if (!keysDown.has(e.code)) pressed.add(e.code);
    keysDown.add(e.code);
  });
  window.addEventListener('keyup', (e) => keysDown.delete(e.code));
  window.addEventListener('blur', () => keysDown.clear());
  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    mouse.y = ((e.clientY - rect.top) / rect.height) * canvas.height;
  });
  canvas.addEventListener('mousedown', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    mouse.y = ((e.clientY - rect.top) / rect.height) * canvas.height;
    mouse.clicked = true;
  });
}

export function isDown(code) {
  return keysDown.has(code);
}

export function wasPressed(code) {
  return pressed.has(code);
}

// Call once per frame, after the game has read the presses.
export function endFrame() {
  pressed.clear();
  mouse.clicked = false;
}

export function moveVector() {
  let x = 0;
  let y = 0;
  for (const code of keysDown) {
    const v = MOVE_KEYS[code];
    if (v) {
      x += v[0];
      y += v[1];
    }
  }
  if (x === 0 && y === 0) return { x: 0, y: 0 };
  const len = Math.hypot(x, y);
  return { x: x / len, y: y / len };
}

export function mouseState() {
  return mouse;
}

// Forget every held key. Call it on a state change (title, stage clear) so
// a key held from the previous screen cannot instantly trigger the next one.
export function clearAllKeys() {
  keysDown.clear();
  pressed.clear();
}

// Test hook: pretend keys are down (used by the node autopilot test).
export function testSetKeys(codes) {
  keysDown.clear();
  for (const c of codes) keysDown.add(c);
}
