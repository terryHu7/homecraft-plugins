export function christmasPhotoLayout(width, height) {
  const scale = Math.min(width, height) / 600;
  const left = 8 * scale, top = 8 * scale, frameWidth = width - left * 2, frameHeight = height - top * 2;
  const trim = 3 * scale, caption = 18 * scale;
  return { scale, left, top, width: frameWidth, height: frameHeight, trim, caption,
    photo: { x: left + trim, y: top + trim, width: frameWidth - trim * 2, height: frameHeight - trim - caption } };
}

export function drawChristmasPhotoFrame(context, width, height) {
  const layout = christmasPhotoLayout(width, height), scale = layout.scale;
  const canvasWidth = width / scale, canvasHeight = height / scale;
  const left = layout.left / scale, top = layout.top / scale, frameWidth = layout.width / scale, frameHeight = layout.height / scale;
  const right = left + frameWidth, bottom = top + frameHeight;
  const photo = layout.photo;
  context.save();
  context.scale(scale, scale);
  const background = context.createLinearGradient(0, 0, canvasWidth, canvasHeight);
  background.addColorStop(0, '#064f43'); background.addColorStop(0.55, '#086452'); background.addColorStop(1, '#033c35');
  context.fillStyle = background;
  context.beginPath(); context.rect(0, 0, canvasWidth, canvasHeight); context.rect(left, top, frameWidth, frameHeight); context.fill('evenodd');
  context.fillStyle = '#fffaf0';
  context.beginPath(); context.rect(left, top, frameWidth, frameHeight); context.rect(photo.x / scale, photo.y / scale, photo.width / scale, photo.height / scale); context.fill('evenodd');
  context.strokeStyle = '#d5b875'; context.lineWidth = 1;
  context.strokeRect(3, 3, canvasWidth - 6, canvasHeight - 6);

  const ellipse = (x, y, radiusX, radiusY, color, rotation = 0) => {
    context.beginPath(); context.ellipse(x, y, radiusX, radiusY, rotation, 0, Math.PI * 2); context.fillStyle = color; context.fill();
  };
  const rectangle = (x, y, boxWidth, boxHeight, color) => { context.fillStyle = color; context.fillRect(x, y, boxWidth, boxHeight); };
  function star(x, y, radius, color) {
    context.beginPath();
    for (let point = 0; point < 10; point++) {
      const angle = point * Math.PI / 5 - Math.PI / 2, reach = point % 2 ? radius * 0.43 : radius;
      if (!point) context.moveTo(x + Math.cos(angle) * reach, y + Math.sin(angle) * reach);
      else context.lineTo(x + Math.cos(angle) * reach, y + Math.sin(angle) * reach);
    }
    context.closePath(); context.fillStyle = color; context.fill();
  }
  function bow(x, y, size, color) {
    ellipse(x - size * 0.28, y, size * 0.34, size * 0.19, color, -0.35);
    ellipse(x + size * 0.28, y, size * 0.34, size * 0.19, color, 0.35);
    rectangle(x - size * 0.07, y - size * 0.12, size * 0.14, size * 0.26, '#f2d49b');
  }
  function present(x, y, boxWidth, boxHeight, rotation, color, ribbon, pattern) {
    context.save(); context.translate(x, y); context.rotate(rotation);
    rectangle(-boxWidth / 2, -boxHeight / 2, boxWidth, boxHeight, color);
    rectangle(-boxWidth / 2, boxHeight * 0.3, boxWidth, boxHeight * 0.2, '#00000016');
    for (let column = -1; column <= 1; column++) for (let row = -1; row <= 1; row++) {
      if (pattern === 'stars') star(column * boxWidth * 0.3, row * boxHeight * 0.3, 3, ribbon);
      else ellipse(column * boxWidth * 0.3, row * boxHeight * 0.3, 3.2, 3.2, ribbon);
    }
    rectangle(-4, -boxHeight / 2, 8, boxHeight, ribbon);
    rectangle(-boxWidth / 2, -boxHeight * 0.22, boxWidth, 6, ribbon);
    bow(0, -boxHeight / 2 - 3, boxWidth * 0.62, ribbon);
    context.restore();
  }
  function sprig(x, y, rotation, length) {
    context.save(); context.translate(x, y); context.rotate(rotation);
    context.beginPath(); context.moveTo(0, 0); context.lineTo(length, 0); context.strokeStyle = '#a8c98d'; context.lineWidth = 1.7; context.stroke();
    for (let leaf = 0; leaf < 7; leaf++) {
      const across = 6 + leaf * length / 8;
      ellipse(across, -5, 8, 3.4, leaf % 2 ? '#5ba67e' : '#84bb8e', -0.65);
      ellipse(across, 5, 8, 3.4, leaf % 2 ? '#388766' : '#5ba67e', 0.65);
    }
    for (let berry = 0; berry < 3; berry++) ellipse(length * 0.63 + berry * 7, berry % 2 ? -5 : 3, 3.2, 3.2, '#ed5f55');
    context.restore();
  }
  function lamp(x, y, color) {
    const glow = context.createRadialGradient(x, y + 6, 1, x, y + 6, 15);
    glow.addColorStop(0, color + '88'); glow.addColorStop(1, color + '00');
    ellipse(x, y + 6, 15, 15, glow);
    rectangle(x - 2.5, y - 2, 5, 6, '#d2bd85');
    ellipse(x, y + 8, 5.4, 7, color);
    ellipse(x - 1.7, y + 5.5, 1.5, 2.2, '#ffffffbb');
  }

  context.beginPath(); context.moveTo(left + 55, top + 1);
  context.quadraticCurveTo(canvasWidth / 2, top + 19, right - 55, top + 1);
  context.strokeStyle = '#315f4c'; context.lineWidth = 1.2; context.stroke();
  const lampColors = ['#ff6052', '#67b6ff', '#ffce5a', '#6ed6ae', '#ff8eaf'];
  for (let index = 0; index < 5; index++) {
    const fraction = (index + 1) / 6;
    const x = left + 55 + (frameWidth - 110) * fraction, y = top + 1 + 36 * fraction * (1 - fraction);
    context.save(); context.translate(x, y); context.scale(0.55, 0.55);
    lamp(0, 0, lampColors[index]); context.restore();
  }
  context.save(); context.translate(left + 3, top + 5); context.scale(0.65, 0.65);
  sprig(0, 0, 0.18, 72); sprig(0, 0, 1.3, 55); bow(18, 14, 32, '#dc514a'); context.restore();
  context.save(); context.translate(right - 3, top + 5); context.scale(-0.65, 0.65);
  sprig(0, 0, 0.18, 72); sprig(0, 0, 1.3, 55); bow(18, 14, 32, '#dc514a'); context.restore();

  context.save(); context.translate(left + 25, bottom - 16); context.scale(0.55, 0.55);
  const santaX = 0, santaY = 0;
  ellipse(santaX, santaY + 1, 34, 24, '#bf3641');
  ellipse(santaX - 27, santaY + 2, 10, 9, '#fff4df');
  ellipse(santaX + 27, santaY + 2, 10, 9, '#fff4df');
  rectangle(santaX - 27, santaY + 8, 54, 7, '#583f36'); rectangle(santaX - 5, santaY + 6, 10, 11, '#eac778');
  ellipse(santaX, santaY - 26, 24, 28, '#fff5e4');
  for (let tuft = 0; tuft < 7; tuft++) ellipse(santaX - 21 + tuft * 7, santaY - 18 + Math.sin(tuft / 6 * Math.PI) * 15, 9, 10, '#fff7e9');
  ellipse(santaX, santaY - 35, 18, 16, '#edbc9b');
  ellipse(santaX - 10, santaY - 31, 5, 3.4, '#e88f80'); ellipse(santaX + 10, santaY - 31, 5, 3.4, '#e88f80');
  ellipse(santaX - 6, santaY - 38, 1.7, 2, '#3d4034'); ellipse(santaX + 6, santaY - 38, 1.7, 2, '#3d4034');
  ellipse(santaX - 7, santaY - 28, 9, 4, '#fff8ed', -0.2); ellipse(santaX + 7, santaY - 28, 9, 4, '#fff8ed', 0.2);
  ellipse(santaX, santaY - 31, 4.5, 4, '#eaa486');
  context.beginPath(); context.moveTo(santaX - 24, santaY - 48); context.quadraticCurveTo(santaX - 10, santaY - 92, santaX + 32, santaY - 58);
  context.lineTo(santaX + 22, santaY - 48); context.closePath(); context.fillStyle = '#dc514a'; context.fill();
  ellipse(santaX, santaY - 48, 25, 5.5, '#fff5e4'); ellipse(santaX + 32, santaY - 58, 7.5, 7.5, '#fff5e4');
  present(santaX + 57, -2, 40, 35, -0.04, '#ee8b9b', '#fff1d9', 'dots');
  present(santaX + 87, 4, 23, 24, 0.05, '#e9b95b', '#fff0c9', 'stars');
  context.restore();
  context.save(); context.translate(right - 32, bottom - 38); context.scale(0.65, 0.65);
  const treeX = 0;
  rectangle(treeX - 4, -3, 8, 20, '#b77e51');
  for (let tier = 0; tier < 3; tier++) {
    const span = 15 + tier * 8, y = -55 + tier * 16;
    context.beginPath(); context.moveTo(treeX, y); context.lineTo(treeX - span, y + 29); context.lineTo(treeX + span, y + 29); context.closePath();
    context.fillStyle = tier % 2 ? '#438866' : '#2b7155'; context.fill();
  }
  star(treeX, -58, 7, '#f4cb75');
  present(treeX - 40, 1, 35, 37, -0.13, '#de4f45', '#ffdfb0', 'stars');
  context.restore();

  context.textAlign = 'center'; context.textBaseline = 'middle';
  context.fillStyle = '#3c6958'; context.font = '600 11px Georgia, serif';
  context.fillText('M E R R Y   C H R I S T M A S', canvasWidth / 2, bottom - 8, frameWidth - 180);
  context.restore();
}

export function createChristmasPhotoFrame(host, enabled = true) {
  let remove = null, disposed = false, failure = null;
  const supported = typeof host.photo?.registerFrame === 'function';
  function release() {
    const unregister = remove; remove = null;
    try { unregister?.(); }
    catch { failure = 'photo-frame-cleanup-failed'; }
  }
  return {
    setActive(value) {
      if (value && enabled && supported && !disposed && !remove) {
        try {
          const unregister = host.photo.registerFrame({ id: 'christmas', label: { zh: '圣诞相框', en: 'Christmas frame' }, draw: drawChristmasPhotoFrame, default: true });
          if (typeof unregister !== 'function') throw new TypeError('Photo frame registration must return a cleanup function');
          remove = unregister; failure = null;
        } catch { failure = 'photo-frame-registration-failed'; }
      }
      else if (!value && remove) release();
    },
    getState() { return { enabled, supported, active: !!remove, reason: !enabled ? 'disabled' : !supported ? 'photo-frame-api-unavailable' : failure }; },
    dispose() { disposed = true; release(); },
  };
}
