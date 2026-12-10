// Static table art. One job: the cabinet, lava, steel, panels and recesses that never move.

import { WIDTH, HEIGHT } from './config.js';
import { TABLE } from './table.js';
import { createRandom, range } from './rng.js';

function rr(c, x, y, w, h, radius) {
  c.beginPath();
  c.moveTo(x + radius, y);
  c.arcTo(x + w, y, x + w, y + h, radius);
  c.arcTo(x + w, y + h, x, y + h, radius);
  c.arcTo(x, y + h, x, y, radius);
  c.arcTo(x, y, x + w, y, radius);
  c.closePath();
}

function screw(c, x, y, r = 3) {
  c.fillStyle = '#1a100b';
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = '#8e6a4c';
  c.lineWidth = 1;
  c.beginPath();
  c.moveTo(x - r * 0.6, y);
  c.lineTo(x + r * 0.6, y);
  c.stroke();
}

function brickColumn(c, x, width, top, bottom, seed) {
  const random = createRandom(seed);
  const gradient = c.createLinearGradient(x, 0, x + width, 0);
  gradient.addColorStop(0, '#1b0d08');
  gradient.addColorStop(0.5, '#33190f');
  gradient.addColorStop(1, '#1b0d08');
  c.fillStyle = gradient;
  c.fillRect(x, top, width, bottom - top);
  c.strokeStyle = 'rgba(255,140,60,0.12)';
  c.lineWidth = 2;
  let y = top;
  while (y < bottom) {
    const h = range(random, 42, 68);
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + width, y);
    c.stroke();
    const seam = x + range(random, 0.3, 0.7) * width;
    c.beginPath();
    c.moveTo(seam, y);
    c.lineTo(seam, Math.min(bottom, y + h));
    c.stroke();
    y += h;
  }
  c.fillStyle = 'rgba(0,0,0,0.22)';
  for (let i = 0; i < 18; i += 1) {
    c.fillRect(x + range(random, 0, width), top + range(random, 0, bottom - top), range(random, 3, 10), 1.5);
  }
}

function lavaSeam(c, x, y0, y1, seed) {
  const random = createRandom(seed);
  const gradient = c.createLinearGradient(0, y0, 0, y1);
  gradient.addColorStop(0, 'rgba(255,90,42,0)');
  gradient.addColorStop(0.25, 'rgba(255,122,31,0.85)');
  gradient.addColorStop(0.6, 'rgba(255,180,60,0.9)');
  gradient.addColorStop(1, 'rgba(255,60,20,0.1)');
  c.save();
  c.shadowColor = '#ff5a2a';
  c.shadowBlur = 18;
  c.strokeStyle = gradient;
  c.lineWidth = range(random, 2, 5);
  c.beginPath();
  c.moveTo(x, y0);
  for (let y = y0; y < y1; y += 24) {
    c.lineTo(x + Math.sin(y * 0.06 + seed) * range(random, 1, 4), y);
  }
  c.stroke();
  c.restore();
}

function playfieldPath(c) {
  const pts = [
    [64, 330], [70, 262], [96, 205], [142, 158], [205, 124], [292, 103],
    [400, 94], [520, 91], [650, 92], [770, 96], [872, 108], [954, 132],
    [1018, 168], [1062, 218], [1088, 282], [1096, 340], [1096, 620],
    [1040, 676], [955, 705], [858, 713], [740, 718], [664, 722], [496, 722],
    [420, 718], [300, 713], [205, 705], [120, 676], [64, 620],
  ];
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i += 1) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath();
}

function paintLava(c) {
  const random = createRandom(31);
  c.save();
  playfieldPath(c);
  c.clip();
  const base = c.createLinearGradient(0, 90, 0, 720);
  base.addColorStop(0, '#3b1c12');
  base.addColorStop(0.35, '#472115');
  base.addColorStop(0.7, '#34160f');
  base.addColorStop(1, '#24100b');
  c.fillStyle = base;
  c.fillRect(64, 88, 1032, 636);

  // Warm haze pockets.
  const haze = [[240, 560, 210], [860, 590, 200], [580, 300, 260], [360, 180, 150], [940, 200, 140]];
  for (const [x, y, r] of haze) {
    const glow = c.createRadialGradient(x, y, 10, x, y, r);
    glow.addColorStop(0, 'rgba(255,110,40,0.16)');
    glow.addColorStop(1, 'rgba(255,110,40,0)');
    c.fillStyle = glow;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  }

  // Lava pools under the lower rails and along the base.
  const pools = [
    [150, 660, 150, 60], [1000, 670, 120, 48], [360, 690, 120, 34], [820, 696, 110, 30],
    [70, 380, 40, 150],
  ];
  for (const [x, y, rx, ry] of pools) {
    const pool = c.createRadialGradient(x, y, 4, x, y, Math.max(rx, ry));
    pool.addColorStop(0, 'rgba(255,228,150,0.95)');
    pool.addColorStop(0.35, 'rgba(255,140,40,0.95)');
    pool.addColorStop(0.75, 'rgba(210,50,16,0.8)');
    pool.addColorStop(1, 'rgba(90,20,8,0)');
    c.fillStyle = pool;
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    c.fill();
  }

  // Cooling cracks.
  for (let i = 0; i < 18; i += 1) {
    let x = range(random, 90, 1060);
    let y = range(random, 150, 700);
    c.beginPath();
    c.moveTo(x, y);
    const length = Math.floor(range(random, 3, 7));
    for (let j = 0; j < length; j += 1) {
      x += range(random, -46, 46);
      y += range(random, 8, 40);
      c.lineTo(x, y);
    }
    c.save();
    c.strokeStyle = 'rgba(255,90,30,0.5)';
    c.shadowColor = '#ff5a2a';
    c.shadowBlur = 10;
    c.lineWidth = range(random, 1, 2.4);
    c.stroke();
    c.restore();
  }

  // Charred plates and slag.
  const plates = [[250, 590, 120, 52], [700, 560, 150, 46], [480, 410, 170, 60], [900, 430, 130, 70], [180, 300, 100, 60]];
  for (const [x, y, w, h] of plates) {
    c.save();
    c.translate(x, y);
    c.rotate(range(random, -0.2, 0.2));
    c.fillStyle = 'rgba(20,11,7,0.55)';
    rr(c, 0, 0, w, h, 10);
    c.fill();
    c.strokeStyle = 'rgba(255,150,80,0.12)';
    c.lineWidth = 1.5;
    c.stroke();
    c.restore();
  }

  // Center forge channel behind the pop bumpers.
  const channel = c.createLinearGradient(430, 0, 730, 0);
  channel.addColorStop(0, 'rgba(255,120,30,0)');
  channel.addColorStop(0.5, 'rgba(255,150,60,0.22)');
  channel.addColorStop(1, 'rgba(255,120,30,0)');
  c.fillStyle = channel;
  c.beginPath();
  c.ellipse(580, 360, 180, 96, 0, 0, Math.PI * 2);
  c.fill();

  // Coal chunks.
  for (let i = 0; i < 40; i += 1) {
    const x = range(random, 80, 1080);
    const y = range(random, 600, 712);
    const size = range(random, 2, 7);
    c.fillStyle = i % 5 === 0 ? 'rgba(255,120,40,0.7)' : 'rgba(15,9,6,0.8)';
    c.beginPath();
    c.arc(x, y, size, 0, Math.PI * 2);
    c.fill();
  }
  c.restore();
}

function paintWalls(c) {
  const draw = (wall, width, color, alpha = 1) => {
    c.globalAlpha = alpha;
    c.strokeStyle = color;
    c.lineWidth = width;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(wall.ax, wall.ay);
    c.lineTo(wall.bx, wall.by);
    c.stroke();
    c.globalAlpha = 1;
  };
  for (const wall of TABLE.outer) {
    draw(wall, 26, '#160c08');
    draw(wall, 20, '#39241a');
    draw(wall, 8, '#6b4a34');
    draw(wall, 2.5, '#c6915d');
  }
  for (const wall of [...TABLE.walls.filter((w) => w.kind === 'lane' || w.kind === 'metal')]) {
    draw(wall, 12, '#160c08');
    draw(wall, 9, '#4a3123');
    draw(wall, 3, '#a87a4f');
  }
  // Rivets along the rim.
  for (const wall of TABLE.outer) {
    const length = Math.hypot(wall.bx - wall.ax, wall.by - wall.ay);
    const count = Math.max(1, Math.floor(length / 34));
    for (let i = 0; i < count; i += 1) {
      const t = (i + 0.5) / count;
      const x = wall.ax + (wall.bx - wall.ax) * t;
      const y = wall.ay + (wall.by - wall.ay) * t;
      c.fillStyle = '#d7a471';
      c.beginPath();
      c.arc(x, y, 2.2, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = 'rgba(20,10,6,0.5)';
      c.beginPath();
      c.arc(x + 0.8, y + 0.8, 1.1, 0, Math.PI * 2);
      c.fill();
    }
  }
}

function paintLanes(c) {
  // Grooved orbit chutes along both walls.
  for (const side of ['left', 'right']) {
    const x = side === 'left' ? 108 : 1052;
    const gradient = c.createLinearGradient(x - 34, 0, x + 34, 0);
    gradient.addColorStop(0, 'rgba(10,6,4,0.7)');
    gradient.addColorStop(0.5, 'rgba(90,55,36,0.35)');
    gradient.addColorStop(1, 'rgba(10,6,4,0.7)');
    c.fillStyle = gradient;
    c.fillRect(x - 36, 282, 72, 300);
    for (let i = 0; i < 5; i += 1) {
      const y = 560 - i * 58;
      c.strokeStyle = `rgba(255,170,80,${0.18 + i * 0.05})`;
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(x - 16, y + 10);
      c.lineTo(x, y - 4);
      c.lineTo(x + 16, y + 10);
      c.stroke();
    }
    c.fillStyle = 'rgba(255,196,71,0.5)';
    for (let i = 0; i < 8; i += 1) {
      c.beginPath();
      c.arc(x + (side === 'left' ? 34 : -34), 300 + i * 34, 1.6, 0, Math.PI * 2);
      c.fill();
    }
  }
}

function paintSlings(c) {
  const left = [[330, 548], [392, 646], [300, 628]];
  const right = [[830, 548], [768, 646], [860, 628]];
  for (const [points, hot] of [[left, true], [right, true]]) {
    c.beginPath();
    c.moveTo(points[0][0], points[0][1]);
    c.lineTo(points[1][0], points[1][1]);
    c.lineTo(points[2][0], points[2][1]);
    c.closePath();
    const gradient = c.createLinearGradient(points[0][0], points[0][1], points[2][0], points[2][1]);
    gradient.addColorStop(0, '#6d4530');
    gradient.addColorStop(0.5, '#3d2419');
    gradient.addColorStop(1, '#24130d');
    c.fillStyle = gradient;
    c.fill();
    c.strokeStyle = '#1a0e09';
    c.lineWidth = 8;
    c.stroke();
    c.strokeStyle = hot ? '#ff8a3d' : '#ff8a3d';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(points[0][0], points[0][1]);
    c.lineTo(points[1][0], points[1][1]);
    c.stroke();
    c.strokeStyle = 'rgba(255,220,160,0.7)';
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(points[0][0] + 5, points[0][1] + 4);
    c.lineTo(points[1][0] - 6, points[1][1] - 2);
    c.stroke();
    for (const [x, y] of points) screw(c, x, y, 2.6);
    c.fillStyle = 'rgba(255,180,90,0.2)';
    c.beginPath();
    c.arc((points[0][0] + points[1][0] + points[2][0]) / 3, (points[0][1] + points[1][1] + points[2][1]) / 3, 18, 0, Math.PI * 2);
    c.fill();
  }
}

function paintTargetBays(c) {
  for (const target of TABLE.targetDefs) {
    const x = target.x - target.w / 2 - 7;
    const y = target.y - target.h / 2 - 8;
    rr(c, x, y, target.w + 14, target.h + 16, 9);
    c.fillStyle = '#170d08';
    c.fill();
    c.strokeStyle = '#7b563a';
    c.lineWidth = 2;
    c.stroke();
    rr(c, x + 3, y + 3, target.w + 8, target.h + 10, 7);
    c.strokeStyle = 'rgba(255,160,80,0.14)';
    c.lineWidth = 1;
    c.stroke();
    screw(c, x + 6, y + 6, 2.2);
    screw(c, x + target.w + 8, y + 6, 2.2);
    screw(c, x + 6, y + target.h + 10, 2.2);
    screw(c, x + target.w + 8, y + target.h + 10, 2.2);
    // Cooling fins below each bay.
    for (let i = 0; i < 4; i += 1) {
      c.fillStyle = 'rgba(255,140,60,0.18)';
      c.fillRect(target.x - 16 + i * 9, target.y + target.h / 2 + 10, 4, 7);
    }
  }
}

function paintBumpers(c) {
  for (const bumper of TABLE.bumperDefs) {
    const base = c.createRadialGradient(bumper.x, bumper.y, 4, bumper.x, bumper.y, bumper.r + 13);
    base.addColorStop(0, 'rgba(255,150,60,0.28)');
    base.addColorStop(1, 'rgba(20,10,7,0)');
    c.fillStyle = base;
    c.beginPath();
    c.arc(bumper.x, bumper.y, bumper.r + 14, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#1b0f0a';
    c.beginPath();
    c.arc(bumper.x, bumper.y, bumper.r + 7, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = '#8e613f';
    c.lineWidth = 3;
    c.stroke();
    c.strokeStyle = 'rgba(255,180,100,0.35)';
    c.lineWidth = 1;
    c.beginPath();
    c.arc(bumper.x, bumper.y, bumper.r + 2, 0, Math.PI * 2);
    c.stroke();
    for (let i = 0; i < 8; i += 1) {
      const angle = (i / 8) * Math.PI * 2;
      screw(c, bumper.x + Math.cos(angle) * (bumper.r + 8), bumper.y + Math.sin(angle) * (bumper.r + 8), 1.8);
    }
  }
}

function paintAnvil(c) {
  const { x, y } = TABLE.anvil;
  c.save();
  c.translate(x, y);
  c.fillStyle = 'rgba(0,0,0,0.35)';
  c.beginPath();
  c.ellipse(4, 46, 74, 18, 0, 0, Math.PI * 2);
  c.fill();
  // Stump.
  const stump = c.createLinearGradient(-46, 0, 46, 0);
  stump.addColorStop(0, '#3a2114');
  stump.addColorStop(0.5, '#6a3f26');
  stump.addColorStop(1, '#2c180f');
  c.fillStyle = stump;
  rr(c, -46, 16, 92, 44, 8);
  c.fill();
  c.strokeStyle = '#1a0d08';
  c.lineWidth = 4;
  c.stroke();
  // Anvil body.
  c.fillStyle = '#2a211d';
  c.beginPath();
  c.moveTo(-58, -18);
  c.lineTo(44, -18);
  c.lineTo(54, -8);
  c.lineTo(22, 8);
  c.lineTo(22, 20);
  c.lineTo(-32, 20);
  c.lineTo(-32, 8);
  c.lineTo(-58, -6);
  c.closePath();
  c.fill();
  c.strokeStyle = '#0f0a08';
  c.lineWidth = 4;
  c.stroke();
  const face = c.createLinearGradient(0, -24, 0, -12);
  face.addColorStop(0, '#e0c19d');
  face.addColorStop(1, '#8e6b4c');
  c.fillStyle = face;
  rr(c, -58, -24, 102, 8, 3);
  c.fill();
  c.strokeStyle = 'rgba(255,240,200,0.8)';
  c.lineWidth = 1.5;
  c.beginPath();
  c.moveTo(-54, -22);
  c.lineTo(38, -22);
  c.stroke();
  // Horn.
  c.beginPath();
  c.moveTo(-58, -18);
  c.quadraticCurveTo(-82, -14, -76, -2);
  c.quadraticCurveTo(-64, -8, -54, -10);
  c.closePath();
  c.fillStyle = '#3a2d26';
  c.fill();
  c.strokeStyle = '#0f0a08';
  c.lineWidth = 3;
  c.stroke();
  for (let i = 0; i < 3; i += 1) {
    c.fillStyle = 'rgba(255,120,40,0.55)';
    c.fillRect(-30 + i * 22, 26, 8, 2);
  }
  c.restore();
}

function paintSmithArch(c) {
  const { x, y, r } = TABLE.smith;
  c.save();
  const glow = c.createRadialGradient(x, y, r * 0.2, x, y, r + 50);
  glow.addColorStop(0, 'rgba(255,130,50,0.25)');
  glow.addColorStop(1, 'rgba(255,130,50,0)');
  c.fillStyle = glow;
  c.beginPath();
  c.arc(x, y, r + 50, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#24140e';
  c.beginPath();
  c.arc(x, y, r + 16, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = '#5b3d2c';
  c.lineWidth = 12;
  c.stroke();
  c.strokeStyle = '#c08b55';
  c.lineWidth = 3;
  c.stroke();
  c.strokeStyle = 'rgba(255,170,80,0.4)';
  c.lineWidth = 1.5;
  c.beginPath();
  c.arc(x, y, r + 23, 0, Math.PI * 2);
  c.stroke();
  // Rune ticks.
  for (let i = 0; i < 28; i += 1) {
    const angle = (i / 28) * Math.PI * 2;
    const inner = r + 10;
    const outer = r + (i % 4 === 0 ? 21 : 16);
    c.strokeStyle = i % 4 === 0 ? 'rgba(255,200,110,0.8)' : 'rgba(255,160,80,0.32)';
    c.lineWidth = i % 4 === 0 ? 3 : 1.5;
    c.beginPath();
    c.moveTo(x + Math.cos(angle) * inner, y + Math.sin(angle) * inner);
    c.lineTo(x + Math.cos(angle) * outer, y + Math.sin(angle) * outer);
    c.stroke();
  }
  // Hanging chains.
  for (const side of [-1, 1]) {
    c.strokeStyle = '#6b625a';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(x + side * (r + 12), y - r - 6);
    c.lineTo(x + side * (r + 24), 76);
    c.stroke();
    for (let i = 0; i < 4; i += 1) {
      c.fillStyle = '#8e847a';
      c.beginPath();
      c.ellipse(x + side * (r + 14 + i * 3), 96 + i * 20, 4, 7, 0, 0, Math.PI * 2);
      c.fill();
    }
  }
  c.restore();
  c.fillStyle = 'rgba(255,210,130,0.85)';
  c.font = '700 11px "Trebuchet MS", sans-serif';
  c.textAlign = 'center';
  c.fillText('THE MASTER SMITH', x, 82);
  c.textAlign = 'left';
}

function paintHighScores(c) {
  const panel = TABLE.highScorePanel;
  rr(c, panel.x, panel.y, panel.w, panel.h, 8);
  c.fillStyle = 'rgba(20,11,7,0.88)';
  c.fill();
  c.strokeStyle = '#a87a4f';
  c.lineWidth = 2.5;
  c.stroke();
  c.strokeStyle = 'rgba(255,190,110,0.2)';
  c.lineWidth = 1;
  rr(c, panel.x + 4, panel.y + 4, panel.w - 8, panel.h - 8, 6);
  c.stroke();
  screw(c, panel.x + 8, panel.y + 8, 2.4);
  screw(c, panel.x + panel.w - 8, panel.y + 8, 2.4);
  screw(c, panel.x + 8, panel.y + panel.h - 8, 2.4);
  screw(c, panel.x + panel.w - 8, panel.y + panel.h - 8, 2.4);
}

function paintRail(c) {
  // Coolant tank outside the playfield wall.
  rr(c, 1104, 214, 88, 392, 16);
  c.fillStyle = '#1a110d';
  c.fill();
  c.strokeStyle = '#7c5c44';
  c.lineWidth = 4;
  c.stroke();
  const tank = c.createLinearGradient(1110, 0, 1186, 0);
  tank.addColorStop(0, 'rgba(20,80,96,0.9)');
  tank.addColorStop(0.45, 'rgba(75,180,196,0.55)');
  tank.addColorStop(1, 'rgba(14,60,76,0.9)');
  c.fillStyle = tank;
  rr(c, 1114, 296, 68, 266, 12);
  c.fill();
  c.strokeStyle = 'rgba(180,245,255,0.5)';
  c.lineWidth = 1.5;
  rr(c, 1114, 296, 68, 266, 12);
  c.stroke();
  // Coils.
  for (let i = 0; i < 7; i += 1) {
    c.strokeStyle = i % 2 ? '#b9aca3' : '#6f6058';
    c.lineWidth = 4;
    c.beginPath();
    c.ellipse(1112, 330 + i * 32, 8, 12, 0, Math.PI * 0.5, Math.PI * 1.5);
    c.stroke();
  }
  // Bands.
  for (const y of [286, 436, 570]) {
    c.fillStyle = '#3b2b23';
    c.fillRect(1100, y, 96, 10);
    c.strokeStyle = '#a87a4f';
    c.lineWidth = 1.5;
    c.strokeRect(1100, y, 96, 10);
  }
  // Gate pipe from the playfield lane into the tank.
  c.strokeStyle = '#2c1f18';
  c.lineWidth = 18;
  c.beginPath();
  c.moveTo(1092, 505);
  c.lineTo(1112, 505);
  c.stroke();
  c.strokeStyle = 'rgba(130,230,245,0.7)';
  c.lineWidth = 4;
  c.beginPath();
  c.moveTo(1092, 505);
  c.lineTo(1112, 505);
  c.stroke();
  c.fillStyle = '#0f0a08';
  c.beginPath();
  c.arc(1130, 505, 9, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = '#6fd7ff';
  c.lineWidth = 2;
  c.stroke();
  // Floor label plate.
  rr(c, 1110, 580, 76, 26, 6);
  c.fillStyle = 'rgba(8,20,24,0.8)';
  c.fill();
  c.strokeStyle = 'rgba(111,215,255,0.5)';
  c.lineWidth = 1;
  c.stroke();
}

function paintPlunger(c) {
  const lane = TABLE.plunger;
  rr(c, 1184, 548, 58, 170, 8);
  c.fillStyle = '#150d09';
  c.fill();
  c.strokeStyle = '#6b4a34';
  c.lineWidth = 3;
  c.stroke();
  // Spring.
  c.strokeStyle = '#b9aca3';
  c.lineWidth = 3;
  c.beginPath();
  for (let i = 0; i < 46; i += 1) {
    const y = 636 + i * 1.7;
    const x = lane.x + (i % 2 === 0 ? -15 : 15);
    if (i === 0) c.moveTo(x, y);
    else c.lineTo(x, y);
  }
  c.stroke();
  c.fillStyle = '#4a3123';
  rr(c, 1194, 700, 36, 12, 4);
  c.fill();
  c.fillStyle = 'rgba(255,200,120,0.75)';
  c.font = '700 9px "Trebuchet MS", sans-serif';
  c.textAlign = 'center';
  c.fillText('PLUNGE', lane.x, 592);
  c.textAlign = 'left';
}

function paintApron(c) {
  const gradient = c.createLinearGradient(0, 708, 0, 800);
  gradient.addColorStop(0, '#24130c');
  gradient.addColorStop(0.4, '#3a1d12');
  gradient.addColorStop(1, '#1a0d08');
  c.fillStyle = gradient;
  c.fillRect(0, 712, WIDTH, HEIGHT - 712);
  // Hazard stripes at the drain mouth.
  c.save();
  for (let i = 0; i < 8; i += 1) {
    c.fillStyle = i % 2 ? 'rgba(255,170,60,0.65)' : 'rgba(30,15,8,0.8)';
    c.beginPath();
    c.moveTo(500 + i * 20, 716);
    c.lineTo(516 + i * 20, 716);
    c.lineTo(506 + i * 20, 728);
    c.lineTo(490 + i * 20, 728);
    c.closePath();
    c.fill();
  }
  c.restore();
  // Drain mouth.
  const drain = c.createRadialGradient(580, 724, 4, 580, 724, 92);
  drain.addColorStop(0, '#050302');
  drain.addColorStop(0.55, '#3a0f06');
  drain.addColorStop(1, 'rgba(255,90,30,0)');
  c.fillStyle = drain;
  c.beginPath();
  c.ellipse(580, 726, 100, 26, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = 'rgba(255,170,80,0.85)';
  c.font = '700 9px "Trebuchet MS", sans-serif';
  c.textAlign = 'center';
  c.fillText('DRAIN', 580, 709);
  c.textAlign = 'left';
}

function paintSkyline(c) {
  // Volcanic ridges around the Smith, inside the top arch.
  for (const [side, seed] of [[-1, 11], [1, 17]]) {
    const random = createRandom(seed);
    c.beginPath();
    if (side === -1) c.moveTo(70, 300);
    else c.moveTo(1090, 300);
    const startX = side === -1 ? 70 : 1090;
    const endX = side === -1 ? 470 : 690;
    const steps = 7;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const x = startX + (endX - startX) * t;
      const y = 250 - Math.sin(t * Math.PI) * range(random, 90, 130);
      c.lineTo(x, y);
    }
    c.lineTo(endX, 300);
    c.closePath();
    const ridge = c.createLinearGradient(0, 120, 0, 300);
    ridge.addColorStop(0, '#2a1710');
    ridge.addColorStop(1, '#170c08');
    c.fillStyle = ridge;
    c.fill();
    c.strokeStyle = 'rgba(255,120,40,0.35)';
    c.lineWidth = 2;
    c.stroke();
    // Lava streams.
    for (let i = 0; i < 3; i += 1) {
      const x = startX + (endX - startX) * range(random, 0.2, 0.8);
      c.strokeStyle = 'rgba(255,110,35,0.6)';
      c.lineWidth = range(random, 1, 2.5);
      c.beginPath();
      c.moveTo(x, 210);
      c.lineTo(x + range(random, -8, 8), 260);
      c.lineTo(x + range(random, -14, 14), 292);
      c.stroke();
    }
  }
}

export function buildStaticTable() {
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const c = canvas.getContext('2d');
  // Cabinet base.
  const base = c.createLinearGradient(0, 0, 0, HEIGHT);
  base.addColorStop(0, '#31180e');
  base.addColorStop(0.5, '#24120b');
  base.addColorStop(1, '#180c08');
  c.fillStyle = base;
  c.fillRect(0, 0, WIDTH, HEIGHT);

  brickColumn(c, 0, 64, 0, HEIGHT, 5);
  brickColumn(c, 1096, 184, 0, HEIGHT, 9);
  lavaSeam(c, 52, 300, 660, 3);
  lavaSeam(c, 1116, 600, 760, 4);

  paintLava(c);
  paintSkyline(c);
  paintLanes(c);
  paintTargetBays(c);
  paintBumpers(c);
  paintSlings(c);
  paintAnvil(c);
  paintSmithArch(c);
  paintHighScores(c);
  paintRail(c);
  paintPlunger(c);
  paintWalls(c);
  paintApron(c);

  // Panel for the live shot receipt.
  rr(c, 156, 486, 152, 68, 8);
  c.fillStyle = 'rgba(18,10,6,0.85)';
  c.fill();
  c.strokeStyle = '#7b563a';
  c.lineWidth = 1.5;
  c.stroke();
  c.fillStyle = 'rgba(255,190,110,0.7)';
  c.font = '700 8px "Trebuchet MS", sans-serif';
  c.fillText('SHOT RECEIPT', 164, 498);

  // Frame rivets top and bottom.
  for (let x = 28; x < WIDTH; x += 74) {
    screw(c, x, 8, 2.6);
    screw(c, x, HEIGHT - 8, 2.6);
  }

  // Warm vignette to keep the middle lit and the edges forged, not black.
  const vignette = c.createRadialGradient(WIDTH / 2, 390, 260, WIDTH / 2, 400, 780);
  vignette.addColorStop(0, 'rgba(255,160,80,0.05)');
  vignette.addColorStop(0.7, 'rgba(20,8,4,0.05)');
  vignette.addColorStop(1, 'rgba(12,5,3,0.42)');
  c.fillStyle = vignette;
  c.fillRect(0, 0, WIDTH, HEIGHT);

  return canvas;
}
