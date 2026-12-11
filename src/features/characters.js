/* 2D Isometric Architectural-Illustration Character Renderer (Canvas 2D).
   Clean human proportions matching editorial isometric cutaway office art:
   - Refined oval head, sloped tailored shoulders, crisp 1.6px #23201E ink linework
   - Flat cel-shaded business-casual attire (blazers, cardigans, button-downs, ties)
   - Expressive blinking, typing, waving, coffee mug sipping, and smooth 4-dir walking. */

const INK = '#23201E';

function roundRect(ctx, x, y, w, h, r, fill, stroke = INK, lw = 1.6) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke && lw > 0) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

export function drawHumanCharacter(ctx, x, y, style, opts = {}) {
  const {
    dir = 'down',
    walkPhase = 0,
    moving = false,
    tsec = 0,
    expression = style.mood || 'smile',
    seated = false,
    typing = false,
    waving = false,
    mug = false,
    seed = 0,
    scale = 1,
  } = opts;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Soft isometric ground shadow (skipped when nested inside a chair seat)
  if (!seated) {
    ctx.fillStyle = 'rgba(35, 32, 30, 0.18)';
    ctx.beginPath();
    ctx.ellipse(0, 15.5, moving ? 12 : 13.5, 4.6, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const swing = moving ? Math.sin(walkPhase) * 6.5 : 0;
  const lean = moving ? (dir === 'left' ? -0.05 : dir === 'right' ? 0.05 : 0) : 0;
  const bob = moving
    ? Math.abs(Math.sin(walkPhase)) * 2.8
    : seated
      ? Math.sin(tsec * 2.0 + seed * 1.3) * 0.35
      : Math.sin(tsec * 2.4 + seed * 1.3) * 0.65;
  ctx.translate(0, seated ? 3 - bob : -bob);
  if (lean) ctx.rotate(lean);

  // Tailored trousers / pencil skirt + shoes (bent-knee seated posture when seated === true!)
  if (seated) {
    // Seated thighs forward onto chair cushion + bent knees tucked beneath desk
    const kneeShift = dir === 'left' ? -3.5 : dir === 'right' ? 3.5 : 0;
    const drawSeatedLeg = ox => {
      ctx.strokeStyle = INK; ctx.lineWidth = 6.2; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(ox, 0.5);
      ctx.lineTo(ox + kneeShift, 4.5);
      ctx.lineTo(ox + kneeShift * 0.6, 10.5);
      ctx.stroke();
      ctx.strokeStyle = style.skirt ? style.skin : (style.pants || '#3C424A'); ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(ox, 0.5);
      ctx.lineTo(ox + kneeShift, 4.5);
      ctx.lineTo(ox + kneeShift * 0.6, 10.5);
      ctx.stroke();
      ctx.fillStyle = '#2E2622'; ctx.strokeStyle = INK; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(ox + kneeShift * 0.6 + 1, 11.8, 3.4, 1.7, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    };
    drawSeatedLeg(-3.4);
    drawSeatedLeg(3.4);
    if (style.skirt) {
      ctx.fillStyle = style.pants || '#5A626A'; ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-7.6, -1); ctx.lineTo(7.6, -1); ctx.lineTo(8.4, 5.2); ctx.lineTo(-8.4, 5.2);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  } else {
    const legL = swing;
    const legR = -swing;
    const drawLeg = (ox, dx) => {
      const fy = 12.5;
      ctx.strokeStyle = INK; ctx.lineWidth = 6.2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(ox, 1.5); ctx.lineTo(ox + dx * 0.55, fy); ctx.stroke();
      ctx.strokeStyle = style.skirt ? style.skin : (style.pants || '#3C424A'); ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(ox, 1.5); ctx.lineTo(ox + dx * 0.55, fy); ctx.stroke();
      ctx.fillStyle = '#2E2622'; ctx.strokeStyle = INK; ctx.lineWidth = 1.25;
      ctx.beginPath(); ctx.ellipse(ox + dx * 0.55 + (dir === 'left' ? -1 : 1), fy + 1.8, 3.7, 1.9, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    };
    drawLeg(-3.5, legL);
    drawLeg(3.5, legR);
    if (style.skirt) {
      ctx.fillStyle = style.pants || '#5A626A'; ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-7.8, -0.5); ctx.lineTo(7.8, -0.5); ctx.lineTo(8.8, 7.5); ctx.lineTo(-8.8, 7.5);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  }

  // Natural bent arms + typing/waving
  const armSwing = moving ? -swing * 0.8 : 0;
  const typeL = typing && !moving ? Math.sin(tsec * 13 + seed) * 1.6 : 0;
  const typeR = typing && !moving ? Math.cos(tsec * 13 + seed) * 1.6 : 0;
  const waveAngle = waving && !moving ? Math.sin(tsec * 9 + seed) * 3.8 : 0;

  const lx = -10.8 - armSwing * 0.4;
  const ly = -2.5 + armSwing * 0.35 + typeL;
  const rx = waving ? 13.5 + waveAngle * 0.45 : 10.8 + armSwing * 0.4;
  const ry = waving ? -19.5 + waveAngle : -2.5 - armSwing * 0.35 + typeR;

  const drawArm = (sx, sy, ex, ey) => {
    ctx.strokeStyle = INK; ctx.lineWidth = 6.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
    ctx.strokeStyle = style.shirt; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
    ctx.fillStyle = style.skin; ctx.strokeStyle = INK; ctx.lineWidth = 1.25;
    ctx.beginPath(); ctx.arc(ex, ey + 0.6, 2.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  };
  drawArm(-7.6, -15.5, lx, ly);
  drawArm(7.6, -15.5, rx, ry);

  // Coffee mug or clipboard prop
  if (mug) {
    const sip = !moving && Math.sin(tsec * 1.4 + seed) > 0.72 ? -3 : 0;
    roundRect(ctx, rx - 1, ry - 4 + sip, 6.2, 6.8, 1.8, '#F4F1EA', INK, 1.3);
    ctx.strokeStyle = INK; ctx.lineWidth = 1.2;
    ctx.strokeRect(rx + 5.2, ry - 2.2 + sip, 2, 3.2);
  } else if (style.clipboard && !moving) {
    roundRect(ctx, rx - 2.5, ry - 5, 7.5, 9.5, 1.5, '#A67248', INK, 1.2);
    roundRect(ctx, rx - 1.3, ry - 3.5, 5.1, 6.5, 0.8, '#F7F4EC', null, 0);
  }

  // Tailored sloped-shoulder torso (editorial office illustration silhouette)
  ctx.fillStyle = style.shirt; ctx.strokeStyle = INK; ctx.lineWidth = 1.65;
  ctx.beginPath();
  ctx.moveTo(-7.2, -18.5);
  ctx.quadraticCurveTo(0, -20.5, 7.2, -18.5);
  ctx.quadraticCurveTo(9.8, -17.5, 9.2, -12);
  ctx.lineTo(8.2, 2);
  ctx.quadraticCurveTo(0, 3.5, -8.2, 2);
  ctx.lineTo(-9.2, -12);
  ctx.quadraticCurveTo(-9.8, -17.5, -7.2, -18.5);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = 'rgba(35, 32, 30, 0.11)';
  ctx.fillRect(2, -20, 9, 25);
  ctx.restore();
  ctx.stroke();

  // Waist belt & brass buckle on buttondowns / vests
  if (!style.skirt && style.outfit !== 'suit') {
    roundRect(ctx, -8.2, -0.8, 16.4, 2.8, 1, '#3B2D23', INK, 1);
    roundRect(ctx, -1.6, -1, 3.2, 3.1, 0.6, '#E8C066', INK, 0.9);
  }

  // Outfit-specific details: suit lapels, blazer, hoodie, cardigan, vest, scarf, collar & tie
  if (dir !== 'up') {
    if (style.outfit === 'suit' || style.outfit === 'blazer') {
      ctx.fillStyle = '#F7F4EC'; ctx.strokeStyle = INK; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(-4.8, -18.8); ctx.lineTo(0, -8.5); ctx.lineTo(4.8, -18.8); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = style.shirt;
      ctx.beginPath(); ctx.moveTo(-5.8, -18.5); ctx.lineTo(-3.2, -10.5); ctx.lineTo(-7.2, -13.5); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(5.8, -18.5); ctx.lineTo(3.2, -10.5); ctx.lineTo(7.2, -13.5); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (style.outfit === 'cardigan') {
      ctx.fillStyle = '#F7F4EC'; ctx.strokeStyle = INK; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(-3.6, -18.5); ctx.lineTo(3.6, -18.5); ctx.lineTo(2.6, 1.5); ctx.lineTo(-2.6, 1.5); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (style.outfit === 'hoodie') {
      ctx.strokeStyle = '#F4F1EA'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(-2.5, -17.5); ctx.lineTo(-2.5, -10); ctx.moveTo(2.5, -17.5); ctx.lineTo(2.5, -10); ctx.stroke();
    } else if (style.outfit === 'vest') {
      ctx.fillStyle = '#F7F4EC'; ctx.strokeStyle = INK; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(-5, -18.5); ctx.lineTo(0, -10.5); ctx.lineTo(5, -18.5); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else {
      ctx.fillStyle = '#F7F4EC'; ctx.strokeStyle = INK; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(-4.4, -18.5); ctx.lineTo(0, -12.8); ctx.lineTo(4.4, -18.5); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    if (style.scarf) {
      roundRect(ctx, -6.5, -19.2, 13, 4.2, 2, style.scarf, INK, 1.1);
      roundRect(ctx, 1.5, -15.5, 3.6, 8, 1.5, style.scarf, INK, 1);
    }
    if (style.tie) {
      ctx.fillStyle = style.tie; ctx.strokeStyle = INK; ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(-1.5, -14.2); ctx.lineTo(1.5, -14.2); ctx.lineTo(2.1, -3.5); ctx.lineTo(0, -0.8); ctx.lineTo(-2.1, -3.5);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  }

  // Realistic neck + refined oval editorial head (natural 3/4 isometric scale)
  roundRect(ctx, -2.6, -22.5, 5.2, 5, 2, style.skin, INK, 1.3);
  const faceX = dir === 'left' ? -1.8 : dir === 'right' ? 1.8 : 0;

  ctx.fillStyle = style.skin; ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.arc(-8.5, -29.2, 2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(8.5, -29.2, 2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  ctx.fillStyle = style.skin; ctx.strokeStyle = INK; ctx.lineWidth = 1.7;
  ctx.beginPath(); ctx.ellipse(0, -29.8, 8.6, 9.6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = 'rgba(110, 71, 48, 0.12)';
  ctx.beginPath(); ctx.ellipse(4.5, -26.5, 8.2, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = INK; ctx.lineWidth = 1.7;
  ctx.beginPath(); ctx.ellipse(0, -29.8, 8.6, 9.6, 0, 0, Math.PI * 2); ctx.stroke();

  // Clean editorial hairstyles
  ctx.fillStyle = style.hair; ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
  if (style.hairStyle === 'bob') {
    ctx.beginPath(); ctx.ellipse(0, -33.6, 9.2, 7.2, 0, Math.PI * 0.92, Math.PI * 2.08); ctx.closePath(); ctx.fill(); ctx.stroke();
    roundRect(ctx, -9.8, -32, 3.3, 12.5, 1.8, style.hair, INK, 1.35);
    roundRect(ctx, 6.5, -32, 3.3, 12.5, 1.8, style.hair, INK, 1.35);
  } else if (style.hairStyle === 'bun') {
    ctx.beginPath(); ctx.arc(0, -41.5, 3.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, -34.2, 9, 6.5, 0, Math.PI * 0.96, Math.PI * 2.04); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (style.hairStyle === 'shaggy') {
    ctx.beginPath(); ctx.ellipse(0, -34, 9.3, 6.8, 0, Math.PI * 0.94, Math.PI * 2.06); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-7.8, -35); ctx.quadraticCurveTo(-1.5, -32.2, 3, -35.6); ctx.quadraticCurveTo(6.5, -33, 8.4, -35);
    ctx.lineTo(7.5, -39); ctx.lineTo(-7.5, -39); ctx.closePath(); ctx.fill();
  } else if (style.hairStyle === 'wavy') {
    ctx.beginPath(); ctx.ellipse(0, -33.6, 9.5, 7.2, 0, Math.PI * 0.9, Math.PI * 2.1); ctx.closePath(); ctx.fill(); ctx.stroke();
    roundRect(ctx, -10.2, -32.5, 3.6, 15, 2, style.hair, INK, 1.35);
    roundRect(ctx, 6.6, -32.5, 3.6, 15, 2, style.hair, INK, 1.35);
  } else if (style.hairStyle === 'curly') {
    [[-6.5, -37], [-2.5, -39], [2.5, -39], [6.5, -37], [-8, -33], [8, -33]].forEach(([cx, cy]) => {
      ctx.beginPath(); ctx.arc(cx, cy, 3.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });
  } else if (style.hairStyle === 'balding') {
    roundRect(ctx, -9.2, -33.5, 2.5, 6, 1.2, style.hair, INK, 1.2);
    roundRect(ctx, 6.7, -33.5, 2.5, 6, 1.2, style.hair, INK, 1.2);
  } else if (style.hairStyle === 'parted') {
    ctx.beginPath(); ctx.ellipse(0, -34.2, 9, 6.6, 0, Math.PI * 0.96, Math.PI * 2.04); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = style.skin; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(-1, -40.5); ctx.lineTo(-1, -35.8); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.ellipse(0, -34.2, 9, 6.6, 0, Math.PI * 0.96, Math.PI * 2.04); ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  // Subtle editorial facial features (crisp brows, expressive eyes, small nose & reaction mouth)
  if (dir !== 'up') {
    const blink = ((tsec + seed * 1.7) % 4.3) > 4.15;
    const exL = -3 + faceX;
    const exR = 3 + faceX;
    const ey = -30;

    ctx.strokeStyle = INK; ctx.lineWidth = 1.3; ctx.lineCap = 'round';
    ctx.beginPath();
    if (expression === 'surprised') {
      ctx.moveTo(exL - 1.9, ey - 3.6); ctx.lineTo(exL + 1.6, ey - 4.2);
      ctx.moveTo(exR - 1.6, ey - 4.2); ctx.lineTo(exR + 1.9, ey - 3.6);
    } else if (expression === 'focused') {
      ctx.moveTo(exL - 1.9, ey - 3.2); ctx.lineTo(exL + 1.7, ey - 2.5);
      ctx.moveTo(exR - 1.7, ey - 2.5); ctx.lineTo(exR + 1.9, ey - 3.2);
    } else {
      ctx.moveTo(exL - 1.7, ey - 3); ctx.lineTo(exL + 1.7, ey - 3.2);
      ctx.moveTo(exR - 1.7, ey - 3.2); ctx.lineTo(exR + 1.7, ey - 3);
    }
    ctx.stroke();

    if (blink) {
      ctx.beginPath();
      ctx.moveTo(exL - 1.6, ey); ctx.lineTo(exL + 1.6, ey);
      ctx.moveTo(exR - 1.6, ey); ctx.lineTo(exR + 1.6, ey);
      ctx.stroke();
    } else {
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.arc(exL, ey, 1.35, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(exR, ey, 1.35, 0, Math.PI * 2); ctx.fill();
    }

    // Subtle nose mark
    ctx.strokeStyle = '#7A523B'; ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(faceX, ey + 1.2); ctx.lineTo(faceX + 0.8, ey + 2.8);
    ctx.stroke();

    // Wire-frame glasses
    if (style.glasses) {
      ctx.strokeStyle = INK; ctx.lineWidth = 1.25;
      ctx.strokeRect(exL - 2.5, ey - 2.1, 5, 4.2);
      ctx.strokeRect(exR - 2.5, ey - 2.1, 5, 4.2);
      ctx.beginPath(); ctx.moveTo(exL + 2.5, ey); ctx.lineTo(exR - 2.5, ey); ctx.stroke();
    }

    // Neat full beard option
    if (style.beard) {
      ctx.fillStyle = style.hair; ctx.strokeStyle = INK; ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(faceX, -25.2, 6.5, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Subtle mouth
    ctx.strokeStyle = INK; ctx.lineWidth = 1.3;
    ctx.beginPath();
    if (expression === 'surprised') {
      ctx.fillStyle = '#8C352E';
      ctx.arc(faceX, -24.5, 1.9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (expression === 'smirk') {
      ctx.moveTo(faceX - 2, -24.8);
      ctx.quadraticCurveTo(faceX + 0.6, -24.4, faceX + 2.8, -26);
      ctx.stroke();
    } else if (expression === 'focused' || expression === 'neutral') {
      ctx.moveTo(faceX - 2.2, -24.8); ctx.lineTo(faceX + 2.2, -24.8); ctx.stroke();
    } else {
      ctx.moveTo(faceX - 2.6, -25.2);
      ctx.quadraticCurveTo(faceX, -22.8, faceX + 2.6, -25.2);
      ctx.stroke();
    }
  }

  ctx.restore();
}

export function drawPortrait(canvas, style, opts = {}) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  // Crisp warm cream card or sage cutout backdrop
  ctx.fillStyle = opts.fullBody ? '#F8F5EC' : '#8B9A7B';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  if (opts.fullBody) {
    drawHumanCharacter(ctx, canvas.width / 2, canvas.height - 15, style, {
      dir: 'down',
      expression: style.mood || 'smile',
      mug: style.id === 'mitch' || style.id === 'chloe',
      scale: Math.min(canvas.width / 34, canvas.height / 64),
    });
  } else {
    drawHumanCharacter(ctx, canvas.width / 2, canvas.height - 6, style, {
      dir: 'down',
      expression: style.mood || 'smile',
      scale: 1.18,
    });
  }
}
