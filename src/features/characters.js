/* 2D Vector Cartoon Casual-Game Character Illustrations (Canvas 2D).
   Consistent dark charcoal (#1A1A1A) ink outlines, flat cel-shading, slightly oversized
   expressive heads, distinct noses, expressive cartoon eyes & eyebrows, and lively motion. */

const INK = '#1A1A1A';

function roundRect(ctx, x, y, w, h, r, fill, stroke = INK, lw = 2) {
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

  // Flat cartoon ground shadow
  ctx.fillStyle = 'rgba(26, 26, 26, 0.22)';
  ctx.beginPath();
  ctx.ellipse(0, 15, moving ? 14 : 16, 5.2, 0, 0, Math.PI * 2);
  ctx.fill();

  const swing = moving ? Math.sin(walkPhase) * 7.5 : 0;
  const lean = moving ? (dir === 'left' ? -0.06 : dir === 'right' ? 0.06 : 0) : 0;
  const bob = moving
    ? Math.abs(Math.sin(walkPhase)) * 3.6
    : Math.sin(tsec * 2.6 + seed * 1.3) * 0.9;
  ctx.translate(0, -bob);
  if (lean) ctx.rotate(lean);

  // Legs with ink outline + shoes
  const legL = seated ? 0 : swing;
  const legR = seated ? 0 : -swing;
  const drawLeg = (ox, dx) => {
    const fy = seated ? 8.5 : 11;
    ctx.strokeStyle = INK; ctx.lineWidth = 8.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(ox, 1); ctx.lineTo(ox + dx * 0.55, fy); ctx.stroke();
    ctx.strokeStyle = style.pants || '#3C424A'; ctx.lineWidth = 4.6;
    ctx.beginPath(); ctx.moveTo(ox, 1); ctx.lineTo(ox + dx * 0.55, fy); ctx.stroke();
    ctx.fillStyle = '#2B2420'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(ox + dx * 0.55, fy + 2, 4.4, 2.4, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  };
  drawLeg(-4.6, legL);
  drawLeg(4.6, legR);

  // Lively arms with crisp ink outlines
  const armSwing = moving ? -swing * 0.85 : 0;
  const typeL = typing && !moving ? Math.sin(tsec * 13 + seed) * 2.2 : 0;
  const typeR = typing && !moving ? Math.cos(tsec * 13 + seed) * 2.2 : 0;
  const waveAngle = waving && !moving ? Math.sin(tsec * 9 + seed) * 4.5 : 0;

  const lx = -13.5 - armSwing * 0.45;
  const ly = -3 + armSwing * 0.4 + typeL;
  const rx = waving ? 16 + waveAngle * 0.5 : 13.5 + armSwing * 0.45;
  const ry = waving ? -21 + waveAngle : -3 - armSwing * 0.4 + typeR;

  const drawArm = (sx, sy, ex, ey) => {
    ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
    ctx.strokeStyle = style.shirt; ctx.lineWidth = 4.4;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
    ctx.fillStyle = style.skin; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(ex, ey + 0.8, 3.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  };
  drawArm(-9.5, -15, lx, ly);
  drawArm(9.5, -15, rx, ry);

  // Flat cel-shaded coffee mug prop
  if (mug) {
    const sip = !moving && Math.sin(tsec * 1.4 + seed) > 0.72 ? -3.5 : 0;
    roundRect(ctx, rx - 1, ry - 4.5 + sip, 7.5, 8, 2, '#F4F1EA', INK, 1.6);
    ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
    ctx.strokeRect(rx + 6.5, ry - 2.5 + sip, 2.5, 3.8);
  }

  // Torso (flat cel-shaded business-casual attire with crisp ink outline)
  roundRect(ctx, -11.5, -19, 23, 21.5, 6.5, style.shirt, INK, 2.1);
  // Subtle cel-shade right shadow strip
  ctx.fillStyle = 'rgba(26, 26, 26, 0.12)';
  ctx.beginPath(); ctx.roundRect(3, -17.5, 7, 18.5, 4); ctx.fill();

  // Crisp collar + tie
  if (dir !== 'up') {
    ctx.fillStyle = '#F4F1EA'; ctx.strokeStyle = INK; ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-6, -18.5); ctx.lineTo(0, -12.5); ctx.lineTo(-1, -18.5); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(6, -18.5); ctx.lineTo(0, -12.5); ctx.lineTo(1, -18.5); ctx.closePath(); ctx.fill(); ctx.stroke();
    if (style.tie) {
      ctx.fillStyle = style.tie; ctx.strokeStyle = INK; ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-2, -13.5); ctx.lineTo(2, -13.5); ctx.lineTo(2.8, -3.5); ctx.lineTo(0, -0.5); ctx.lineTo(-2.8, -3.5);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  }

  // Slightly oversized semi-caricatured cartoon head + ears
  const faceX = dir === 'left' ? -2.2 : dir === 'right' ? 2.2 : 0;
  ctx.fillStyle = style.skin; ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.arc(-11.8, -30.5, 2.9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(11.8, -30.5, 2.9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  ctx.fillStyle = style.skin; ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.arc(0, -31.5, 12.2, 0, Math.PI * 2); ctx.fill();
  // Flat cel-shade shadow crescent along lower-right jaw
  ctx.save();
  ctx.clip();
  ctx.fillStyle = 'rgba(110, 71, 48, 0.13)';
  ctx.beginPath(); ctx.arc(5, -27, 11.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.arc(0, -31.5, 12.2, 0, Math.PI * 2); ctx.stroke();

  // Hair silhouettes with bold 2D cartoon ink outlines
  ctx.fillStyle = style.hair; ctx.strokeStyle = INK; ctx.lineWidth = 2;
  if (style.hairStyle === 'bob') {
    ctx.beginPath(); ctx.arc(0, -35.5, 12.6, Math.PI * 0.94, Math.PI * 2.06); ctx.closePath(); ctx.fill(); ctx.stroke();
    roundRect(ctx, -13, -34, 4.4, 13.5, 2.2, style.hair, INK, 1.8);
    roundRect(ctx, 8.6, -34, 4.4, 13.5, 2.2, style.hair, INK, 1.8);
  } else if (style.hairStyle === 'bun') {
    ctx.beginPath(); ctx.arc(0, -47, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -36.5, 12.3, Math.PI * 0.98, Math.PI * 2.02); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (style.hairStyle === 'shaggy') {
    ctx.beginPath(); ctx.arc(0, -36, 12.6, Math.PI * 0.95, Math.PI * 2.05); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-10, -38); ctx.quadraticCurveTo(-2, -34.5, 4, -38.8); ctx.quadraticCurveTo(9, -35.5, 11, -38);
    ctx.lineTo(10, -43); ctx.lineTo(-10, -43); ctx.closePath(); ctx.fill();
  } else if (style.hairStyle === 'parted') {
    ctx.beginPath(); ctx.arc(0, -36.5, 12.3, Math.PI * 0.98, Math.PI * 2.02); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = style.skin; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(0, -47.5); ctx.lineTo(0, -40.5); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.arc(0, -36.5, 12.3, Math.PI * 0.97, Math.PI * 2.03); ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  // Expressive cartoon face (eyes with whites, distinct nose, bold brows & reactions)
  if (dir !== 'up') {
    const blink = ((tsec + seed * 1.7) % 4.3) > 4.14;
    const exL = -4.2 + faceX;
    const exR = 4.2 + faceX;
    const ey = -31.8;

    // Bold expressive eyebrows
    ctx.strokeStyle = INK; ctx.lineWidth = 1.9; ctx.lineCap = 'round';
    ctx.beginPath();
    if (expression === 'surprised') {
      ctx.moveTo(exL - 2.6, ey - 5); ctx.lineTo(exL + 2.3, ey - 5.8);
      ctx.moveTo(exR - 2.3, ey - 5.8); ctx.lineTo(exR + 2.6, ey - 5);
    } else if (expression === 'focused') {
      ctx.moveTo(exL - 2.6, ey - 4.4); ctx.lineTo(exL + 2.4, ey - 3.4);
      ctx.moveTo(exR - 2.4, ey - 3.4); ctx.lineTo(exR + 2.6, ey - 4.4);
    } else if (expression === 'smirk') {
      ctx.moveTo(exL - 2.5, ey - 4); ctx.lineTo(exL + 2.2, ey - 4.2);
      ctx.moveTo(exR - 2.2, ey - 5); ctx.lineTo(exR + 2.6, ey - 4.3);
    } else {
      ctx.moveTo(exL - 2.4, ey - 4.2); ctx.lineTo(exL + 2.4, ey - 4.5);
      ctx.moveTo(exR - 2.4, ey - 4.5); ctx.lineTo(exR + 2.4, ey - 4.2);
    }
    ctx.stroke();

    // Cartoon eyes (white sclera + dark pupils + blink)
    if (blink) {
      ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(exL - 2.2, ey); ctx.lineTo(exL + 2.2, ey);
      ctx.moveTo(exR - 2.2, ey); ctx.lineTo(exR + 2.2, ey);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = INK; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(exL, ey, 2.5, 2.7, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(exR, ey, 2.5, 2.7, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.arc(exL + faceX * 0.25, ey + 0.2, 1.35, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(exR + faceX * 0.25, ey + 0.2, 1.35, 0, Math.PI * 2); ctx.fill();
    }

    // Distinct cartoon nose
    ctx.strokeStyle = '#7A4F38'; ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(faceX, ey + 1.4); ctx.quadraticCurveTo(faceX + 1.8, ey + 3.4, faceX - 0.3, ey + 3.8);
    ctx.stroke();

    // Wire-frame cartoon glasses (Dale, Renee, Omar)
    if (style.glasses) {
      ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
      ctx.strokeRect(exL - 3.6, ey - 3, 7.2, 5.8);
      ctx.strokeRect(exR - 3.6, ey - 3, 7.2, 5.8);
      ctx.beginPath(); ctx.moveTo(exL + 3.6, ey - 0.3); ctx.lineTo(exR - 3.6, ey - 0.3); ctx.stroke();
    }

    // Expressive cartoon mouth
    ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
    ctx.beginPath();
    if (expression === 'surprised') {
      ctx.fillStyle = '#8C352E';
      ctx.arc(faceX, -24.5, 2.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (expression === 'smirk') {
      ctx.moveTo(faceX - 2.6, -24.8);
      ctx.quadraticCurveTo(faceX + 1, -24.2, faceX + 3.8, -26.4);
      ctx.stroke();
    } else if (expression === 'focused' || expression === 'neutral') {
      ctx.moveTo(faceX - 3, -24.8); ctx.lineTo(faceX + 3, -24.8); ctx.stroke();
    } else {
      ctx.moveTo(faceX - 3.6, -25.6);
      ctx.quadraticCurveTo(faceX, -22.2, faceX + 3.6, -25.6);
      ctx.stroke();
    }
  }

  ctx.restore();
}

export function drawPortrait(canvas, style) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  // Solid flat sage-green portrait cutout backdrop
  ctx.fillStyle = '#8B9A7B';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  drawHumanCharacter(ctx, canvas.width / 2, canvas.height - 6, style, {
    dir: 'down',
    expression: style.mood || 'smile',
    scale: 1.08,
  });
}
