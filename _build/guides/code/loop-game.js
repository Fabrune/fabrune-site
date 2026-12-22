const player = { x: 0, y: 0, vy: 0, oldX: 0, oldY: 0 };
const SPEED = 300, GRAVITY = 2400;   // pixels per second, and per second squared

function update(dt) {
  player.oldX = player.x;
  player.oldY = player.y;
  player.x += SPEED * dt;
  player.vy += GRAVITY * dt;
  // 0 is the ground, up is negative
  player.y = Math.min(0, player.y + player.vy * dt);
  if (player.y === 0) player.vy = 0;
}

function draw(part) {
  const x = player.oldX + (player.x - player.oldX) * part;
  const y = player.oldY + (player.y - player.oldY) * part;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillRect(x, 300 + y, 40, 40);
}
