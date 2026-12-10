// Edge HUD and screens. One job: everything printed around the table and the proof page.

import { WIDTH, HEIGHT, HUD_TOP, HEATS, ALLOYS, MASTERWORKS, ECONOMY } from './config.js';
import { money, compact, ordinal } from './format.js';
import { highScoreRows, buildLedger } from './ledger.js';
import { anvilStatus } from './masterworks.js';
import { railOfferText } from './quench.js';

const UI = '"Trebuchet MS", "Segoe UI", sans-serif';
const NUM = '"Trebuchet MS", "Segoe UI", sans-serif';

function rr(c, x, y, w, h, radius) {
  c.beginPath();
  c.moveTo(x + radius, y);
  c.arcTo(x + w, y, x + w, y + h, radius);
  c.arcTo(x + w, y + h, x, y + h, radius);
  c.arcTo(x, y + h, x, y, radius);
  c.arcTo(x, y, x + w, y, radius);
  c.closePath();
}

function label(c, text, x, y, size = 9, color = 'rgba(255,210,140,0.72)', align = 'left', weight = 700) {
  c.fillStyle = color;
  c.font = `${weight} ${size}px ${UI}`;
  c.textAlign = align;
  c.fillText(text, x, y);
  c.textAlign = 'left';
}

function value(c, text, x, y, size = 24, color = '#ffe9c4', align = 'left', weight = 800) {
  c.fillStyle = color;
  c.font = `${weight} ${size}px ${NUM}`;
  c.textAlign = align;
  c.fillText(text, x, y);
  c.textAlign = 'left';
}

function pips(c, x, y, count, filled, size, gap, color, dim = 'rgba(255,200,120,0.16)') {
  for (let i = 0; i < count; i += 1) {
    c.fillStyle = i < filled ? color : dim;
    rr(c, x + i * (size + gap), y, size, size * 0.8, 1.6);
    c.fill();
  }
}

function panels(c) {
  const top = c.createLinearGradient(0, 0, 0, HUD_TOP);
  top.addColorStop(0, 'rgba(24,11,6,0.96)');
  top.addColorStop(0.75, 'rgba(34,15,8,0.93)');
  top.addColorStop(1, 'rgba(20,9,5,0.9)');
  c.fillStyle = top;
  c.fillRect(0, 0, WIDTH, HUD_TOP);
  c.strokeStyle = 'rgba(255,170,80,0.35)';
  c.lineWidth = 1.5;
  c.beginPath();
  c.moveTo(0, HUD_TOP - 0.5);
  c.lineTo(WIDTH, HUD_TOP - 0.5);
  c.stroke();

  const bottom = c.createLinearGradient(0, HEIGHT - 84, 0, HEIGHT);
  bottom.addColorStop(0, 'rgba(20,9,5,0.88)');
  bottom.addColorStop(0.25, 'rgba(34,15,8,0.96)');
  bottom.addColorStop(1, 'rgba(18,8,4,0.98)');
  c.fillStyle = bottom;
  c.fillRect(0, HEIGHT - 84, WIDTH, 84);
  c.strokeStyle = 'rgba(255,170,80,0.3)';
  c.beginPath();
  c.moveTo(0, HEIGHT - 83.5);
  c.lineTo(WIDTH, HEIGHT - 83.5);
  c.stroke();
  // Riveted separator ticks.
  c.fillStyle = 'rgba(255,190,110,0.18)';
  for (let x = 250; x < WIDTH; x += 190) c.fillRect(x, HUD_TOP - 9, 1, 7);
}

function drawTop(c, g) {
  const run = g.run;
  const heat = HEATS[run.heatIndex];
  // Title.
  const titleGradient = c.createLinearGradient(16, 18, 200, 60);
  titleGradient.addColorStop(0, '#fff3cf');
  titleGradient.addColorStop(0.45, '#ffc247');
  titleGradient.addColorStop(1, '#ff7a1f');
  c.save();
  c.textAlign = 'left';
  c.shadowColor = '#ff5a2a';
  c.shadowBlur = 16;
  c.fillStyle = titleGradient;
  c.font = `900 27px ${NUM}`;
  c.fillText('FORGEFIRE', 20, 40);
  c.restore();
  label(c, 'VOLCANO FORGE PINBALL', 21, 55, 8, 'rgba(255,196,120,0.75)');
  label(c, '5 HEATS · 6 ALLOYS · 3 MASTERWORKS · 1 RAIL', 21, 70, 7, 'rgba(255,196,120,0.45)');

  // Score.
  label(c, 'SCORE', 214, 20, 9, 'rgba(255,210,140,0.7)');
  value(c, money(run.score), 214, 53, 30, '#fff4d8');
  const chase = highScoreRows(run);
  if (chase.chasing) {
    label(c, `YOU ${ordinal(chase.youIndex + 1)} · CHASING ${chase.chasing.name} ${compact(chase.chasing.score)}`, 214, 71, 8, '#ffc247');
  } else {
    label(c, `YOU 1st · DEFENDING THE FORGE`, 214, 71, 8, '#8dff9e');
  }

  // Heat pill.
  const pillX = 468;
  const pillY = 9;
  const pillW = 410;
  const pillH = 66;
  const gradient = c.createLinearGradient(pillX, pillY, pillX + pillW, pillY + pillH);
  gradient.addColorStop(0, heat.color);
  gradient.addColorStop(0.62, '#ff9a35');
  gradient.addColorStop(1, '#d2561c');
  c.save();
  c.shadowColor = heat.color;
  c.shadowBlur = 20;
  rr(c, pillX, pillY, pillW, pillH, 12);
  c.fillStyle = gradient;
  c.fill();
  c.restore();
  rr(c, pillX, pillY, pillW, pillH, 12);
  c.strokeStyle = 'rgba(255,236,190,0.85)';
  c.lineWidth = 2;
  c.stroke();
  c.fillStyle = 'rgba(40,14,6,0.9)';
  c.font = `700 9px ${UI}`;
  c.fillText(`HEAT ${run.heatIndex + 1}/5`, pillX + 16, pillY + 18);
  c.font = `900 26px ${NUM}`;
  c.fillText(heat.name, pillX + 16, pillY + 43);
  c.font = `700 8.5px ${UI}`;
  c.fillText(heat.payoff, pillX + 16, pillY + 58);
  // Ladder pips.
  for (let i = 0; i < 5; i += 1) {
    c.fillStyle = i <= run.heatIndex ? 'rgba(48,16,6,0.92)' : 'rgba(255,240,200,0.25)';
    rr(c, pillX + 318 + i * 16, pillY + 14, 11, 24, 2.5);
    c.fill();
  }
  c.fillStyle = 'rgba(48,16,6,0.8)';
  c.font = `700 7px ${UI}`;
  c.fillText('LADDER', pillX + 318, pillY + 50);
  // Pressure bar.
  const pressure = run.heatIndex >= 4 ? 1 : run.pressure / run.pressureNeed;
  c.fillStyle = 'rgba(48,16,6,0.35)';
  rr(c, pillX + 318, pillY + 54, 78, 5, 2);
  c.fill();
  c.fillStyle = 'rgba(48,16,6,0.92)';
  rr(c, pillX + 318, pillY + 54, Math.max(2, 78 * pressure), 5, 2);
  c.fill();

  // Ingots.
  const ix = 892;
  label(c, 'INGOTS', ix, 20, 9);
  value(c, `${run.ingots}`, ix, 52, 28, '#ffd15c');
  c.fillStyle = '#ffb545';
  c.beginPath();
  c.moveTo(ix + 48, 46);
  c.lineTo(ix + 88, 46);
  c.lineTo(ix + 82, 33);
  c.lineTo(ix + 54, 33);
  c.closePath();
  c.fill();
  c.fillStyle = 'rgba(60,20,6,0.55)';
  c.fillRect(ix + 56, 38, 26, 2.5);
  label(c, `B ${ECONOMY.extraBall} = EXTRA BALL`, ix, 69, 7.5, 'rgba(255,210,140,0.6)');

  // Smith counter.
  const sx = 1014;
  label(c, "SMITH'S PATIENCE", sx, 20, 8);
  value(c, `${run.smith.patience}/12`, sx, 42, 19, '#fff0b8');
  for (let i = 0; i < 12; i += 1) {
    const col = i % 6;
    const row = Math.floor(i / 6);
    c.fillStyle = i < run.smith.patience ? '#ffc247' : 'rgba(255,200,120,0.16)';
    rr(c, sx + 72 + col * 11, 28 + row * 12, 8, 8, 1.5);
    c.fill();
  }
  label(c, run.smith.patience >= 11 ? 'READY TO BLOW' : `${run.smith.forges} GRAND FORGED`, sx, 69, 7.5, 'rgba(255,210,140,0.6)');

  // Balls.
  const bx = 1170;
  label(c, `BALL ${Math.max(1, run.ballNumber)}`, bx, 20, 9);
  value(c, `${run.ballsLeft}`, bx, 46, 24, '#ffe9c4');
  label(c, 'LEFT', bx + 18, 46, 8, 'rgba(255,210,140,0.6)');
  if (run.ballSave > 0) label(c, `SAVE ${Math.ceil(run.ballSave)}s`, bx, 62, 8, '#8dff9e');
  else label(c, run.wizard.active ? 'MULTIBALL 5×' : 'BALLS', bx, 62, 8, run.wizard.active ? '#ffd15c' : 'rgba(255,210,140,0.4)');
}

function drawBottom(c, g) {
  const run = g.run;
  const y = HEIGHT - 84 + 8;
  // Wizard progress.
  const wx = 20;
  label(c, 'GRAND FORGE WIZARD', wx, y + 9, 8, run.wizard.started ? '#ffd15c' : 'rgba(255,210,140,0.6)');
  const heatDone = Math.min(5, run.heatReached + 1);
  const alloyDone = run.alloyCollected.filter(Boolean).length;
  const mwDone = run.anvil.tier;
  pips(c, wx, y + 16, 5, heatDone, 12, 3, '#ff9f3d');
  pips(c, wx + 82, y + 16, 6, alloyDone, 9, 2, '#ffd15c');
  pips(c, wx + 148, y + 16, 3, mwDone, 12, 3, '#fff0b8');
  if (run.wizard.active) {
    value(c, `${Math.ceil(run.wizard.t)}s ×5`, wx, y + 50, 18, '#fff0b8');
  } else if (run.wizard.started) {
    label(c, 'GRAND FORGE SPENT', wx, y + 38, 8, 'rgba(255,210,140,0.5)');
  } else {
    label(c, '5 HEAT · 6 ALLOY · 3 MW', wx, y + 38, 7.5, 'rgba(255,210,140,0.5)');
  }
  label(c, '60s MULTIBALL · 5×', wx, y + 64, 7.5, 'rgba(255,210,140,0.45)');

  // Alloy row.
  const ax = 252;
  const tileW = 84;
  const gap = 6;
  label(c, `ALLOYS ${alloyDone}/6`, ax, y + 9, 8, 'rgba(255,210,140,0.7)');
  for (let i = 0; i < 6; i += 1) {
    const alloy = ALLOYS[i];
    const x = ax + i * (tileW + gap);
    const collected = run.alloyCollected[i];
    const locked = run.heatIndex + 1 < alloy.unlock;
    c.fillStyle = collected ? 'rgba(255,170,70,0.16)' : 'rgba(20,11,7,0.7)';
    rr(c, x, y + 14, tileW, 48, 5);
    c.fill();
    c.strokeStyle = collected ? alloy.color : locked ? 'rgba(120,170,190,0.35)' : 'rgba(160,120,90,0.3)';
    c.lineWidth = collected ? 1.8 : 1;
    c.stroke();
    label(c, alloy.id, x + 5, y + 25, 7.5, locked ? 'rgba(150,200,220,0.7)' : alloy.color);
    value(c, money(alloy.value), x + 5, y + 40, 9.5, collected ? '#fff4d8' : locked ? 'rgba(150,200,220,0.55)' : 'rgba(255,230,190,0.65)', 'left', 700);
    if (locked) {
      label(c, `LOCK · HEAT ${alloy.unlock}`, x + 5, y + 54, 6.5, 'rgba(150,200,220,0.65)');
    } else if (collected) {
      label(c, `✓ ×${run.alloyHits[i]}`, x + tileW - 5, y + 54, 7, '#8dff9e', 'right');
    } else {
      label(c, 'READY', x + 5, y + 54, 6.5, 'rgba(255,210,140,0.5)');
    }
  }

  // Masterworks.
  const mx = 800;
  const status = anvilStatus(run);
  label(c, `MASTERWORKS ${run.anvil.tier}/3`, mx, y + 9, 8);
  for (let i = 0; i < 3; i += 1) {
    const work = MASTERWORKS[i];
    const x = mx + i * 76;
    const done = i < run.anvil.tier;
    const current = i === run.anvil.tier && !run.anvil.complete;
    c.fillStyle = current ? 'rgba(255,190,80,0.18)' : 'rgba(20,11,7,0.7)';
    rr(c, x, y + 14, 70, 48, 5);
    c.fill();
    c.strokeStyle = done ? '#8dff9e' : current ? '#ffd15c' : 'rgba(160,120,90,0.3)';
    c.lineWidth = current ? 1.8 : 1;
    c.stroke();
    label(c, work.name, x + 5, y + 25, 8, done ? '#8dff9e' : current ? '#fff0b8' : 'rgba(255,230,190,0.6)');
    value(c, money(work.value), x + 5, y + 39, 8.5, done ? '#8dff9e' : 'rgba(255,230,190,0.7)', 'left', 700);
    if (current) {
      pips(c, x + 5, y + 46, work.hits, run.anvil.progress, 13, 4, '#ffd15c');
      label(c, status.lit ? 'STRIKE' : 'COLLECT 6', x + 5, y + 60, 6.5, 'rgba(255,210,140,0.7)');
    } else if (done) {
      label(c, 'FORGED', x + 5, y + 54, 7, '#8dff9e');
    } else {
      label(c, 'LOCKED', x + 5, y + 54, 7, 'rgba(150,200,220,0.5)');
    }
  }

  // Quench rail.
  const qx = 1040;
  const offer = railOfferText(run);
  label(c, 'QUENCH RAIL', qx, y + 9, 8, 'rgba(150,230,245,0.8)');
  value(c, money(offer.value), qx, y + 31, 17, offer.color);
  label(c, offer.label, qx, y + 43, 6.5, 'rgba(180,240,250,0.75)');
  const frac = run.quench.mode === 'riding' ? 1 - run.quench.t / 10 : run.quench.mode === 'cooled' ? 0 : 1 - run.quench.standT / 10;
  c.fillStyle = 'rgba(111,215,255,0.18)';
  rr(c, qx, y + 50, 112, 5, 2);
  c.fill();
  c.fillStyle = '#6fd7ff';
  rr(c, qx, y + 50, Math.max(2, 112 * Math.max(0, Math.min(1, frac))), 5, 2);
  c.fill();
  label(c, `E QUENCH · R 5 INGOTS`, qx, y + 64, 6.5, 'rgba(150,230,245,0.55)');

  // Controls.
  const cx = 1170;
  label(c, 'P PROOF', cx, y + 18, 8, '#ffd15c');
  label(c, `B +BALL ${ECONOMY.extraBall}`, cx, y + 32, 8, run.ingots >= ECONOMY.extraBall ? '#8dff9e' : 'rgba(255,210,140,0.45)');
  label(c, 'M MUTE', cx, y + 46, 8, 'rgba(255,210,140,0.6)');
  label(c, 'Z / SPACE / ?', cx, y + 60, 7, 'rgba(255,210,140,0.4)');
}

export function drawHud(c, g) {
  c.textAlign = 'left';
  panels(c);
  drawTop(c, g);
  drawBottom(c, g);
}

export function drawTitle(c, g, time) {
  c.fillStyle = 'rgba(28,12,6,0.72)';
  c.fillRect(0, HUD_TOP, WIDTH, HEIGHT - HUD_TOP - 84);
  const x = 214;
  const y = 118;
  const w = 852;
  const h = 530;
  const panel = c.createLinearGradient(x, y, x, y + h);
  panel.addColorStop(0, 'rgba(64,30,17,0.97)');
  panel.addColorStop(0.5, 'rgba(42,19,11,0.97)');
  panel.addColorStop(1, 'rgba(28,12,7,0.98)');
  c.save();
  c.shadowColor = 'rgba(255,120,40,0.5)';
  c.shadowBlur = 34;
  rr(c, x, y, w, h, 20);
  c.fillStyle = panel;
  c.fill();
  c.restore();
  rr(c, x, y, w, h, 20);
  c.strokeStyle = '#c98a4b';
  c.lineWidth = 3;
  c.stroke();
  rr(c, x + 7, y + 7, w - 14, h - 14, 15);
  c.strokeStyle = 'rgba(255,220,160,0.22)';
  c.lineWidth = 1;
  c.stroke();

  // Molten title.
  const title = c.createLinearGradient(x, y + 40, x + w, y + 120);
  title.addColorStop(0, '#fff6dc');
  title.addColorStop(0.35, '#ffd15c');
  title.addColorStop(0.7, '#ff7a1f');
  title.addColorStop(1, '#e03f16');
  c.save();
  c.shadowColor = '#ff5a2a';
  c.shadowBlur = 26;
  c.fillStyle = title;
  c.font = `900 72px ${NUM}`;
  c.textAlign = 'center';
  c.fillText('FORGEFIRE', WIDTH / 2, y + 100);
  c.restore();
  c.textAlign = 'center';
  c.fillStyle = '#ffe9c4';
  c.font = `700 15px ${UI}`;
  c.fillText('VOLCANO FORGE PINBALL', WIDTH / 2, y + 126);
  c.fillStyle = 'rgba(255,200,120,0.7)';
  c.font = `700 10px ${UI}`;
  c.fillText('5 HEATS  ·  6 ALLOYS  ·  3 MASTERWORKS  ·  1 QUENCH RAIL  ·  1 MASTER SMITH', WIDTH / 2, y + 146);

  const colA = x + 44;
  const colB = x + 448;
  let cy = y + 184;
  c.textAlign = 'left';
  label(c, 'THE FIVE HEATS', colA, cy, 10, '#ffc247');
  label(c, 'THE SIX ALLOYS', colB, cy, 10, '#ffc247');
  cy += 18;
  for (let i = 0; i < 5; i += 1) {
    c.fillStyle = i <= g.run.heatIndex ? HEATS[i].color : 'rgba(255,180,90,0.35)';
    rr(c, colA, cy - 8, 8, 8, 2);
    c.fill();
    label(c, `${i + 1}. ${HEATS[i].name}`, colA + 15, cy, 9, '#ffe9c4');
    label(c, HEATS[i].payoff.replace('RULE: ', ''), colA + 15, cy + 11, 7.5, 'rgba(255,210,150,0.55)');
    cy += 26;
  }
  let dy = y + 202;
  for (let i = 0; i < 6; i += 1) {
    const alloy = ALLOYS[i];
    c.fillStyle = alloy.color;
    rr(c, colB, dy - 8, 8, 8, 2);
    c.fill();
    label(c, alloy.id, colB + 15, dy, 9, alloy.color);
    label(c, `${money(alloy.value)} · HEAT ${alloy.unlock}+`, colB + 82, dy, 8, 'rgba(255,225,180,0.65)');
    dy += 20;
  }
  label(c, 'MASTERWORK ANVIL', colB, dy + 8, 10, '#ffc247');
  label(c, 'DAGGER 100,000 → SWORD 250,000 → CROWN 1,000,000', colB, dy + 23, 8, 'rgba(255,225,180,0.7)');
  label(c, 'SMITH 12/12 = GRAND MASTERWORK 2,500,000', colB, dy + 37, 8, 'rgba(255,225,180,0.7)');

  // Lower strip: the rail and wizard story.
  const stripY = y + 366;
  c.fillStyle = 'rgba(18,9,6,0.6)';
  rr(c, x + 30, stripY, w - 60, 86, 10);
  c.fill();
  c.strokeStyle = 'rgba(255,170,80,0.25)';
  c.lineWidth = 1;
  c.stroke();
  label(c, 'QUENCH RAIL', x + 46, stripY + 20, 10, '#6fd7ff');
  label(c, 'Ball on the right rail rides a 10s cooling timer:', x + 46, stripY + 36, 8.5, 'rgba(255,225,180,0.8)');
  label(c, '100,000 → 20,000. E banks the live value, R spends 5 ingots to re-heat.', x + 46, stripY + 50, 8.5, 'rgba(255,225,180,0.8)');
  label(c, 'GRAND FORGE: 5 heats + 6 alloys + 3 masterworks = 60s multiball, every shot 5×.', x + 46, stripY + 66, 8.5, '#ffd15c');

  const pulse = 0.7 + 0.3 * Math.sin(time * 2.4);
  c.textAlign = 'center';
  c.globalAlpha = pulse;
  c.fillStyle = '#fff4d8';
  c.font = `900 20px ${NUM}`;
  c.fillText('PRESS ENTER TO FORGE', WIDTH / 2, y + h - 44);
  c.globalAlpha = 1;
  c.fillStyle = 'rgba(255,210,150,0.7)';
  c.font = `700 9px ${UI}`;
  c.fillText('Z / ← LEFT FLIPPER      ? / → RIGHT FLIPPER      SPACE PLUNGER      E QUENCH      R RE-HEAT      B EXTRA BALL      P PROOF', WIDTH / 2, y + h - 22);
}

export function drawGameOver(c, g) {
  c.fillStyle = 'rgba(30,12,6,0.78)';
  c.fillRect(0, HUD_TOP, WIDTH, HEIGHT - HUD_TOP - 84);
  const x = 340;
  const y = 200;
  const w = 600;
  const h = 340;
  const panel = c.createLinearGradient(x, y, x, y + h);
  panel.addColorStop(0, 'rgba(58,27,15,0.98)');
  panel.addColorStop(1, 'rgba(30,13,7,0.98)');
  c.save();
  c.shadowColor = '#ff5a2a';
  c.shadowBlur = 30;
  rr(c, x, y, w, h, 16);
  c.fillStyle = panel;
  c.fill();
  c.restore();
  rr(c, x, y, w, h, 16);
  c.strokeStyle = '#c98a4b';
  c.lineWidth = 2.5;
  c.stroke();
  c.textAlign = 'center';
  c.fillStyle = '#ffb45e';
  c.font = `900 34px ${NUM}`;
  c.fillText('THE FORGE COOLS', WIDTH / 2, y + 66);
  c.fillStyle = 'rgba(255,225,180,0.75)';
  c.font = `700 10px ${UI}`;
  c.fillText('FINAL SCORE', WIDTH / 2, y + 102);
  c.fillStyle = '#fff4d8';
  c.font = `900 50px ${NUM}`;
  c.fillText(money(g.run.score), WIDTH / 2, y + 154);
  const chase = highScoreRows(g.run);
  c.fillStyle = '#ffc247';
  c.font = `700 12px ${UI}`;
  c.fillText(chase.youIndex === 0 ? 'YOU TOP THE FORGE' : `YOU FINISHED ${ordinal(chase.youIndex + 1)} · ${compact(g.run.score)}`, WIDTH / 2, y + 180);
  c.fillStyle = 'rgba(255,210,150,0.7)';
  c.font = `700 9px ${UI}`;
  c.fillText('P FOR THE FULL PROOF LEDGER', WIDTH / 2, y + 208);
  c.fillStyle = '#fff4d8';
  c.font = `900 18px ${NUM}`;
  c.fillText('PRESS ENTER TO RE-FORGE', WIDTH / 2, y + 268);
  c.fillStyle = 'rgba(255,210,150,0.55)';
  c.font = `700 8px ${UI}`;
  c.fillText('HIGH SCORES: ' + g.run.highs.map((row) => `${row.name} ${compact(row.score)}`).join('  ·  '), WIDTH / 2, y + 300);
  c.textAlign = 'left';
}

export function drawLedger(c, g) {
  const run = g.run;
  c.fillStyle = 'rgba(18,7,4,0.88)';
  c.fillRect(0, 0, WIDTH, HEIGHT);
  const x = 70;
  const y = 44;
  const w = 1140;
  const h = 712;
  // Aged paper.
  const paper = c.createLinearGradient(x, y, x, y + h);
  paper.addColorStop(0, '#f6e3bf');
  paper.addColorStop(0.5, '#eed3a8');
  paper.addColorStop(1, '#d9b184');
  c.save();
  c.shadowColor = 'rgba(0,0,0,0.6)';
  c.shadowBlur = 30;
  rr(c, x, y, w, h, 10);
  c.fillStyle = paper;
  c.fill();
  c.restore();
  rr(c, x, y, w, h, 10);
  c.strokeStyle = '#5a2a15';
  c.lineWidth = 3;
  c.stroke();
  rr(c, x + 8, y + 8, w - 16, h - 16, 7);
  c.strokeStyle = 'rgba(120,60,25,0.45)';
  c.lineWidth = 1;
  c.stroke();
  // Burn marks.
  for (const [bx, by, br] of [[x + 4, y + 4, 34], [x + w - 4, y + h - 4, 42], [x + w - 6, y + 6, 22]]) {
    const burn = c.createRadialGradient(bx, by, 2, bx, by, br);
    burn.addColorStop(0, 'rgba(60,20,8,0.55)');
    burn.addColorStop(1, 'rgba(60,20,8,0)');
    c.fillStyle = burn;
    c.beginPath();
    c.arc(bx, by, br, 0, Math.PI * 2);
    c.fill();
  }

  // Header.
  c.fillStyle = '#3a1809';
  c.font = `900 26px ${NUM}`;
  c.fillText('THE FORGE LEDGER', x + 34, y + 42);
  c.fillStyle = 'rgba(90,42,20,0.75)';
  c.font = `700 9px ${UI}`;
  c.fillText('PROOF OF WORK · EVERY LINE IS A NAMED PAYOFF · EVERY LINE SUMS TO THE SCORE', x + 36, y + 58);
  const chase = highScoreRows(run);
  const ledger = buildLedger(run);
  c.textAlign = 'right';
  c.fillStyle = '#5a2a15';
  c.font = `700 10px ${UI}`;
  c.fillText(`BALL ${Math.max(1, run.ballNumber)} · ${run.ballsLeft} LEFT · ${chase.youIndex === 0 ? '1st' : ordinal(chase.youIndex + 1)} PLACE`, x + w - 34, y + 38);
  c.textAlign = 'left';

  // Score block.
  c.fillStyle = 'rgba(90,42,20,0.68)';
  c.font = `700 10px ${UI}`;
  c.fillText('TOTAL SCORE', x + 36, y + 92);
  c.fillStyle = '#2c1106';
  c.font = `900 52px ${NUM}`;
  c.fillText(money(run.score), x + 34, y + 144);
  c.fillStyle = run.score >= 1400000 ? '#1c5a2a' : '#6b3a16';
  c.font = `700 10px ${UI}`;
  c.fillText(chase.youIndex === 0 ? 'YOU LEAD THE FORGE' : `YOU ${ordinal(chase.youIndex + 1)} · CHASING ${chase.chasing.name} ${money(chase.chasing.score)}`, x + 36, y + 162);

  // Ledger lines.
  const lineX = x + 36;
  const amountX = x + 654;
  let ly = y + 194;
  c.fillStyle = 'rgba(90,42,20,0.75)';
  c.font = `700 9px ${UI}`;
  c.fillText('CATEGORY', lineX, ly);
  c.textAlign = 'right';
  c.fillText('AMOUNT', amountX, ly);
  c.textAlign = 'left';
  c.strokeStyle = 'rgba(90,42,20,0.4)';
  c.lineWidth = 1;
  c.beginPath();
  c.moveTo(lineX, ly + 5);
  c.lineTo(amountX, ly + 5);
  c.stroke();
  ly += 20;
  for (const line of ledger.lines) {
    c.fillStyle = line.amount > 0 ? '#341507' : 'rgba(90,42,20,0.35)';
    c.font = `800 11px ${UI}`;
    c.fillText(line.label, lineX, ly + 10);
    c.fillStyle = line.amount > 0 ? 'rgba(80,38,18,0.82)' : 'rgba(90,42,20,0.3)';
    c.font = `600 9px ${UI}`;
    c.fillText(line.detail, lineX + 172, ly + 10);
    c.fillStyle = line.amount > 0 ? '#2c1106' : 'rgba(90,42,20,0.3)';
    c.font = `800 12px ${UI}`;
    c.textAlign = 'right';
    c.fillText(money(line.amount), amountX, ly + 10);
    c.textAlign = 'left';
    c.strokeStyle = 'rgba(90,42,20,0.13)';
    c.beginPath();
    c.moveTo(lineX, ly + 16);
    c.lineTo(amountX, ly + 16);
    c.stroke();
    ly += 30;
  }
  // Total bar.
  c.fillStyle = '#3a1809';
  rr(c, lineX, ly + 2, amountX - lineX, 34, 5);
  c.fill();
  c.fillStyle = '#ffe9c4';
  c.font = `800 13px ${UI}`;
  c.fillText('TOTAL · 9 LINES SUM EXACTLY', lineX + 12, ly + 24);
  c.font = `900 17px ${NUM}`;
  c.textAlign = 'right';
  c.fillText(money(ledger.total), amountX - 12, ly + 25);
  c.textAlign = 'left';
  c.fillStyle = ledger.exact ? '#1c5a2a' : '#8a1a10';
  c.font = `700 9px ${UI}`;
  c.fillText(ledger.exact ? `VERIFIED · LEDGER ${money(ledger.total)} = SCORE ${money(run.score)}` : `MISMATCH · ${money(ledger.total)} vs ${money(run.score)}`, lineX, ly + 50);

  // Right run sheet.
  const rx = x + 724;
  const rw = w - 724 - 34;
  c.fillStyle = 'rgba(80,38,18,0.12)';
  rr(c, rx - 14, y + 180, rw + 14, 462, 8);
  c.fill();
  c.strokeStyle = 'rgba(90,42,20,0.3)';
  c.stroke();
  let ry = y + 202;
  c.fillStyle = '#3a1809';
  c.font = `900 12px ${UI}`;
  c.fillText('RUN SHEET', rx, ry);
  ry += 18;
  c.font = `700 9px ${UI}`;
  c.fillStyle = 'rgba(90,42,20,0.7)';
  c.fillText('HEAT LADDER', rx, ry);
  ry += 4;
  for (let i = 0; i < 5; i += 1) {
    c.fillStyle = i <= run.heatIndex ? HEATS[i].color : 'rgba(90,42,20,0.18)';
    rr(c, rx + i * 26, ry + 4, 22, 8, 1.5);
    c.fill();
  }
  ry += 26;
  c.fillStyle = 'rgba(90,42,20,0.7)';
  c.fillText(`ALLOYS ${run.alloyCollected.filter(Boolean).length}/6`, rx, ry);
  for (let i = 0; i < 6; i += 1) {
    c.fillStyle = run.alloyCollected[i] ? ALLOYS[i].color : 'rgba(90,42,20,0.18)';
    c.beginPath();
    c.arc(rx + 80 + i * 16, ry - 3, 5, 0, Math.PI * 2);
    c.fill();
  }
  ry += 22;
  c.fillStyle = 'rgba(90,42,20,0.7)';
  c.fillText(`ANVIL ${run.anvil.tier}/3 · SMITH ${run.smith.patience}/12 · ${run.smith.forges} GRAND`, rx, ry);
  ry += 18;
  c.fillText(`INGOTS ${run.ingots} · QUENCH BANKED ${money(run.quench.banked)}`, rx, ry);
  ry += 18;
  c.fillText(`WIZARD ${run.wizard.started ? (run.wizard.active ? 'ACTIVE' : 'SPENT') : 'NOT YET'} · BALLS ${run.ballsLeft}`, rx, ry);
  ry += 26;
  c.fillStyle = '#3a1809';
  c.font = `900 11px ${UI}`;
  c.fillText('LAST SHOTS', rx, ry);
  ry += 16;
  const log = run.shotLog.slice(0, 5);
  if (!log.length) {
    c.fillStyle = 'rgba(90,42,20,0.5)';
    c.font = `600 9px ${UI}`;
    c.fillText('no shots yet', rx, ry);
    ry += 16;
  }
  for (const shot of log) {
    c.fillStyle = '#3a1c0c';
    c.font = `700 9px ${UI}`;
    c.fillText(shot.label.length > 24 ? `${shot.label.slice(0, 23)}…` : shot.label, rx, ry);
    c.textAlign = 'right';
    c.fillStyle = '#2c1106';
    c.font = `800 9px ${UI}`;
    c.fillText(`+${money(shot.amount)}`, rx + rw, ry);
    c.textAlign = 'left';
    ry += 14;
  }
  ry += 6;
  c.fillStyle = '#3a1809';
  c.font = `900 11px ${UI}`;
  c.fillText('HIGH SCORES', rx, ry);
  ry += 15;
  const board = highScoreRows(run).rows.slice(0, 5);
  for (const row of board) {
    c.fillStyle = row.you ? 'rgba(255,170,60,0.28)' : 'transparent';
    if (row.you) c.fillRect(rx - 2, ry - 10, rw + 2, 14);
    c.fillStyle = row.you ? '#3a1809' : 'rgba(90,42,20,0.85)';
    c.font = `${row.you ? 800 : 600} 9px ${UI}`;
    c.fillText(`${row.you ? 'YOU' : row.name}`, rx, ry);
    c.textAlign = 'right';
    c.fillText(money(row.score), rx + rw, ry);
    c.textAlign = 'left';
    ry += 14;
  }
  // Verified stamp.
  c.save();
  c.translate(x + w - 74, y + h - 46);
  c.rotate(-0.12);
  c.strokeStyle = ledger.exact ? 'rgba(28,90,42,0.55)' : 'rgba(138,26,16,0.6)';
  c.lineWidth = 2;
  c.beginPath();
  c.arc(0, 0, 34, 0, Math.PI * 2);
  c.stroke();
  c.fillStyle = ledger.exact ? 'rgba(28,90,42,0.65)' : 'rgba(138,26,16,0.7)';
  c.font = `900 9px ${UI}`;
  c.textAlign = 'center';
  c.fillText(ledger.exact ? 'FORGE' : 'CHECK', 0, -2);
  c.fillText(ledger.exact ? 'VERIFIED' : 'FAILED', 0, 9);
  c.textAlign = 'left';
  c.restore();

  c.fillStyle = 'rgba(90,42,20,0.7)';
  c.font = `700 8px ${UI}`;
  c.fillText('P TO RETURN TO THE TABLE · ALL VALUES ARE ACTUAL AWARDS, ROUNDED TO WHOLE POINTS', rx - 14, y + h - 18);
  c.fillStyle = 'rgba(90,42,20,0.55)';
  c.font = `700 8px ${UI}`;
  c.textAlign = 'right';
  c.fillText('FORGEFIRE · VOLCANO FORGE PINBALL', x + w - 34, y + 72);
  c.textAlign = 'left';
}
