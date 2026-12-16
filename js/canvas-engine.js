/* ==========================================================================
   Atelier 20/10 — Painterly Yozakura Sakura Tree, Mirror Reflection & Stardust
   Pre-rendered blossom sprites for silky 60-144fps GPU-friendly rendering
   ========================================================================== */
(function (global) {
  'use strict';

  const Atelier = (global.Atelier2010 = global.Atelier2010 || {});

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function clamp01(v) {
    return Math.max(0, Math.min(1, v));
  }

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function easeOutBack(t) {
    const c1 = 1.65;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }

  /* Create crisp offscreen sprite for painterly 5-petal sakura blossom */
  function createBlossomSprite(palette) {
    const size = 64;
    const half = size / 2;
    const radius = 25;
    const off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    const ctx = off.getContext('2d');

    ctx.translate(half, half);

    // Subtle soft glow behind each blossom
    const halo = ctx.createRadialGradient(0, 0, 2, 0, 0, radius * 1.15);
    halo.addColorStop(0, palette.glow);
    halo.addColorStop(1, 'transparent');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 1.15, 0, Math.PI * 2);
    ctx.fill();

    // 5 notched sculpted sakura petals with radial gradient
    for (let i = 0; i < 5; i++) {
      ctx.save();
      ctx.rotate(((Math.PI * 2) / 5) * i);
      const grad = ctx.createLinearGradient(0, 0, 0, -radius);
      grad.addColorStop(0, palette.inner);
      grad.addColorStop(0.55, palette.mid);
      grad.addColorStop(1, palette.tip);

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(radius * 0.38, -radius * 0.18, radius * 0.66, -radius * 0.86, radius * 0.14, -radius);
      ctx.lineTo(0, -radius * 0.82);
      ctx.lineTo(-radius * 0.14, -radius);
      ctx.bezierCurveTo(-radius * 0.66, -radius * 0.86, -radius * 0.38, -radius * 0.18, 0, 0);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.restore();
    }

    // Golden stamen filaments + luminous center
    ctx.strokeStyle = palette.stamen;
    ctx.lineWidth = 0.9;
    for (let i = 0; i < 8; i++) {
      const a = ((Math.PI * 2) / 8) * i + 0.2;
      const sx = Math.cos(a) * (radius * 0.34);
      const sy = Math.sin(a) * (radius * 0.34);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(sx, sy);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(sx, sy, 1.3, 0, Math.PI * 2);
      ctx.fillStyle = palette.core;
      ctx.fill();
    }

    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.16, 0, Math.PI * 2);
    ctx.fillStyle = palette.core;
    ctx.fill();

    return off;
  }

  /* 3D tumbling sakura petal */
  function drawSinglePetal(ctx, x, y, size, rotation, tilt, color, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.scale(1, Math.max(0.28, Math.abs(Math.cos(tilt))));

    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.bezierCurveTo(size * 0.78, -size * 0.62, size * 0.68, size * 0.64, 0, size);
    ctx.bezierCurveTo(-size * 0.68, size * 0.64, -size * 0.78, -size * 0.62, 0, -size);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.restore();
  }

  /* ------------------------------------------------------------------------
     1. Full-Viewport Ambient Petals, Golden Fireflies & Cinematic Burst FX
     ------------------------------------------------------------------------ */
  function createAmbientPetals(canvas) {
    const ctx = canvas.getContext('2d');
    const reducedMotion = global.matchMedia('(prefers-reduced-motion: reduce)');

    let width = 0;
    let height = 0;
    let dpr = 1;
    let petals = [];
    let fireflies = [];
    let burstParticles = [];
    let rafId = null;
    let paused = false;
    let lastTime = 0;

    function getColors() {
      const dark = document.documentElement.getAttribute('data-theme') !== 'light';
      return dark
        ? ['rgba(249, 178, 199, 0.72)', 'rgba(236, 121, 156, 0.62)', 'rgba(247, 225, 181, 0.58)', 'rgba(255, 228, 236, 0.64)']
        : ['rgba(232, 134, 162, 0.56)', 'rgba(246, 184, 202, 0.7)', 'rgba(202, 152, 74, 0.42)', 'rgba(206, 98, 130, 0.48)'];
    }

    function spawnPetal(randomY) {
      const colors = getColors();
      const depth = rand(0.55, 1.35);
      return {
        x: rand(-30, width + 30),
        y: randomY ? rand(0, height) : rand(-60, -10),
        size: rand(4.5, 8.8) * depth,
        vx: rand(-12, 26) * depth,
        vy: rand(16, 38) * depth,
        rot: rand(0, Math.PI * 2),
        vrot: rand(-1.3, 1.3),
        tilt: rand(0, Math.PI * 2),
        vtilt: rand(0.9, 2.3),
        swayAmp: rand(12, 28),
        swayFreq: rand(0.5, 1.2),
        phase: rand(0, Math.PI * 2),
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: rand(0.4, 0.85),
      };
    }

    function spawnFirefly(randomY) {
      return {
        x: rand(0, width),
        y: randomY ? rand(0, height) : height + rand(10, 50),
        r: rand(1.1, 2.6),
        vx: rand(-8, 8),
        vy: rand(-18, -6),
        phase: rand(0, Math.PI * 2),
        twinkle: rand(1.4, 3.2),
      };
    }

    function burstFullScreen(originX, originY, count) {
      if (reducedMotion.matches) return;
      const colors = getColors();
      const total = count || 42;
      const ox = typeof originX === 'number' ? originX : width * 0.5;
      const oy = typeof originY === 'number' ? originY : height * 0.48;

      for (let i = 0; i < total; i++) {
        const angle = rand(0, Math.PI * 2);
        const speed = rand(110, 420);
        const isGoldSpark = i % 3 === 0;
        burstParticles.push({
          isSpark: isGoldSpark,
          x: ox + rand(-24, 24),
          y: oy + rand(-24, 24),
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - rand(20, 90),
          gravity: isGoldSpark ? rand(40, 90) : rand(80, 150),
          size: isGoldSpark ? rand(1.8, 3.8) : rand(5.5, 11),
          rot: rand(0, Math.PI * 2),
          vrot: rand(-4, 4),
          tilt: rand(0, Math.PI * 2),
          vtilt: rand(2.2, 4.8),
          color: isGoldSpark ? '#F7E1B5' : colors[Math.floor(Math.random() * colors.length)],
          alpha: 0.96,
          life: 0,
          maxLife: isGoldSpark ? rand(0.9, 1.7) : rand(1.6, 2.9),
        });
      }
      start();
    }

    function sweepTransitionPetals() {
      if (reducedMotion.matches) return;
      const colors = getColors();
      for (let i = 0; i < 24; i++) {
        burstParticles.push({
          isSpark: i % 4 === 0,
          x: rand(-40, width * 0.35),
          y: rand(height * 0.1, height * 0.9),
          vx: rand(280, 620),
          vy: rand(-70, 55),
          gravity: rand(18, 45),
          size: i % 4 === 0 ? rand(2, 3.6) : rand(6, 10.5),
          rot: rand(0, Math.PI * 2),
          vrot: rand(-3.5, 3.5),
          tilt: rand(0, Math.PI * 2),
          vtilt: rand(2.0, 4.5),
          color: i % 4 === 0 ? '#F7E1B5' : colors[Math.floor(Math.random() * colors.length)],
          alpha: 0.92,
          life: 0,
          maxLife: rand(1.1, 1.9),
        });
      }
      start();
    }

    function resize() {
      dpr = Math.min(global.devicePixelRatio || 1, 2);
      width = global.innerWidth;
      height = global.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const petalCount = width < 640 ? 18 : 30;
      const fireflyCount = width < 640 ? 16 : 28;
      if (petals.length !== petalCount) {
        petals = Array.from({ length: petalCount }, function () { return spawnPetal(true); });
      }
      if (fireflies.length !== fireflyCount) {
        fireflies = Array.from({ length: fireflyCount }, function () { return spawnFirefly(true); });
      }
    }

    function tick(now) {
      if (reducedMotion.matches) {
        rafId = null;
        return;
      }

      const dt = Math.min((now - (lastTime || now)) / 1000, 0.05);
      lastTime = now;
      const t = now / 1000;
      const isDark = document.documentElement.getAttribute('data-theme') !== 'light';

      ctx.clearRect(0, 0, width, height);

      if (!paused) {
        // Golden Fireflies / Champagne Stardust
        for (let i = 0; i < fireflies.length; i++) {
          const f = fireflies[i];
          f.x += (f.vx + Math.sin(t * 0.8 + f.phase) * 10) * dt;
          f.y += f.vy * dt;
          if (f.y < -20 || f.x < -20 || f.x > width + 20) {
            fireflies[i] = spawnFirefly(false);
            continue;
          }
          const alpha = (0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * f.twinkle + f.phase))) * (isDark ? 0.9 : 0.45);
          ctx.save();
          ctx.globalAlpha = alpha;
          const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 3.5);
          grad.addColorStop(0, '#FFF4D4');
          grad.addColorStop(0.45, '#E6C78B');
          grad.addColorStop(1, 'transparent');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r * 3.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Ambient Drifting Petals
        for (let i = 0; i < petals.length; i++) {
          const p = petals[i];
          p.y += p.vy * dt;
          p.x += (p.vx + Math.sin(t * p.swayFreq + p.phase) * p.swayAmp) * dt;
          p.rot += p.vrot * dt;
          p.tilt += p.vtilt * dt;

          if (p.y > height + 35 || p.x < -55 || p.x > width + 55) {
            petals[i] = spawnPetal(false);
          }
          drawSinglePetal(ctx, p.x, p.y, p.size, p.rot, p.tilt, p.color, p.alpha);
        }
      }

      // Celebratory Fullscreen Burst Particles (always animate even if ambient paused)
      for (let i = burstParticles.length - 1; i >= 0; i--) {
        const bp = burstParticles[i];
        bp.life += dt;
        if (bp.life >= bp.maxLife) {
          burstParticles.splice(i, 1);
          continue;
        }
        bp.vx *= 0.975;
        bp.vy += bp.gravity * dt;
        bp.x += bp.vx * dt;
        bp.y += bp.vy * dt;
        bp.rot += bp.vrot * dt;
        bp.tilt += bp.vtilt * dt;

        const fade = 1 - Math.pow(bp.life / bp.maxLife, 1.6);
        if (bp.isSpark) {
          ctx.save();
          ctx.globalAlpha = bp.alpha * fade;
          ctx.fillStyle = bp.color;
          ctx.beginPath();
          ctx.arc(bp.x, bp.y, bp.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          drawSinglePetal(ctx, bp.x, bp.y, bp.size, bp.rot, bp.tilt, bp.color, bp.alpha * fade);
        }
      }

      if (paused && burstParticles.length === 0) {
        rafId = null;
        return;
      }

      rafId = global.requestAnimationFrame(tick);
    }

    function start() {
      if (reducedMotion.matches) {
        ctx.clearRect(0, 0, width, height);
        return;
      }
      if (!rafId) {
        lastTime = 0;
        rafId = global.requestAnimationFrame(tick);
      }
    }

    function setPaused(nextPaused) {
      paused = nextPaused;
      if (paused && burstParticles.length === 0) {
        if (rafId) {
          global.cancelAnimationFrame(rafId);
          rafId = null;
        }
        ctx.clearRect(0, 0, width, height);
      } else if (!paused) {
        start();
      }
    }

    function refreshTheme() {
      const colors = getColors();
      petals.forEach(function (p) {
        p.color = colors[Math.floor(Math.random() * colors.length)];
      });
    }

    resize();
    global.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        if (rafId) {
          global.cancelAnimationFrame(rafId);
          rafId = null;
        }
      } else if (!paused || burstParticles.length > 0) {
        start();
      }
    });

    start();

    return {
      setPaused: setPaused,
      refreshTheme: refreshTheme,
      burstFullScreen: burstFullScreen,
      sweepTransitionPetals: sweepTransitionPetals,
      isPaused: function () { return paused; },
    };
  }

  /* ------------------------------------------------------------------------
     2. Hero Painterly Sakura Tree with Luminous Moon Halo & Mirror Reflection
     ------------------------------------------------------------------------ */
  function createSakuraTree(canvas, callbacks) {
    const ctx = canvas.getContext('2d');
    const cb = callbacks || {};
    const reducedMotion = global.matchMedia('(prefers-reduced-motion: reduce)');

    let width = 540;
    let height = 520;
    let dpr = 1;
    let rafId = null;
    let lastTime = 0;
    let elapsed = 0;
    let stage = 'idle';
    let petalsPaused = false;
    let resizeScheduled = false;

    let branches = [];
    let blossoms = [];
    let driftingPetals = [];
    let ripples = [];
    let sparkles = [];
    let treeFireflies = [];
    let sprites = [];
    let pointer = { x: -999, y: -999, active: false };
    let lastTrailTime = 0;

    function getThemeConfig() {
      const dark = document.documentElement.getAttribute('data-theme') !== 'light';
      return {
        dark: dark,
        barkDark: dark ? '#4F2F37' : '#4E3136',
        barkMid: dark ? '#774D57' : '#6F4950',
        barkHighlight: dark ? '#A97882' : '#966A72',
        horizon: dark ? 'rgba(230, 199, 139, 0.52)' : 'rgba(154, 112, 48, 0.44)',
        moonCore: dark ? 'rgba(255, 224, 232, 0.22)' : 'rgba(255, 238, 226, 0.52)',
        moonMid: dark ? 'rgba(236, 122, 156, 0.14)' : 'rgba(244, 174, 194, 0.24)',
        reflectionColor: dark ? 'rgba(242, 139, 168, 0.16)' : 'rgba(214, 118, 146, 0.14)',
        petalColors: dark
          ? ['#FBC2D3', '#EE88A3', '#FFE7EE', '#F3D299']
          : ['#F29DB5', '#DE6B8C', '#FAD6E1', '#D4A559'],
        blossomPalettes: dark
          ? [
              { inner: '#FFF6F9', mid: '#FBC2D3', tip: '#E87396', core: '#FFF3CC', stamen: 'rgba(247,225,181,0.75)', glow: 'rgba(242,139,168,0.3)' },
              { inner: '#FFEBF1', mid: '#F08CA9', tip: '#C73F68', core: '#FFE7A8', stamen: 'rgba(247,225,181,0.75)', glow: 'rgba(214,68,112,0.28)' },
              { inner: '#FFFFFF', mid: '#FCE0E9', tip: '#F39DB8', core: '#F7DFB3', stamen: 'rgba(230,199,139,0.7)', glow: 'rgba(255,220,232,0.25)' },
              { inner: '#FFF5E1', mid: '#F8D49D', tip: '#E39A72', core: '#FFFFFF', stamen: 'rgba(255,244,214,0.8)', glow: 'rgba(247,225,181,0.26)' },
              { inner: '#FFE1EB', mid: '#E3648B', tip: '#A8244D', core: '#FFE8B6', stamen: 'rgba(247,225,181,0.7)', glow: 'rgba(181,39,77,0.26)' },
            ]
          : [
              { inner: '#FFF8FA', mid: '#F9C4D3', tip: '#E07294', core: '#F5C469', stamen: 'rgba(198,142,58,0.65)', glow: 'rgba(232,146,172,0.22)' },
              { inner: '#FFF0F4', mid: '#EB8FA9', tip: '#BE3A61', core: '#F8D58E', stamen: 'rgba(198,142,58,0.65)', glow: 'rgba(190,58,97,0.18)' },
              { inner: '#FFFFFF', mid: '#FDE4EC', tip: '#F0A4BC', core: '#E4B15C', stamen: 'rgba(198,142,58,0.6)', glow: 'rgba(245,190,208,0.22)' },
              { inner: '#FFF8EB', mid: '#F5D6A3', tip: '#DB9A68', core: '#C88D32', stamen: 'rgba(182,126,42,0.6)', glow: 'rgba(220,170,96,0.2)' },
              { inner: '#FCE6EE', mid: '#DC6588', tip: '#9B2142', core: '#F9DDA0', stamen: 'rgba(198,142,58,0.6)', glow: 'rgba(155,33,66,0.18)' },
            ],
      };
    }

    function rebuildSprites() {
      const cfg = getThemeConfig();
      sprites = cfg.blossomPalettes.map(createBlossomSprite);
    }

    function setStage(nextStage) {
      if (stage === nextStage) return;
      stage = nextStage;
      if (typeof cb.onStageChange === 'function') {
        cb.onStageChange(stage);
      }
    }

    function buildGeometry() {
      const baseX = width * 0.5;
      const baseY = height * 0.82;
      const scale = Math.min(width / 520, height / 520);

      function pt(dx, dy) {
        return { x: baseX + dx * scale, y: baseY + dy * scale };
      }

      branches = [
        // Sculpted main trunk with gentle calligraphic S-curve
        { p0: pt(2, 0), p1: pt(24, -135), p2: pt(-8, -252), r0: 15.5 * scale, r1: 4.4 * scale, t0: 0.0, t1: 0.5 },
        // Root flare left & right
        { p0: pt(-2, 0), p1: pt(-14, -4), p2: pt(-26, 2), r0: 7.5 * scale, r1: 1.8 * scale, t0: 0.0, t1: 0.2 },
        { p0: pt(6, 0), p1: pt(18, -3), p2: pt(30, 2), r0: 7.0 * scale, r1: 1.8 * scale, t0: 0.0, t1: 0.2 },
        // Primary Left Bough
        { p0: pt(5, -118), p1: pt(-76, -172), p2: pt(-168, -196), r0: 8.6 * scale, r1: 1.9 * scale, t0: 0.22, t1: 0.7 },
        // Primary Right Bough
        { p0: pt(8, -142), p1: pt(86, -196), p2: pt(172, -210), r0: 8.2 * scale, r1: 1.8 * scale, t0: 0.26, t1: 0.74 },
        // Upper Left Crown Limb
        { p0: pt(-2, -186), p1: pt(-86, -264), p2: pt(-146, -314), r0: 6.4 * scale, r1: 1.4 * scale, t0: 0.38, t1: 0.84 },
        // Upper Right Crown Limb
        { p0: pt(0, -200), p1: pt(76, -280), p2: pt(138, -326), r0: 6.2 * scale, r1: 1.4 * scale, t0: 0.42, t1: 0.87 },
        // Central Crown Spire
        { p0: pt(-5, -238), p1: pt(-16, -312), p2: pt(10, -358), r0: 4.8 * scale, r1: 1.2 * scale, t0: 0.48, t1: 0.92 },
        // Graceful Sub-twigs
        { p0: pt(-92, -172), p1: pt(-130, -226), p2: pt(-176, -252), r0: 3.4 * scale, r1: 1.0 * scale, t0: 0.56, t1: 0.95 },
        { p0: pt(-68, -162), p1: pt(-112, -148), p2: pt(-154, -152), r0: 3.0 * scale, r1: 0.9 * scale, t0: 0.6, t1: 0.97 },
        { p0: pt(92, -192), p1: pt(136, -244), p2: pt(180, -262), r0: 3.4 * scale, r1: 1.0 * scale, t0: 0.58, t1: 0.96 },
        { p0: pt(78, -182), p1: pt(126, -166), p2: pt(160, -168), r0: 2.9 * scale, r1: 0.9 * scale, t0: 0.62, t1: 0.98 },
        { p0: pt(-76, -268), p1: pt(-62, -322), p2: pt(-84, -360), r0: 2.8 * scale, r1: 0.9 * scale, t0: 0.66, t1: 1.0 },
        { p0: pt(68, -278), p1: pt(66, -330), p2: pt(88, -366), r0: 2.8 * scale, r1: 0.9 * scale, t0: 0.68, t1: 1.0 },
      ];

      // Lush, sculpted heart-canopy crown of 460+ painterly blossoms
      const canopyX = baseX;
      const canopyY = baseY - 262 * scale;
      const canopyR = 192 * scale;
      const targetCount = width < 440 ? 310 : 480;
      blossoms = [];

      let attempts = 0;
      while (blossoms.length < targetCount && attempts < targetCount * 14) {
        attempts++;
        const nx = rand(-1.22, 1.22);
        const ny = rand(-1.16, 1.08);
        const heartEq = nx * nx + Math.pow(ny * 1.12 - Math.sqrt(Math.abs(nx)) * 0.43, 2);
        if (heartEq < 0.99) {
          const x = canopyX + nx * canopyR;
          const y = canopyY - ny * canopyR * 0.84;
          const distCenter = Math.hypot(nx, ny);
          blossoms.push({
            x: x,
            y: y,
            size: rand(14, 28) * scale,
            rotation: rand(0, Math.PI * 2),
            spriteIdx: Math.floor(Math.random() * 5),
            alpha: rand(0.76, 0.98),
            delay: clamp01(distCenter * 0.56 + rand(0, 0.44)),
            swayPhase: rand(0, Math.PI * 2),
            swayAmp: rand(1.4, 3.2) * scale,
          });
        }
      }

      blossoms.sort(function (a, b) { return a.size - b.size; });

      // Gentle orbiting golden fireflies inside the sakura showcase
      treeFireflies = Array.from({ length: 18 }, function () {
        return {
          x: rand(width * 0.1, width * 0.9),
          y: rand(height * 0.08, baseY - 12),
          r: rand(1.2, 2.5),
          phase: rand(0, Math.PI * 2),
          speed: rand(0.6, 1.4),
          ampX: rand(10, 28),
          ampY: rand(8, 22),
        };
      });
    }

    function drawBranchSegment(b, progress, cfg) {
      if (progress <= 0) return;
      const steps = 42;
      const maxStep = Math.floor(steps * progress);
      if (maxStep < 1) return;

      let prevX = b.p0.x;
      let prevY = b.p0.y;

      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      const barkGrad = ctx.createLinearGradient(b.p0.x, b.p0.y, b.p2.x, b.p2.y);
      barkGrad.addColorStop(0, cfg.barkDark);
      barkGrad.addColorStop(0.55, cfg.barkMid);
      barkGrad.addColorStop(1, cfg.barkHighlight);

      for (let i = 1; i <= maxStep; i++) {
        const t = i / steps;
        const inv = 1 - t;
        const x = inv * inv * b.p0.x + 2 * inv * t * b.p1.x + t * t * b.p2.x;
        const y = inv * inv * b.p0.y + 2 * inv * t * b.p1.y + t * t * b.p2.y;
        const r = lerp(b.r0, b.r1, t);

        ctx.beginPath();
        ctx.moveTo(prevX, prevY);
        ctx.lineTo(x, y);
        ctx.strokeStyle = barkGrad;
        ctx.lineWidth = Math.max(1.4, r * 2);
        ctx.stroke();

        if (r > 3.2) {
          ctx.beginPath();
          ctx.moveTo(prevX - r * 0.28, prevY);
          ctx.lineTo(x - r * 0.28, y);
          ctx.strokeStyle = cfg.barkHighlight;
          ctx.globalAlpha = 0.22;
          ctx.lineWidth = Math.max(1, r * 0.45);
          ctx.stroke();
          ctx.globalAlpha = 1;
        }

        prevX = x;
        prevY = y;
      }
      ctx.restore();
    }

    function spawnBurst(originX, originY, count) {
      const cfg = getThemeConfig();
      const total = count || 24;
      for (let i = 0; i < total; i++) {
        const angle = rand(0, Math.PI * 2);
        const speed = rand(36, 145);
        driftingPetals.push({
          x: originX + rand(-20, 20),
          y: originY + rand(-20, 20),
          vx: Math.cos(angle) * speed * 0.72 + rand(-14, 28),
          vy: Math.sin(angle) * speed * 0.5 - rand(12, 34),
          gravity: rand(22, 48),
          size: rand(5, 9.5),
          rot: rand(0, Math.PI * 2),
          vrot: rand(-2.8, 2.8),
          tilt: rand(0, Math.PI * 2),
          vtilt: rand(1.6, 3.6),
          color: cfg.petalColors[Math.floor(Math.random() * cfg.petalColors.length)],
          alpha: 0.94,
          life: 0,
          maxLife: rand(3.2, 5.6),
        });
      }

      ripples.push({ x: originX, y: originY, r: 8, maxR: 88, alpha: 0.75 });
      ripples.push({ x: originX, y: originY, r: 2, maxR: 54, alpha: 0.55 });

      for (let s = 0; s < 14; s++) {
        const a = rand(0, Math.PI * 2);
        const sp = rand(24, 78);
        sparkles.push({
          x: originX,
          y: originY,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          size: rand(1.6, 3.4),
          alpha: 1,
          life: 0,
          maxLife: rand(0.65, 1.25),
        });
      }
    }

    function spawnCanopyDriftPetal() {
      if (!blossoms.length) return;
      const b = blossoms[Math.floor(Math.random() * blossoms.length)];
      const cfg = getThemeConfig();
      driftingPetals.push({
        x: b.x,
        y: b.y,
        vx: rand(-22, 36),
        vy: rand(14, 30),
        gravity: rand(5, 14),
        size: rand(4.5, 8.2),
        rot: rand(0, Math.PI * 2),
        vrot: rand(-1.8, 1.8),
        tilt: rand(0, Math.PI * 2),
        vtilt: rand(1.2, 2.6),
        color: cfg.petalColors[Math.floor(Math.random() * cfg.petalColors.length)],
        alpha: 0.88,
        life: 0,
        maxLife: rand(4.2, 6.8),
      });
    }

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      const nextWidth = Math.max(300, Math.floor(rect.width));
      const nextHeight = Math.max(380, Math.floor(rect.height));
      if (Math.abs(nextWidth - width) < 2 && Math.abs(nextHeight - height) < 2 && canvas.width > 0) {
        return;
      }
      width = nextWidth;
      height = nextHeight;
      dpr = Math.min(global.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      buildGeometry();
      if (reducedMotion.matches && stage !== 'idle') {
        renderFrame(99, 0.016);
      }
    }

    function scheduleResize() {
      if (resizeScheduled) return;
      resizeScheduled = true;
      global.requestAnimationFrame(function () {
        resizeScheduled = false;
        resize();
      });
    }

    const T_SEED = 0.95;
    const T_GROW = 1.65;
    const T_BLOOM = 2.0;

    function renderFrame(timeSec, dt) {
      const cfg = getThemeConfig();
      const baseX = width * 0.5;
      const baseY = height * 0.82;
      const scale = Math.min(width / 520, height / 520);

      ctx.clearRect(0, 0, width, height);

      /* 1. Atmospheric Moonlight / Sunbeam Halo Behind Canopy */
      const auraAlpha = clamp01((timeSec - 0.4) / 2.2);
      if (auraAlpha > 0) {
        const pulse = reducedMotion.matches ? 1 : 1 + Math.sin(timeSec * 1.1) * 0.045;
        const haloY = baseY - 248 * scale;
        const haloR = 235 * scale * pulse;
        ctx.save();
        ctx.globalAlpha = auraAlpha;
        const grad = ctx.createRadialGradient(baseX, haloY, 12, baseX, haloY, haloR);
        grad.addColorStop(0, cfg.moonCore);
        grad.addColorStop(0.48, cfg.moonMid);
        grad.addColorStop(1, 'transparent');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(baseX, haloY, haloR, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      /* 2. Mirror Reflection Pool & Gilded Horizon Line */
      const groundProg = clamp01((timeSec - T_SEED * 0.6) / 0.8);
      if (groundProg > 0) {
        const easeG = easeOutCubic(groundProg);
        const halfW = width * 0.4 * easeG;

        // Soft rose canopy reflection on dark mirror/water surface below horizon
        const bloomRefAlpha = clamp01((timeSec - (T_SEED + T_GROW * 0.7)) / 2.0);
        if (bloomRefAlpha > 0) {
          ctx.save();
          ctx.globalAlpha = bloomRefAlpha;
          const refGrad = ctx.createRadialGradient(baseX, baseY + 26 * scale, 8, baseX, baseY + 40 * scale, 165 * scale);
          refGrad.addColorStop(0, cfg.reflectionColor);
          refGrad.addColorStop(1, 'transparent');
          ctx.fillStyle = refGrad;
          ctx.beginPath();
          ctx.ellipse(baseX, baseY + 34 * scale, 168 * scale, 48 * scale, 0, 0, Math.PI * 2);
          ctx.fill();

          // Shimmering horizontal reflection ripples
          ctx.strokeStyle = cfg.horizon;
          ctx.lineWidth = 1;
          for (let r = 0; r < 3; r++) {
            const ry = baseY + (14 + r * 14) * scale;
            const rw = (90 - r * 24 + (reducedMotion.matches ? 0 : Math.sin(timeSec * 1.4 + r) * 8)) * scale;
            ctx.globalAlpha = bloomRefAlpha * (0.34 - r * 0.09);
            ctx.beginPath();
            ctx.moveTo(baseX - rw, ry);
            ctx.lineTo(baseX + rw, ry);
            ctx.stroke();
          }
          ctx.restore();
        }

        // Gilded Horizon Line
        ctx.save();
        const lineGrad = ctx.createLinearGradient(baseX - halfW, baseY, baseX + halfW, baseY);
        lineGrad.addColorStop(0, 'transparent');
        lineGrad.addColorStop(0.25, cfg.horizon);
        lineGrad.addColorStop(0.5, '#F7E1B5');
        lineGrad.addColorStop(0.75, cfg.horizon);
        lineGrad.addColorStop(1, 'transparent');
        ctx.strokeStyle = lineGrad;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(baseX - halfW, baseY);
        ctx.lineTo(baseX + halfW, baseY);
        ctx.stroke();
        ctx.restore();
      }

      /* 3. Seed of Light Drop */
      if (timeSec < T_SEED) {
        setStage('seed');
        const p = easeOutCubic(clamp01(timeSec / T_SEED));
        const seedY = lerp(height * 0.28, baseY - 6, p);
        const seedScale = lerp(1.4, 0.52, p);

        ctx.save();
        const glow = ctx.createRadialGradient(baseX, seedY, 2, baseX, seedY, 44 * seedScale);
        glow.addColorStop(0, 'rgba(247, 225, 181, 0.72)');
        glow.addColorStop(0.45, 'rgba(242, 139, 168, 0.35)');
        glow.addColorStop(1, 'transparent');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(baseX, seedY, 44 * seedScale, 0, Math.PI * 2);
        ctx.fill();

        if (sprites[1]) {
          const s = 38 * seedScale;
          ctx.translate(baseX, seedY);
          ctx.rotate(timeSec * 1.8);
          ctx.drawImage(sprites[1], -s / 2, -s / 2, s, s);
        }
        ctx.restore();
      }

      /* 4. Organic Trunk & Limbs */
      const growElapsed = timeSec - T_SEED;
      if (growElapsed >= 0) {
        const growNorm = clamp01(growElapsed / T_GROW);
        if (growNorm < 1) setStage('grow');

        for (let i = 0; i < branches.length; i++) {
          const b = branches[i];
          const localP = clamp01((growNorm - b.t0) / (b.t1 - b.t0));
          if (localP > 0) {
            drawBranchSegment(b, easeOutCubic(localP), cfg);
          }
        }
      }

      /* 5. Painterly Sakura Crown Blossoms (with subtle pointer breeze push) */
      const bloomElapsed = timeSec - (T_SEED + T_GROW * 0.6);
      if (bloomElapsed >= 0) {
        const bloomNorm = clamp01(bloomElapsed / T_BLOOM);
        if (bloomNorm < 1) setStage('bloom');
        else setStage('drift');

        const swayTime = reducedMotion.matches ? 0 : timeSec * 1.3;
        for (let i = 0; i < blossoms.length; i++) {
          const bl = blossoms[i];
          const localP = clamp01((bloomNorm - bl.delay * 0.72) / 0.28);
          if (localP <= 0) continue;

          const s = easeOutBack(localP);
          let swayX = reducedMotion.matches ? 0 : Math.sin(swayTime + bl.swayPhase) * bl.swayAmp;
          let swayY = reducedMotion.matches ? 0 : Math.cos(swayTime * 0.8 + bl.swayPhase) * (bl.swayAmp * 0.45);

          if (pointer.active && !reducedMotion.matches) {
            const dx = bl.x - pointer.x;
            const dy = bl.y - pointer.y;
            const d2 = dx * dx + dy * dy;
            if (d2 < 8100 && d2 > 1) {
              const force = (1 - Math.sqrt(d2) / 90) * 10;
              swayX += (dx / Math.sqrt(d2)) * force;
              swayY += (dy / Math.sqrt(d2)) * force;
            }
          }

          const sprite = sprites[bl.spriteIdx % sprites.length];
          if (!sprite) continue;
          const drawSize = bl.size * s;
          ctx.save();
          ctx.globalAlpha = bl.alpha * Math.min(1, localP * 1.35);
          ctx.translate(bl.x + swayX, bl.y + swayY);
          ctx.rotate(bl.rotation + swayX * 0.025);
          ctx.drawImage(sprite, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
          ctx.restore();
        }
      }

      /* 6. Orbiting Golden Fireflies around the Sakura Tree */
      if (!reducedMotion.matches && stage === 'drift') {
        for (let i = 0; i < treeFireflies.length; i++) {
          const f = treeFireflies[i];
          const fx = f.x + Math.sin(timeSec * f.speed + f.phase) * f.ampX;
          const fy = f.y + Math.cos(timeSec * f.speed * 0.8 + f.phase) * f.ampY;
          const a = (0.28 + 0.62 * (0.5 + 0.5 * Math.sin(timeSec * 2.4 + f.phase))) * (cfg.dark ? 0.95 : 0.55);
          ctx.save();
          ctx.globalAlpha = a;
          const fg = ctx.createRadialGradient(fx, fy, 0, fx, fy, f.r * 3.8);
          fg.addColorStop(0, '#FFF8DF');
          fg.addColorStop(0.5, '#E6C78B');
          fg.addColorStop(1, 'transparent');
          ctx.fillStyle = fg;
          ctx.beginPath();
          ctx.arc(fx, fy, f.r * 3.8, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      /* 7. Drifting Petals */
      if (stage === 'drift' && !petalsPaused && !reducedMotion.matches) {
        if (driftingPetals.length < 28 && Math.random() < dt * 5.2) {
          spawnCanopyDriftPetal();
        }
      }

      for (let i = driftingPetals.length - 1; i >= 0; i--) {
        const p = driftingPetals[i];
        p.life += dt;
        p.vy += p.gravity * dt;
        p.vx *= 0.992;
        p.x += (p.vx + Math.sin(timeSec * 1.9 + p.tilt) * 16) * dt;
        p.y += p.vy * dt;
        p.rot += p.vrot * dt;
        p.tilt += p.vtilt * dt;

        const fade = p.life > p.maxLife * 0.68 ? 1 - (p.life - p.maxLife * 0.68) / (p.maxLife * 0.32) : 1;
        if (p.life >= p.maxLife || p.y > height + 24) {
          driftingPetals.splice(i, 1);
          continue;
        }
        drawSinglePetal(ctx, p.x, p.y, p.size, p.rot, p.tilt, p.color, Math.max(0, p.alpha * fade));
      }

      /* 8. Ripples & Gold Sparkles */
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.r += 125 * dt;
        rp.alpha -= 1.05 * dt;
        if (rp.alpha <= 0 || rp.r >= rp.maxR) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.strokeStyle = '#F7E1B5';
        ctx.globalAlpha = Math.max(0, rp.alpha);
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      for (let i = sparkles.length - 1; i >= 0; i--) {
        const sp = sparkles[i];
        sp.life += dt;
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        const a = 1 - sp.life / sp.maxLife;
        if (a <= 0) {
          sparkles.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = a;
        ctx.fillStyle = '#FFF0CC';
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    function loop(now) {
      const dt = Math.min((now - (lastTime || now)) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;
      renderFrame(elapsed, dt);
      rafId = global.requestAnimationFrame(loop);
    }

    function startCeremony() {
      elapsed = 0;
      driftingPetals = [];
      ripples = [];
      sparkles = [];
      lastTime = 0;
      if (rafId) {
        global.cancelAnimationFrame(rafId);
        rafId = null;
      }

      if (reducedMotion.matches) {
        setStage('drift');
        renderFrame(99, 0.016);
        return;
      }

      setStage('seed');
      rafId = global.requestAnimationFrame(loop);
    }

    /* Interactive Breeze & Burst Handlers */
    canvas.addEventListener('pointerdown', function (e) {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      spawnBurst(x, y, 26);
      if (reducedMotion.matches) {
        renderFrame(99, 0.016);
      }
    });

    canvas.addEventListener('pointermove', function (e) {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;

      const now = performance.now();
      if (!reducedMotion.matches && stage === 'drift' && now - lastTrailTime > 75) {
        lastTrailTime = now;
        sparkles.push({
          x: pointer.x + rand(-8, 8),
          y: pointer.y + rand(-8, 8),
          vx: rand(-14, 14),
          vy: rand(-22, -4),
          size: rand(1.1, 2.3),
          alpha: 0.9,
          life: 0,
          maxLife: rand(0.45, 0.85),
        });
      }
    });

    canvas.addEventListener('pointerleave', function () {
      pointer.active = false;
    });

    rebuildSprites();

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(scheduleResize);
      ro.observe(canvas.parentElement);
    } else {
      global.addEventListener('resize', scheduleResize);
    }

    resize();

    return {
      start: startCeremony,
      replay: startCeremony,
      burstCenter: function () {
        spawnBurst(width * 0.5, height * 0.34, 34);
      },
      setPetalsPaused: function (val) {
        petalsPaused = val;
      },
      refreshTheme: function () {
        rebuildSprites();
        if (reducedMotion.matches && stage !== 'idle') {
          renderFrame(99, 0.016);
        }
      },
    };
  }

  Atelier.createAmbientPetals = createAmbientPetals;
  Atelier.createSakuraTree = createSakuraTree;
})(window);
