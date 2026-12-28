(() => {
  const image = document.querySelector('.portrait');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  let visible = false;
  let frame = 0;
  let lastDraw = 0;

  function eyelid(x, y, angle, amount) {
    if (!amount) return;
    context.save();
    context.translate(x, y);
    context.rotate(angle);
    const lid = -22 + 40 * amount;
    const skin = context.createLinearGradient(0, -12, 0, 12);
    skin.addColorStop(0, '#a65531');
    skin.addColorStop(1, '#e59861');
    context.beginPath();
    context.moveTo(-35, 3);
    context.quadraticCurveTo(0, -25, 35, 3);
    context.quadraticCurveTo(0, lid, -35, 3);
    context.fillStyle = skin;
    context.fill();
    context.beginPath();
    context.moveTo(-35, 3);
    context.quadraticCurveTo(0, lid, 35, 3);
    context.strokeStyle = '#30150f';
    context.lineWidth = 3;
    context.stroke();
    context.restore();
  }

  // Draw the dark, inset mark once, in the original lid coordinates.
  function drawLaptopMark() {
    const apple = new Path2D(
      'M17.05 12.54c-.03-3.12 2.55-4.64 2.67-4.71-1.46-2.14-3.74-2.43-4.55-2.46-1.91-.2-3.77 1.15-4.74 1.15-1 0-2.5-1.13-4.13-1.1C4.2 5.45 2.23 6.67 1.15 8.56c-2.23 3.86-.57 9.54 1.57 12.66 1.07 1.52 2.31 3.21 3.94 3.15 1.6-.07 2.2-1.01 4.14-1.01 1.92 0 2.48 1.01 4.15.97 1.71-.03 2.8-1.53 3.83-3.06 1.24-1.76 1.74-3.5 1.76-3.59-.04-.01-3.45-1.32-3.49-5.14Z ' +
      'M13.94 3.33C14.8 2.25 15.39.78 15.22-.7c-1.25.06-2.83.86-3.73 1.91-.79.93-1.51 2.46-1.32 3.89 1.41.11 2.88-.71 3.77-1.77Z'
    );
    context.save();
    context.translate(405, 864);
    context.transform(4.7, .04, .5, 4.4, -54, -52);
    const finish = context.createLinearGradient(0, 0, 18, 25);
    finish.addColorStop(0, '#484348');
    finish.addColorStop(1, '#201e22');
    context.fillStyle = finish;
    context.shadowColor = '#ffffff99';
    context.shadowOffsetY = 1;
    context.fill(apple);
    context.restore();
  }

  // The first laptop pixel is below row 690. Never redraw the lid or desk.
  const anchor = 680;
  function render(seconds) {
    const time = reduced.matches ? 0 : seconds;
    const blink = Math.max(0, 1 - Math.abs((time % 3.85) - 2.3) / .115);
    const sway = 7 * Math.sin(time * 1.35) + 2 * Math.sin(time * 2.3);
    const breath = 3.5 * Math.sin(time * 1.6);
    const nod = 1.6 * Math.sin(time * 2.45);
    const width = canvas.width;
    context.clearRect(0, 0, width, anchor);

    // Keep the face rigid, then ease the motion through the shoulders.
    // Adjacent strips share endpoints and integer clip edges to prevent seams.
    let top = 0;
    let x = sway;
    let y = breath + nod;
    for (let bottom = 340; bottom <= anchor; bottom += 20) {
      const t = (bottom - 340) / (anchor - 340);
      const weight = 1 - t * t * (3 - 2 * t);
      const nextX = weight * sway;
      const nextY = weight * (breath + nod * weight);
      const dx = (nextX - x) / (bottom - top);
      const dy = (nextY - y) / (bottom - top);
      context.save();
      context.beginPath();
      context.rect(0, top, width, bottom - top);
      context.clip();
      context.transform(1, 0, dx, 1 + dy, x - dx * top, y - dy * top);
      const start = Math.max(0, top - 8);
      const rows = bottom + 8 - start;
      context.drawImage(image, 0, start, width, rows, 0, start, width, rows);
      if (top === 0) {
        eyelid(1033, 266, -.12, blink);
        eyelid(1159, 256, .03, blink);
      }
      context.restore();
      top = bottom;
      x = nextX;
      y = nextY;
    }
  }

  function animate(now) {
    frame = 0;
    if (!visible) return;
    if (now - lastDraw >= 1000 / 32 || reduced.matches) {
      render(now / 1000);
      lastDraw = now;
    }
    if (!reduced.matches) frame = requestAnimationFrame(animate);
  }

  function refresh() {
    if (visible && !frame) frame = requestAnimationFrame(animate);
  }

  reduced.addEventListener('change', refresh);

  function start() {
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    context.drawImage(image, 0, 0);
    drawLaptopMark();
    canvas.className = image.className;
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', image.alt);
    image.replaceWith(canvas);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      refresh();
    });
    observer.observe(canvas);
  }

  if (image.naturalWidth) start();
  else image.addEventListener('load', start, { once: true });
})();
