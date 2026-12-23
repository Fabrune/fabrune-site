function frame() {
  player.x += 5;    // 5 pixels per frame
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
