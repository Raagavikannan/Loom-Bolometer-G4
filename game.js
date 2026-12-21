(()=> {
  const $ = id => document.getElementById(id);
  const c = $('c');
  const x = c.getContext('2d');
  const W = 960, H = 600;
  let level = 1, shots = 0, found = [], pulse = null, active = false, won = false;
  let score = 0, levelAwarded = false;
  let px = 110, py = 520, angle = -0.55, t = 0, threads = [];
  let aimPoint = null, cursorTrail = [];

  const data = {
    0: {
      targets: [[700, 180]],
      b: [[390, 320, 530, 200]],
      threads: []
    },
    1: {
      targets: [[690, 180], [780, 420]],
      b: [[350, 150, 500, 270], [570, 420, 690, 300]],
      threads: []
    },
    2: {
      targets: [[690, 145], [790, 310], [675, 475]],
      b: [[300, 170, 450, 300], [520, 430, 660, 300], [690, 170, 820, 245]],
      threads: [
        { x: 410, y: 200, l: 175, s: 1.3 },
        { x: 610, y: 390, l: 175, s: -1.1 },
        { x: 850, y: 200, l: 180, s: 1.4 }
      ]
    },
    3: {
      targets: [[650, 120], [790, 220], [620, 360], [805, 490]],
      b: [[280, 160, 420, 280], [480, 390, 620, 270], [690, 135, 830, 215], [740, 420, 860, 310]],
      threads: [
        { x: 390, y: 260, l: 210, s: 1.8 },
        { x: 560, y: 180, l: 195, s: -1.7 },
        { x: 700, y: 350, l: 220, s: 1.9 },
        { x: 855, y: 290, l: 190, s: -2.0 }
      ]
    }
  };

  function start(n) {
    level = n;
    shots = 0;
    found = [];
    pulse = null;
    active = true;
    won = false;
    levelAwarded = false;
    px = 110;
    py = 520;
    angle = -0.55;
    aimPoint = null;
    cursorTrail = [];
    threads = data[n].threads.map(a => ({ ...a }));
    $('lv').textContent = n === 0 ? 'TRIAL' : n + ' / 3';
    $('mapped').textContent = '0 / ' + data[n].targets.length;
    $('shots').textContent = '0';
    $('status').textContent = 'SCANNING';
    $('next').hidden = true;
  }

  function show() {
    $('menu').hidden = true;
    $('game').hidden = false;
    score = 0;
    $('points').textContent = '0';
    start(0);
  }

  function fire() {
    if (!active || pulse || won) return;
    shots++;
    $('shots').textContent = shots;
    pulse = {
      x: px,
      y: py,
      vx: Math.cos(angle) * 8,
      vy: Math.sin(angle) * 8,
      trail: [],
      life: 0
    };
  }

  function intersection(ax, ay, bx, by, cx, cy, dx, dy) {
    const den = (bx - ax) * (dy - cy) - (by - ay) * (dx - cx);
    if (Math.abs(den) < 0.001) return null;
    const u = ((cx - ax) * (by - ay) - (cy - ay) * (bx - ax)) / den;
    const v = ((cx - ax) * (dy - cy) - (cy - ay) * (dx - cx)) / den;
    if (u > 0.01 && u <= 1 && v >= 0 && v <= 1) {
      return { u, x: ax + u * (bx - ax), y: ay + u * (by - ay) };
    }
    return null;
  }

  function tick() {
    t += 0.016;
    cursorTrail = cursorTrail.filter(dot => t - dot.time < 1.5);
    if (level >= 2 && active) {
      threads.forEach(a => {
        a.y += a.s;
        if (a.y > 500 || a.y < 100) a.s *= -1;
      });
    }

    if (pulse && active) {
      const p = pulse;
      const nx = p.x + p.vx;
      const ny = p.y + p.vy;
      let hit = null, idx = -1;

      data[level].b.forEach((b, i) => {
        const h = intersection(p.x, p.y, nx, ny, ...b);
        if (h && (!hit || h.u < hit.u)) {
          hit = h;
          idx = i;
        }
      });

      const wall = nx < 20 || nx > 940 || ny < 35 || ny > 580;
      if (hit) {
        p.x = hit.x;
        p.y = hit.y;
        const b = data[level].b[idx];
        const sx = b[2] - b[0], sy = b[3] - b[1];
        let lx = -sy, ly = sx;
        const l = Math.hypot(lx, ly);
        lx /= l;
        ly /= l;
        const d = p.vx * lx + p.vy * ly;
        p.vx -= 2 * d * lx;
        p.vy -= 2 * d * ly;
        p.x += p.vx * 0.5;
        p.y += p.vy * 0.5;
      } else if (wall) {
        p.x = nx;
        p.y = ny;
        if (p.x < 20 || p.x > 940) p.vx *= -1;
        if (p.y < 35 || p.y > 580) p.vy *= -1;
      } else {
        p.x = nx;
        p.y = ny;
      }

      p.trail.push({ x: p.x, y: p.y });
      p.life++;

      if (level >= 2 && threads.some(a => Math.abs(p.x - a.x) < 7 && Math.abs(p.y - a.y) < a.l / 2)) {
        pulse = null;
        $('status').textContent = 'THREAD SNAG';
        setTimeout(() => {
          if (active) $('status').textContent = 'SCANNING';
        }, 700);
      }

      data[level].targets.forEach((s, i) => {
        if (!found.includes(i) && Math.hypot(p.x - s[0], p.y - s[1]) < 25) {
          found.push(i);
          $('mapped').textContent = found.length + ' / ' + data[level].targets.length;
          $('status').textContent = 'HEAT FOUND';
          if (found.length === data[level].targets.length) {
            won = true;
            active = false;
            if (!levelAwarded) {
              levelAwarded = true;
              score += 1000;
              $('points').textContent = score.toLocaleString();
            }
            $('status').textContent = 'COMPLETE +1000';
            $('next').hidden = level === 3;
          }
        }
      });
      if (p.life > 240) pulse = null;
    }

    draw();
    requestAnimationFrame(tick);
  }

  function draw() {
    const g = x.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#14262b');
    g.addColorStop(1, '#070e13');
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);

    x.save();
    x.globalAlpha = 0.14;
    x.strokeStyle = '#8ba99b';
    for (let a = 20; a < W; a += 32) {
      x.beginPath();
      x.moveTo(a, 25);
      x.lineTo(a, 580);
      x.stroke();
    }
    for (let a = 25; a < H; a += 32) {
      x.beginPath();
      x.moveTo(20, a);
      x.lineTo(940, a);
      x.stroke();
    }
    x.restore();

    x.strokeStyle = '#607c78';
    x.lineWidth = 3;
    x.strokeRect(20, 25, 920, 555);
    x.fillStyle = '#afc6ba';
    x.font = '12px monospace';
    x.fillText(
      level === 0 ? 'TRAIL - WARM-UP CHAMBER' :
      level === 1 ? 'LOFT A - CALIBRATION CHAMBER' :
      level === 2 ? 'LOFT B - TANGLE CHAMBER' :
      'LOFT C - TEMPLE OF THREADS',
      38, 50
    );

    if (level === 0) {
      x.fillStyle = '#91a8a1';
      x.font = '11px monospace';
      x.fillText('Aim through the angled bumper, then map the hidden heat source.', 38, 575);
    }

    data[level].b.forEach(b => {
      x.lineWidth = 12;
      x.lineCap = 'round';
      x.strokeStyle = '#c99c5d';
      x.beginPath();
      x.moveTo(b[0], b[1]);
      x.lineTo(b[2], b[3]);
      x.stroke();
      x.strokeStyle = '#fff0c9';
      x.lineWidth = 2;
      x.stroke();
    });

    if (level >= 2) {
      threads.forEach(a => {
        x.strokeStyle = '#ed7589';
        x.lineWidth = 4;
        x.shadowColor = '#ed7589';
        x.shadowBlur = 10;
        x.beginPath();
        x.moveTo(a.x, a.y - a.l / 2);
        x.lineTo(a.x, a.y + a.l / 2);
        x.stroke();
        x.shadowBlur = 0;
      });
    }

    data[level].targets.forEach((s, i) => {
      x.beginPath();
      x.arc(s[0], s[1], found.includes(i) ? 18 : 17, 0, 7);
      x.fillStyle = found.includes(i) ? '#62e6c5' : '#34474a';
      x.shadowColor = found.includes(i) ? '#62e6c5' : 'transparent';
      x.shadowBlur = found.includes(i) ? 20 : 0;
      x.fill();
      x.shadowBlur = 0;
      if (found.includes(i)) {
        x.fillStyle = '#082018';
        x.font = 'bold 14px monospace';
        x.fillText('OK', s[0] - 9, s[1] + 5);
      } else {
        x.strokeStyle = '#718783';
        x.setLineDash([4, 5]);
        x.stroke();
        x.setLineDash([]);
      }
    });

    x.save();
    x.translate(px, py);
    x.rotate(angle);
    x.fillStyle = '#62e6c5';
    x.shadowColor = '#62e6c5';
    x.shadowBlur = 15;
    x.fillRect(-17, -9, 38, 18);
    x.fillStyle = '#eafff8';
    x.fillRect(12, -4, 17, 8);
    x.restore();

    if (pulse) {
      x.beginPath();
      pulse.trail.forEach((a, i) => i ? x.lineTo(a.x, a.y) : x.moveTo(a.x, a.y));
      x.strokeStyle = '#62e6c5';
      x.lineWidth = 3;
      x.shadowColor = '#62e6c5';
      x.shadowBlur = 12;
      x.stroke();
      x.shadowBlur = 0;
      x.beginPath();
      x.arc(pulse.x, pulse.y, 5, 0, 7);
      x.fillStyle = 'white';
      x.fill();
    }

    if (active && !pulse && aimPoint) {
      x.save();
      x.setLineDash([3, 8]);
      x.strokeStyle = 'rgba(255, 75, 88, 0.42)';
      x.lineWidth = 2;
      x.beginPath();
      x.moveTo(px + Math.cos(angle) * 28, py + Math.sin(angle) * 28);
      x.lineTo(aimPoint.x, aimPoint.y);
      x.stroke();
      x.setLineDash([]);

      cursorTrail.forEach(dot => {
        const age = t - dot.time;
        const fade = 1 - age / 1.5;
        x.globalAlpha = fade;
        x.beginPath();
        x.arc(dot.x, dot.y, 4 + fade * 2, 0, Math.PI * 2);
        x.fillStyle = '#ff4b58';
        x.shadowColor = '#ff4b58';
        x.shadowBlur = 14;
        x.fill();
      });

      x.globalAlpha = 1;
      x.shadowBlur = 12;
      x.shadowColor = '#ff4b58';
      x.strokeStyle = '#ff4b58';
      x.lineWidth = 2;
      x.beginPath();
      x.arc(aimPoint.x, aimPoint.y, 10, 0, Math.PI * 2);
      x.stroke();
      x.beginPath();
      x.arc(aimPoint.x, aimPoint.y, 3, 0, Math.PI * 2);
      x.fillStyle = '#ff4b58';
      x.fill();
      x.shadowBlur = 0;
      x.strokeStyle = 'rgba(255, 75, 88, 0.8)';
      x.lineWidth = 1;
      x.beginPath();
      x.moveTo(aimPoint.x - 15, aimPoint.y);
      x.lineTo(aimPoint.x - 6, aimPoint.y);
      x.moveTo(aimPoint.x + 6, aimPoint.y);
      x.lineTo(aimPoint.x + 15, aimPoint.y);
      x.moveTo(aimPoint.x, aimPoint.y - 15);
      x.lineTo(aimPoint.x, aimPoint.y - 6);
      x.moveTo(aimPoint.x, aimPoint.y + 6);
      x.lineTo(aimPoint.x, aimPoint.y + 15);
      x.stroke();
      x.restore();
    }

    if (won) {
      x.fillStyle = '#62e6c5';
      x.font = 'bold 38px sans-serif';
      x.textAlign = 'center';
      x.fillText(level === 0 ? 'TRIAL COMPLETE' : level === 3 ? 'TEMPLE CLEAR' : 'HEAT MAP COMPLETE', 480, 300);
      x.textAlign = 'left';
    }
  }

  c.addEventListener('mousemove', e => {
    if (!pulse && active) {
      const r = c.getBoundingClientRect();
      const mx = (e.clientX - r.left) * W / r.width;
      const my = (e.clientY - r.top) * H / r.height;
      aimPoint = { x: mx, y: my };
      cursorTrail.push({ x: mx, y: my, time: t });
      if (cursorTrail.length > 24) cursorTrail.shift();
      angle = Math.atan2(my - py, mx - px);
    }
  });
  c.addEventListener('click', fire);

  window.addEventListener('keydown', e => {
    if (e.code === 'Space') {
      e.preventDefault();
      fire();
    }
    if (e.key.toLowerCase() === 'r' && !$('game').hidden) start(level);
    if (e.key.toLowerCase() === 'a' || e.key === 'ArrowLeft') px = Math.max(65, px - 18);
    if (e.key.toLowerCase() === 'd' || e.key === 'ArrowRight') px = Math.min(260, px + 18);
    if (e.key.toLowerCase() === 'w' || e.key === 'ArrowUp') angle -= 0.08;
    if (e.key.toLowerCase() === 's' || e.key === 'ArrowDown') angle += 0.08;
  });

  $('play').onclick = show;
  $('help').onclick = () => $('helpText').hidden = !$('helpText').hidden;
  $('restart').onclick = () => {
    if (!$('game').hidden) start(level);
    else show();
  };
  $('back').onclick = () => {
    $('game').hidden = true;
    $('menu').hidden = false;
    active = false;
  };
  $('next').onclick = () => start(level === 0 ? 1 : level === 1 ? 2 : 3);

  requestAnimationFrame(tick);
})();
