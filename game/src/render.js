// Drawing the live table. One job: paint the state and every moving part for this frame.

import { WIDTH, HEIGHT, HEATS, ALLOYS, MASTERWORKS, QUENCH } from './config.js';
import {
  TABLE, bumperPayoff, rampPayoff,
} from './table.js';
import { money } from './format.js';
import { flipperTip } from './flippers.js';
import { smithFace } from './smith.js';
import { drawHud, drawTitle, drawGameOver, drawLedger } from './hud.js';

const UI = '"Trebuchet MS", "Segoe UI", sans-serif';
const NUM = '"Trebuchet MS", "Segoe UI", sans-serif';

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

function text(c, str, x, y, size, color, align = 'center', weight = 700, font = UI) {
  c.fillStyle = color;
  c.font = `${weight} ${size}px ${font}`;
  c.textAlign = align;
  c.fillText(str, x, y);
  c.textAlign = 'left';
}

function ambient(c, time) {
  c.save();
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 26; i += 1) {
    const base = i * 97.13;
    const x = 80 + ((base * 7.3) % 1010);
    const rise = (time * (16 + (i % 5) * 7) + base * 3) % 620;
    const y = 700 - rise;
    const alpha = 0.06 + 0.06 * Math.sin(time * 2 + i);
    c.fillStyle = `rgba(255,${120 + (i % 4) * 24},60,${Math.max(0, alpha)})`;
    c.beginPath();
    c.arc(x + Math.sin(time * 1.3 + i) * 9, y, 1.4 + (i % 3), 0, Math.PI * 2);
    c.fill();
  }
  c.restore();
}

function drawHeatLamps(c, run, time) {
  const lamps = TABLE.heatLamps;
  c.strokeStyle = 'rgba(255,190,110,0.25)';
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(lamps[0].x, lamps[0].y);
  for (const lamp of lamps) c.lineTo(lamp.x, lamp.y);
  c.stroke();
  for (let i = 0; i < lamps.length; i += 1) {
    const lamp = lamps[i];
    const heat = HEATS[i];
    const lit = i <= run.heatIndex;
    const current = i === run.heatIndex;
    const w = 58;
    const h = 21;
    const x = lamp.x - w / 2;
    const y = lamp.y - h / 2;
    if (lit) {
      c.save();
      c.shadowColor = heat.color;
      c.shadowBlur = current ? 18 : 8;
      rr(c, x, y, w, h, 10);
      c.fillStyle = current ? heat.color : 'rgba(255,170,80,0.55)';
      c.fill();
      c.restore();
    }
    rr(c, x, y, w, h, 10);
    c.strokeStyle = current ? '#fff6dc' : lit ? 'rgba(255,225,170,0.65)' : 'rgba(255,200,140,0.2)';
    c.lineWidth = current ? 2 : 1;
    c.stroke();
    if (!lit) {
      c.fillStyle = 'rgba(20,12,8,0.35)';
      rr(c, x, y, w, h, 10);
      c.fill();
    }
    text(c, heat.name, lamp.x, lamp.y + 3, 7.5, lit ? '#2a1106' : 'rgba(255,215,160,0.45)', 'center', 800);
    if (current && run.heatIndex < 4) {
      const pulse = 0.5 + 0.5 * Math.sin(time * 4);
      c.strokeStyle = `rgba(255,246,220,${0.25 + pulse * 0.4})`;
      c.lineWidth = 2;
      rr(c, x - 2, y - 2, w + 4, h + 4, 12);
      c.stroke();
    }
  }
}

function drawBumpers(c, run, time) {
  const payoff = bumperPayoff(run.heatIndex);
  for (let i = 0; i < TABLE.bumperDefs.length; i += 1) {
    const bumper = TABLE.bumperDefs[i];
    const pulse = 0.5 + 0.5 * Math.sin(time * 3.1 + i * 1.4);
    const glow = c.createRadialGradient(bumper.x, bumper.y - 6, 2, bumper.x, bumper.y, bumper.r);
    glow.addColorStop(0, `rgba(255,250,220,${0.9})`);
    glow.addColorStop(0.35, `rgba(255,190,80,${0.7 + pulse * 0.2})`);
    glow.addColorStop(1, 'rgba(255,90,30,0.25)');
    c.fillStyle = glow;
    c.beginPath();
    c.arc(bumper.x, bumper.y, bumper.r - 5, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = `rgba(255,235,190,${0.5 + pulse * 0.5})`;
    c.lineWidth = 2.5;
    c.beginPath();
    c.arc(bumper.x, bumper.y, bumper.r - 5, 0, Math.PI * 2);
    c.stroke();
    c.fillStyle = 'rgba(70,24,8,0.82)';
    rr(c, bumper.x - 21, bumper.y - 9, 42, 18, 5);
    c.fill();
    text(c, money(payoff), bumper.x, bumper.y + 4, 10, '#ffe9c4', 'center', 800);
    text(c, `POP ${i + 1}`, bumper.x, bumper.y + 18, 6.5, 'rgba(255,215,160,0.7)', 'center', 700);
    c.strokeStyle = `rgba(255,210,120,${0.1 + pulse * 0.18})`;
    c.lineWidth = 1;
    c.beginPath();
    c.arc(bumper.x, bumper.y, bumper.r + 3 + pulse * 3, 0, Math.PI * 2);
    c.stroke();
  }
}

function drawAlloyBays(c, run, time) {
  for (let i = 0; i < TABLE.targetDefs.length; i += 1) {
    const target = TABLE.targetDefs[i];
    const alloy = ALLOYS[i];
    const collected = run.alloyCollected[i];
    const locked = run.heatIndex + 1 < alloy.unlock;
    const x = target.x - target.w / 2;
    const y = target.y - target.h / 2;
    if (locked) {
      c.fillStyle = '#122630';
      rr(c, x, y, target.w, target.h, 7);
      c.fill();
      c.strokeStyle = 'rgba(120,190,215,0.6)';
      c.lineWidth = 1.5;
      c.stroke();
      c.strokeStyle = 'rgba(160,230,250,0.35)';
      c.beginPath();
      for (let k = 0; k < 3; k += 1) {
        c.moveTo(x + 8, y + 16 + k * 12);
        c.lineTo(x + target.w - 8, y + 16 + k * 12);
      }
      c.stroke();
      text(c, 'LOCKED', target.x, y + 34, 7.5, 'rgba(180,235,250,0.8)', 'center', 800);
      text(c, `HEAT ${alloy.unlock}`, target.x, y + 47, 6.5, 'rgba(180,235,250,0.6)', 'center', 700);
      continue;
    }
    const metal = c.createLinearGradient(x, y, x + target.w, y + target.h);
    metal.addColorStop(0, collected ? '#f2e3c2' : '#b98a5f');
    metal.addColorStop(0.4, collected ? '#d9b27a' : '#8a6044');
    metal.addColorStop(1, collected ? '#8c5a32' : '#4b2c1c');
    c.fillStyle = metal;
    rr(c, x, y, target.w, target.h, 7);
    c.fill();
    c.strokeStyle = collected ? alloy.color : 'rgba(255,200,140,0.4)';
    c.lineWidth = collected ? 2.5 : 1.2;
    c.stroke();
    if (collected) {
      const pulse = 0.5 + 0.5 * Math.sin(time * 2.6 + i);
      c.save();
      c.shadowColor = alloy.color;
      c.shadowBlur = 12 + pulse * 8;
      c.strokeStyle = `rgba(255,246,220,${0.5 + pulse * 0.4})`;
      c.lineWidth = 1.5;
      rr(c, x + 3, y + 3, target.w - 6, target.h - 6, 5);
      c.stroke();
      c.restore();
    }
    text(c, alloy.id, target.x, y + 12, 7.5, '#2a1309', 'center', 800);
    text(c, alloy.symbol, target.x, y + 30, 16, collected ? '#2a1309' : '#f7e8c8', 'center', 900, NUM);
    text(c, money(alloy.value), target.x, y + 45, 8, collected ? '#2a1309' : '#ffe9c4', 'center', 800);
    if (collected) {
      text(c, `✓ ${run.alloyHits[i]}`, target.x, y + 56, 7, '#1c4a22', 'center', 800);
    } else {
      text(c, 'HIT', target.x, y + 56, 6.5, 'rgba(255,235,200,0.7)', 'center', 700);
    }
  }
}

function drawAnvil(c, run, time) {
  const x = 160;
  const y = 352;
  const w = 144;
  const h = 54;
  c.fillStyle = 'rgba(18,10,6,0.82)';
  rr(c, x, y, w, h, 7);
  c.fill();
  c.strokeStyle = run.anvil.lit ? '#fff0b8' : 'rgba(200,150,95,0.5)';
  c.lineWidth = run.anvil.lit ? 2 : 1.2;
  c.stroke();
  text(c, 'MASTERWORK ANVIL', x + w / 2, y + 12, 7.5, run.anvil.lit ? '#ffd15c' : 'rgba(255,210,150,0.6)', 'center', 800);
  if (run.anvil.complete) {
    text(c, 'ALL 3 FORGED', x + w / 2, y + 28, 11, '#8dff9e', 'center', 800);
    text(c, 'THE SMITH BOWS', x + w / 2, y + 41, 7, 'rgba(255,230,190,0.7)', 'center', 700);
  } else {
    const work = MASTERWORKS[run.anvil.tier];
    text(c, `${work.name} · ${money(work.value)}`, x + w / 2, y + 26, 10, '#fff4d8', 'center', 800);
    for (let i = 0; i < work.hits; i += 1) {
      c.fillStyle = i < run.anvil.progress ? '#ffd15c' : 'rgba(255,200,120,0.2)';
      rr(c, x + 34 + i * 25, y + 32, 20, 6, 2);
      c.fill();
    }
    text(c, run.anvil.lit ? 'STRIKE THE ANVIL' : 'ALL 6 ALLOYS LIGHT IT', x + w / 2, y + 49, 6.5,
      run.anvil.lit ? '#fff0b8' : 'rgba(255,210,150,0.55)', 'center', 700);
  }
  // Work glow on the anvil face.
  if (run.anvil.lit) {
    const pulse = 0.5 + 0.5 * Math.sin(time * 3.4);
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.fillStyle = `rgba(255,190,80,${0.14 + pulse * 0.12})`;
    c.beginPath();
    c.ellipse(232, 428, 62, 18, 0, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }
}

function drawSmith(c, g, time) {
  const run = g.run;
  const { x, y, r } = TABLE.smith;
  const face = smithFace(run);
  const stageColors = { CALM: '#ffb45e', STERN: '#ffd15c', GRIN: '#fff0b8', FURIOUS: '#fff8dc' };
  const eye = stageColors[face];
  const ball = g.balls.find((item) => item.active && !item.held && !item.onRail);
  const lookX = ball ? Math.max(-5, Math.min(5, (ball.x - x) / 90)) : 0;
  const lookY = ball ? Math.max(-4, Math.min(4, (ball.y - y) / 110)) : 0;

  c.save();
  c.beginPath();
  c.arc(x, y, r - 7, 0, Math.PI * 2);
  c.clip();
  const iron = c.createRadialGradient(x - 20, y - 30, 6, x, y, r);
  iron.addColorStop(0, '#6b5348');
  iron.addColorStop(0.55, '#3b2a23');
  iron.addColorStop(1, '#140c09');
  c.fillStyle = iron;
  c.fillRect(x - r, y - r, r * 2, r * 2);
  // Hammered facets.
  c.strokeStyle = 'rgba(255,190,120,0.05)';
  c.lineWidth = 1;
  for (let i = 0; i < 9; i += 1) {
    c.beginPath();
    c.arc(x + Math.cos(i * 2.1) * 30, y + Math.sin(i * 1.7) * 34, 10 + i * 3, 0, Math.PI * 2);
    c.stroke();
  }
  // Forge sigil on the brow.
  c.strokeStyle = 'rgba(255,180,80,0.55)';
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(x - 12, y - 44);
  c.lineTo(x, y - 52);
  c.lineTo(x + 12, y - 44);
  c.lineTo(x + 8, y - 34);
  c.lineTo(x - 8, y - 34);
  c.closePath();
  c.stroke();
  // Brows.
  c.strokeStyle = '#120b08';
  c.lineWidth = 7;
  c.lineCap = 'round';
  const browTilt = face === 'FURIOUS' ? 6 : face === 'STERN' ? 3 : face === 'GRIN' ? -2 : 0;
  c.beginPath();
  c.moveTo(x - 44, y - 24 + browTilt);
  c.lineTo(x - 14, y - 18 - browTilt);
  c.moveTo(x + 44, y - 24 + browTilt);
  c.lineTo(x + 14, y - 18 - browTilt);
  c.stroke();
  // Eye sockets and glowing eyes.
  for (const side of [-1, 1]) {
    const ex = x + side * 27;
    const ey = y - 8;
    c.fillStyle = '#0e0907';
    c.beginPath();
    c.ellipse(ex, ey, 15, 10, 0, 0, Math.PI * 2);
    c.fill();
    c.save();
    c.shadowColor = eye;
    c.shadowBlur = 14;
    c.fillStyle = eye;
    c.beginPath();
    c.ellipse(ex + lookX, ey + lookY, 5.5, 5.5, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#1a0f08';
    c.beginPath();
    c.arc(ex + lookX + 1.5, ey + lookY, 2.4, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }
  // Nose.
  c.fillStyle = '#241611';
  c.beginPath();
  c.moveTo(x - 6, y - 4);
  c.lineTo(x + 8, y - 4);
  c.lineTo(x + 2, y + 10);
  c.lineTo(x - 8, y + 8);
  c.closePath();
  c.fill();
  c.strokeStyle = 'rgba(255,180,110,0.2)';
  c.lineWidth = 1;
  c.stroke();
  // Mouth changes with patience.
  c.save();
  c.lineCap = 'round';
  if (face === 'FURIOUS') {
    const glow = c.createRadialGradient(x, y + 22, 2, x, y + 22, 26);
    glow.addColorStop(0, 'rgba(255,240,180,0.95)');
    glow.addColorStop(1, 'rgba(255,90,30,0.2)');
    c.fillStyle = glow;
    c.beginPath();
    c.ellipse(x, y + 22, 28, 15, 0, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = '#120b08';
    c.lineWidth = 4;
    c.beginPath();
    c.ellipse(x, y + 21, 27, 14, 0, 0, Math.PI * 2);
    c.stroke();
    c.fillStyle = '#ffe9c4';
    for (let i = 0; i < 5; i += 1) {
      c.beginPath();
      c.moveTo(x - 20 + i * 10, y + 11);
      c.lineTo(x - 16 + i * 10, y + 18);
      c.lineTo(x - 12 + i * 10, y + 11);
      c.fill();
    }
  } else if (face === 'GRIN') {
    c.strokeStyle = '#120b08';
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(x - 24, y + 16);
    c.quadraticCurveTo(x, y + 36, x + 24, y + 16);
    c.stroke();
    c.fillStyle = '#ffe9c4';
    for (let i = 0; i < 4; i += 1) {
      c.fillRect(x - 18 + i * 12, y + 22 + Math.abs(i - 1.5) * 2, 7, 5);
    }
  } else {
    c.strokeStyle = '#120b08';
    c.lineWidth = 6;
    c.beginPath();
    if (face === 'STERN') {
      c.moveTo(x - 22, y + 24);
      c.lineTo(x + 22, y + 22);
    } else {
      c.moveTo(x - 18, y + 22);
      c.quadraticCurveTo(x, y + 27, x + 18, y + 22);
    }
    c.stroke();
  }
  c.restore();
  // Riveted beard.
  c.strokeStyle = '#1c110c';
  c.lineWidth = 4;
  for (let i = -3; i <= 3; i += 1) {
    c.beginPath();
    c.moveTo(x + i * 9, y + 40);
    c.quadraticCurveTo(x + i * 12, y + 58, x + i * 10, y + 72);
    c.stroke();
  }
  c.fillStyle = 'rgba(255,190,90,0.75)';
  for (let i = -3; i <= 3; i += 1) {
    c.beginPath();
    c.arc(x + i * 10, y + 70, 1.8, 0, Math.PI * 2);
    c.fill();
  }
  // Patience printed on the face.
  text(c, `${run.smith.patience}/12`, x, y + 52, 13, '#fff4d8', 'center', 900, NUM);
  text(c, face, x, y + 64, 6.5, 'rgba(255,215,160,0.55)', 'center', 700);
  c.restore();

  // Hammer, always moving.
  const pivotX = x + 116;
  const pivotY = y - 34;
  const angle = 1.15 + Math.sin(time * 2.1) * 0.42;
  const headX = pivotX + Math.cos(angle) * 92;
  const headY = pivotY + Math.sin(angle) * 92;
  c.save();
  c.strokeStyle = '#2a1c15';
  c.lineWidth = 11;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(pivotX, pivotY);
  c.lineTo(headX, headY);
  c.stroke();
  c.strokeStyle = '#8a6a50';
  c.lineWidth = 5;
  c.beginPath();
  c.moveTo(pivotX, pivotY);
  c.lineTo(headX, headY);
  c.stroke();
  c.translate(headX, headY);
  c.rotate(angle + Math.PI / 2);
  c.fillStyle = '#2c211d';
  rr(c, -19, -12, 38, 24, 4);
  c.fill();
  c.strokeStyle = '#c08b55';
  c.lineWidth = 2;
  c.stroke();
  c.fillStyle = 'rgba(255,190,100,0.6)';
  c.fillRect(-15, -2, 30, 2);
  c.restore();
  c.fillStyle = '#3a2a22';
  c.beginPath();
  c.arc(pivotX, pivotY, 7, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = '#c08b55';
  c.lineWidth = 1.5;
  c.stroke();
}

function drawHighScores(c, g) {
  const run = g.run;
  const panel = TABLE.highScorePanel;
  const rows = [...run.highs.map((row) => ({ ...row, you: false }))];
  rows.push({ name: 'YOU', score: run.score, you: true });
  rows.sort((a, b) => b.score - a.score);
  const youIndex = rows.findIndex((row) => row.you);
  const shown = rows.slice(0, 6);
  text(c, 'FORGE RECORDS', panel.x + panel.w / 2, panel.y + 13, 8, 'rgba(255,210,140,0.75)', 'center', 800);
  c.strokeStyle = 'rgba(255,190,110,0.25)';
  c.lineWidth = 1;
  c.beginPath();
  c.moveTo(panel.x + 10, panel.y + 19);
  c.lineTo(panel.x + panel.w - 10, panel.y + 19);
  c.stroke();
  let y = panel.y + 32;
  for (let i = 0; i < shown.length; i += 1) {
    const row = shown[i];
    if (row.you) {
      c.fillStyle = 'rgba(255,190,80,0.22)';
      rr(c, panel.x + 6, y - 9, panel.w - 12, 13, 3);
      c.fill();
    }
    text(c, `${i + 1}`, panel.x + 12, y, 8, row.you ? '#ffd15c' : 'rgba(255,210,150,0.45)', 'left', 700);
    text(c, row.you ? 'YOU' : row.name, panel.x + 26, y, 8.5, row.you ? '#fff4d8' : 'rgba(255,230,190,0.8)', 'left', row.you ? 900 : 700);
    text(c, money(row.score), panel.x + panel.w - 10, y, 8.5, row.you ? '#fff4d8' : 'rgba(255,230,190,0.7)', 'right', 800);
    y += 15;
  }
  const top = rows[0];
  if (!top.you) {
    const chase = Math.min(1, run.score / top.score);
    c.fillStyle = 'rgba(255,200,120,0.15)';
    rr(c, panel.x + 10, panel.y + panel.h - 17, panel.w - 20, 5, 2);
    c.fill();
    c.fillStyle = '#ffd15c';
    rr(c, panel.x + 10, panel.y + panel.h - 17, Math.max(2, (panel.w - 20) * chase), 5, 2);
    c.fill();
    text(c, `#1 ${top.name} ${money(top.score)}`, panel.x + 10, panel.y + panel.h - 20, 6.5, 'rgba(255,210,140,0.6)', 'left', 700);
    text(c, `YOU #${youIndex + 1}`, panel.x + panel.w - 10, panel.y + panel.h - 20, 6.5, '#ffd15c', 'right', 700);
  } else {
    text(c, 'YOU HOLD THE FORGE', panel.x + panel.w / 2, panel.y + panel.h - 8, 7, '#8dff9e', 'center', 800);
  }
}

function drawReceipt(c, g) {
  const run = g.run;
  const entries = run.receipt.slice(0, 3);
  if (!entries.length) {
    text(c, 'AWAITING FIRST STRIKE', 232, 522, 7.5, 'rgba(255,210,150,0.4)', 'center', 700);
    return;
  }
  let y = 512;
  for (const entry of entries) {
    const short = entry.label.length > 19 ? `${entry.label.slice(0, 18)}…` : entry.label;
    text(c, short, 164, y, 7, 'rgba(255,235,200,0.7)', 'left', 600);
    text(c, `+${money(entry.amount)}`, 300, y, 8, '#fff4d8', 'right', 800);
    y += 15;
  }
}

function drawRamps(c, run, time) {
  const payoff = rampPayoff(run.heatIndex);
  for (const ramp of TABLE.ramps) {
    const x = ramp.side === 'left' ? 66 : 1010;
    c.fillStyle = 'rgba(20,10,6,0.6)';
    rr(c, x, 298, 82, 36, 5);
    c.fill();
    c.strokeStyle = 'rgba(255,210,140,0.4)';
    c.lineWidth = 1;
    c.stroke();
    text(c, 'FORGE RAMP', x + 41, 310, 7, 'rgba(255,225,180,0.75)', 'center', 700);
    text(c, money(payoff), x + 41, 324, 11, '#ffe9c4', 'center', 800);
    const pulse = 0.5 + 0.5 * Math.sin(time * 3.8 + ramp.x);
    c.fillStyle = `rgba(255,200,110,${0.3 + pulse * 0.5})`;
    c.beginPath();
    c.moveTo(ramp.x, ramp.y - 10);
    c.lineTo(ramp.x - 6, ramp.y + 2);
    c.lineTo(ramp.x + 6, ramp.y + 2);
    c.closePath();
    c.fill();
  }
}

function drawGate(c, time) {
  const gate = TABLE.gate;
  const pulse = 0.5 + 0.5 * Math.sin(time * 4.2);
  c.save();
  c.globalCompositeOperation = 'lighter';
  c.strokeStyle = `rgba(111,215,255,${0.35 + pulse * 0.5})`;
  c.lineWidth = 3;
  c.beginPath();
  c.arc(gate.x, gate.y, gate.r, 0, Math.PI * 2);
  c.stroke();
  c.fillStyle = `rgba(111,215,255,${0.1 + pulse * 0.12})`;
  c.beginPath();
  c.arc(gate.x, gate.y, gate.r - 6, 0, Math.PI * 2);
  c.fill();
  c.restore();
  text(c, 'QUENCH', gate.x, gate.y - 27, 6.5, 'rgba(180,240,250,0.85)', 'center', 800);
}

function drawRail(c, run, time) {
  const q = run.quench;
  const rail = TABLE.rail;
  const offer = q.mode === 'riding' ? q.value : q.mode === 'cooled' ? q.value : q.stand;
  // Value header.
  text(c, 'QUENCH RAIL', rail.x, 224, 7.5, 'rgba(170,240,250,0.75)', 'center', 800);
  text(c, money(offer), rail.x, 246, 17, q.mode === 'cooled' ? '#8ad7ff' : '#d9f7ff', 'center', 900, NUM);
  const floor = run.heatIndex >= 3 ? QUENCH.magmaFloor : QUENCH.floor;
  text(c, `10s · FLOOR ${money(floor)}`, rail.x, 260, 6.5, 'rgba(150,225,240,0.6)', 'center', 700);
  const frac = q.mode === 'riding' ? 1 - q.t / QUENCH.seconds : q.mode === 'cooled' ? 0 : 1 - q.standT / QUENCH.seconds;
  c.fillStyle = 'rgba(111,215,255,0.16)';
  rr(c, rail.x - 34, 268, 68, 5, 2);
  c.fill();
  c.fillStyle = '#6fd7ff';
  rr(c, rail.x - 34, 268, Math.max(2, 68 * Math.max(0, Math.min(1, frac))), 5, 2);
  c.fill();

  // Bubbles in the coolant.
  c.save();
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 12; i += 1) {
    const phase = (time * (12 + i) + i * 47) % 250;
    const bx = 1122 + ((i * 37) % 52);
    const by = 556 - phase;
    c.fillStyle = `rgba(160,240,255,${0.08 + (i % 3) * 0.04})`;
    c.beginPath();
    c.arc(bx, by, 1.5 + (i % 3), 0, Math.PI * 2);
    c.fill();
  }
  c.restore();

  // Offer / cooled plate.
  if (q.mode === 'idle') {
    text(c, 'STANDING OFFER', rail.x, 390, 6.5, 'rgba(160,230,245,0.6)', 'center', 700);
    text(c, money(q.stand), rail.x, 410, 14, '#d9f7ff', 'center', 800, NUM);
    text(c, 'COOLING NOW', rail.x, 424, 6.5, 'rgba(160,230,245,0.5)', 'center', 700);
    text(c, 'RIDE THE RAIL', rail.x, 468, 7, 'rgba(220,250,255,0.7)', 'center', 700);
  } else if (q.mode === 'cooled') {
    text(c, 'COOLED INGOT', rail.x, 386, 7, 'rgba(160,230,245,0.75)', 'center', 700);
    text(c, money(q.value), rail.x, 408, 15, '#8ad7ff', 'center', 800, NUM);
    text(c, 'E BANK · R 5 INGOTS', rail.x, 424, 6.5, 'rgba(180,240,250,0.8)', 'center', 700);
  } else if (q.mode === 'riding') {
    text(c, 'RIDING · COOLING', rail.x, 386, 6.5, 'rgba(160,230,245,0.7)', 'center', 700);
    text(c, 'E QUENCH NOW', rail.x, 424, 7, '#fff4d8', 'center', 800);
  }
  // Rail cradle and cable.
  const rideY = 320 + (q.t / QUENCH.seconds) * 190;
  c.strokeStyle = 'rgba(111,215,255,0.25)';
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(rail.x, 300);
  c.lineTo(rail.x, 540);
  c.stroke();
  if (q.mode === 'riding' || q.mode === 'cooled') {
    const ballY = q.mode === 'cooled' ? 510 : rideY;
    c.strokeStyle = 'rgba(180,245,255,0.7)';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(rail.x, 300);
    c.lineTo(rail.x, ballY - 10);
    c.stroke();
    c.fillStyle = 'rgba(111,215,255,0.25)';
    c.beginPath();
    c.arc(rail.x, ballY, 18, 0, Math.PI * 2);
    c.fill();
  }
  text(c, 'E QUENCH · R REHEAT 5', rail.x - 20, 622, 6.5, 'rgba(160,230,245,0.65)', 'center', 800);
}

function drawOutlanes(c, run) {
  for (const lane of TABLE.outlanes) {
    const used = run.outlane[lane.side];
    c.strokeStyle = used ? 'rgba(255,140,70,0.25)' : 'rgba(141,255,158,0.6)';
    c.lineWidth = 2;
    c.beginPath();
    c.arc(lane.x, lane.y, 16, 0, Math.PI * 2);
    c.stroke();
    text(c, used ? 'USED' : 'KICK', lane.x, lane.y + 3, 6, used ? 'rgba(255,150,90,0.4)' : '#8dff9e', 'center', 800);
  }
}

function drawTicker(c, run) {
  const msg = run.lastEvent.length > 62 ? `${run.lastEvent.slice(0, 61)}…` : run.lastEvent;
  c.fillStyle = 'rgba(18,10,6,0.72)';
  rr(c, TABLE.wizardPanel.x, TABLE.wizardPanel.y, TABLE.wizardPanel.w, 26, 5);
  c.fill();
  c.strokeStyle = 'rgba(255,190,110,0.25)';
  c.lineWidth = 1;
  c.stroke();
  text(c, msg, TABLE.wizardPanel.x + TABLE.wizardPanel.w / 2, TABLE.wizardPanel.y + 16, 7.5,
    run.wizard.active ? '#ffd15c' : 'rgba(255,230,190,0.72)', 'center', 700);
}

function drawFlippers(c, g) {
  for (const side of ['left', 'right']) {
    const flipper = g.flippers[side];
    const tip = flipperTip(flipper);
    const heat = HEATS[g.run.heatIndex];
    // Base bushing.
    c.fillStyle = '#1a0f0a';
    c.beginPath();
    c.arc(flipper.x, flipper.y, 18, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = '#8a6a50';
    c.lineWidth = 2;
    c.stroke();
    // Rubber body.
    c.lineCap = 'round';
    c.strokeStyle = '#130b08';
    c.lineWidth = flipper.radius * 2 + 9;
    c.beginPath();
    c.moveTo(flipper.x, flipper.y);
    c.lineTo(tip.x, tip.y);
    c.stroke();
    const body = c.createLinearGradient(flipper.x, flipper.y - 12, flipper.x, flipper.y + 16);
    body.addColorStop(0, '#d9c7ad');
    body.addColorStop(0.4, '#9a7a5d');
    body.addColorStop(1, '#4a3122');
    c.strokeStyle = body;
    c.lineWidth = flipper.radius * 2 - 2;
    c.beginPath();
    c.moveTo(flipper.x, flipper.y);
    c.lineTo(tip.x, tip.y);
    c.stroke();
    // Hot energy edge.
    if (flipper.energy > 0.02) {
      c.strokeStyle = heat.color;
      c.globalAlpha = 0.35 + flipper.energy * 0.65;
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(flipper.x, flipper.y - 6);
      c.lineTo(tip.x, tip.y - 6);
      c.stroke();
      c.globalAlpha = 1;
    }
    c.fillStyle = '#2c1c13';
    c.beginPath();
    c.arc(flipper.x, flipper.y, 8, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#ffb45e';
    c.beginPath();
    c.arc(flipper.x, flipper.y, 3, 0, Math.PI * 2);
    c.fill();
    // Tip cap.
    c.fillStyle = 'rgba(255,190,100,0.5)';
    c.beginPath();
    c.arc(tip.x, tip.y, 4, 0, Math.PI * 2);
    c.fill();
  }
}

function drawBall(c, g, ball, time) {
  if (!ball.active) return;
  const run = g.run;
  let x = ball.x;
  let y = ball.y;
  if (ball.onRail) {
    x = TABLE.rail.x;
    y = run.quench.mode === 'cooled' ? 510 : 320 + (run.quench.t / QUENCH.seconds) * 190;
  } else if (ball.held) {
    x = TABLE.plunger.x;
    y = TABLE.plunger.y + 10 + Math.sin(time * 5) * 1.5;
  }
  const speed = Math.hypot(ball.vx, ball.vy);
  // Shadow.
  c.save();
  c.fillStyle = 'rgba(0,0,0,0.4)';
  c.beginPath();
  c.ellipse(x + 7, y + 12, 14, 7, 0, 0, Math.PI * 2);
  c.fill();
  c.restore();
  // Trail.
  if (!ball.held && !ball.onRail && speed > 60) {
    c.save();
    c.globalCompositeOperation = 'lighter';
    const trail = ball.trail;
    for (let i = 0; i < trail.length; i += 1) {
      const t = i / Math.max(1, trail.length - 1);
      const point = trail[i];
      const alpha = t * t * 0.42;
      c.fillStyle = `rgba(255,${90 + Math.round(t * 90)},40,${alpha})`;
      c.beginPath();
      c.arc(point.x, point.y, 3 + t * 8, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = `rgba(255,240,190,${alpha * 0.5})`;
      c.beginPath();
      c.arc(point.x, point.y, 1.5 + t * 3, 0, Math.PI * 2);
      c.fill();
    }
    c.restore();
  }
  // Molten ingot.
  c.save();
  c.shadowColor = ball.onRail ? '#6fd7ff' : '#ff7a1f';
  c.shadowBlur = ball.onRail ? 24 : 22;
  const molten = c.createRadialGradient(x - 4, y - 5, 1.5, x, y, 14);
  molten.addColorStop(0, '#fffdf2');
  molten.addColorStop(0.28, '#fff0b8');
  molten.addColorStop(0.62, '#ffc247');
  molten.addColorStop(0.9, '#ff6a20');
  molten.addColorStop(1, '#a82c08');
  c.fillStyle = molten;
  c.beginPath();
  c.arc(x, y, 13, 0, Math.PI * 2);
  c.fill();
  c.shadowBlur = 0;
  c.strokeStyle = 'rgba(255,236,190,0.85)';
  c.lineWidth = 1.2;
  c.stroke();
  // Facet seams.
  c.strokeStyle = 'rgba(120,40,10,0.4)';
  c.lineWidth = 1;
  c.beginPath();
  c.moveTo(x - 8, y + 3);
  c.lineTo(x + 2, y - 8);
  c.lineTo(x + 9, y + 4);
  c.stroke();
  // Hot highlight.
  c.fillStyle = 'rgba(255,255,255,0.9)';
  c.beginPath();
  c.ellipse(x - 4, y - 5, 3.6, 2.4, -0.6, 0, Math.PI * 2);
  c.fill();
  if (ball.onRail) {
    c.strokeStyle = 'rgba(111,215,255,0.8)';
    c.lineWidth = 2;
    c.beginPath();
    c.arc(x, y, 16.5, 0, Math.PI * 2);
    c.stroke();
  }
  c.restore();
}

function drawEffects(c, g, time) {
  const effects = g.effects;
  for (const ring of effects.rings) {
    const t = ring.life / ring.max;
    c.strokeStyle = ring.color;
    c.globalAlpha = t * 0.8;
    c.lineWidth = 2 + t * 3;
    c.beginPath();
    c.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2);
    c.stroke();
    c.globalAlpha = 1;
  }
  for (const particle of effects.particles) {
    const t = particle.life / particle.max;
    c.fillStyle = particle.color;
    c.globalAlpha = Math.min(1, t * 1.5);
    c.beginPath();
    c.arc(particle.x, particle.y, particle.size * t, 0, Math.PI * 2);
    c.fill();
    c.globalAlpha = 1;
  }
  for (const popup of effects.popups) {
    const t = popup.life / popup.max;
    const alpha = Math.min(1, t * 2.2);
    const scale = 1 + (1 - t) * 0.08;
    c.save();
    c.globalAlpha = alpha;
    c.translate(popup.x, popup.y);
    c.scale(scale, scale);
    c.textAlign = 'center';
    c.font = `900 ${popup.size}px ${NUM}`;
    c.lineWidth = 4;
    c.strokeStyle = 'rgba(30,10,4,0.85)';
    c.strokeText(popup.text, 0, 0);
    c.fillStyle = popup.color;
    c.fillText(popup.text, 0, 0);
    if (popup.sub) {
      c.font = `700 ${Math.max(7, popup.size * 0.38)}px ${UI}`;
      c.lineWidth = 3;
      c.strokeText(popup.sub, 0, popup.size * 0.8);
      c.fillStyle = 'rgba(255,240,210,0.92)';
      c.fillText(popup.sub, 0, popup.size * 0.8);
    }
    c.restore();
    c.globalAlpha = 1;
  }
  void time;
}

export function drawScene(c, g, staticCanvas, time) {
  // Every frame starts from a known pen state; labels elsewhere may leave alignment behind.
  c.textAlign = 'left';
  c.globalAlpha = 1;
  c.shadowBlur = 0;
  c.lineWidth = 1;
  c.globalCompositeOperation = 'source-over';
  const shake = g.effects.shake;
  const sx = shake > 0 ? Math.sin(time * 91) * shake * 0.35 : 0;
  const sy = shake > 0 ? Math.cos(time * 77) * shake * 0.3 : 0;
  c.save();
  c.translate(sx, sy);
  c.clearRect(-20, -20, WIDTH + 40, HEIGHT + 40);
  c.drawImage(staticCanvas, 0, 0);
  ambient(c, time);
  drawHeatLamps(c, g.run, time);
  drawBumpers(c, g.run, time);
  drawAlloyBays(c, g.run, time);
  drawAnvil(c, g.run, time);
  drawSmith(c, g, time);
  drawHighScores(c, g);
  drawReceipt(c, g);
  drawRamps(c, g.run, time);
  drawGate(c, time);
  drawRail(c, g.run, time);
  drawOutlanes(c, g.run);
  drawTicker(c, g.run);
  drawFlippers(c, g);
  drawEffects(c, g, time);
  // The molten ingot is the brightest object on the table: nothing paints over it.
  for (const ball of g.balls) drawBall(c, g, ball, time);
  if (g.effects.flash > 0) {
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha = Math.min(0.5, g.effects.flash);
    c.fillStyle = g.effects.flashColor;
    c.fillRect(0, 0, WIDTH, HEIGHT);
    c.restore();
  }
  c.restore();

  drawHud(c, g);
  if (g.run.phase === 'title') drawTitle(c, g, time);
  if (g.run.phase === 'over') drawGameOver(c, g);
  if (g.ledgerOpen) drawLedger(c, g);
}
