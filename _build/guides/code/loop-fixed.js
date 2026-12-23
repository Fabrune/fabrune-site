const STEP = 1 / 120;   // the game always moves in steps of 1/120 second
let last = 0, saved = 0;

function frame(now) {
  requestAnimationFrame(frame);
  // Seconds since the last frame, but never more than 0.1
  const passed = Math.min((now - last) / 1000, 0.1);
  last = now;
  saved += passed;
  while (saved >= STEP) {
    update(STEP);
    saved -= STEP;
  }
  draw(saved / STEP);
}
requestAnimationFrame(now => { last = now; frame(now); });
