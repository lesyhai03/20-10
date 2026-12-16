/* ==========================================================================
   Atelier 20/10 — Realistic Botanical Sakura Tree Engine & Ambient Stardust
   Recursive multi-generation boughs, cherry bark lenticels, 3-depth layered
   blossom clouds anchored to twigs, angled petals/buds & moonlit ground pool
   ========================================================================== */
(function (global) {
  'use strict';

  const Atelier = (global.Atelier2010 = global.Atelier2010 || {});

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  /* Deterministic PRNG so the sculpted sakura silhouette is always art-directed */
  function createRng(seed) {
    let s = seed >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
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
    const c1 = 1.45;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }

  function quadPoint(p0, p1, p2, t) {
    const inv = 1 - t;
    return {
      x: inv * inv * p0.x + 2 * inv * t * p1.x + t * t * p2.x,
      y: inv * inv * p0.y + 2 * inv * t * p1.y + t * t * p2.y,
    };
  }

  /* ------------------------------------------------------------------------
     Pre-rendered Realistic Botanical Sakura Sprites (Front, Side, Bud, Soft Cloud)
     ------------------------------------------------------------------------ */
  function createSakuraSprites(paletteSet) {
    const out = { front: [], angled: [], bud: [], cloud: [] };

    // 1. Soft painterly blossom cloud puff (provides lush organic botanical volume)
    paletteSet.clouds.forEach(function (c) {
      const size = 96;
      const off = document.createElement('canvas');
      off.width = size;
      off.height = size;
      const ctx = off.getContext('2d');
      const half = size / 2;
      const g = ctx.createRadialGradient(half, half * 0.9, 4, half, half, half);
      g.addColorStop(0, c.inner);
      g.addColorStop(0.52, c.mid);
      g.addColorStop(1, 'transparent');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(half, half, half, 0, Math.PI * 2);
      ctx.fill();
      out.cloud.push(off);
    });

    // 2. Crisp 5-petal front-facing sakura blossom with delicate notch & stamens
    paletteSet.blooms.forEach(function (pal) {
      const size = 68;
      const half = size / 2;
      const r = 24;
      const off = document.createElement('canvas');
      off.width = size;
      off.height = size;
      const ctx = off.getContext('2d');
      ctx.translate(half, half);

      for (let i = 0; i < 5; i++) {
        ctx.save();
        ctx.rotate(((Math.PI * 2) / 5) * i);
        const grad = ctx.createLinearGradient(0, 0, 0, -r);
        grad.addColorStop(0, pal.base);
        grad.addColorStop(0.42, pal.mid);
        grad.addColorStop(1, pal.tip);

        ctx.beginPath();
        ctx.moveTo(0, -1);
        ctx.bezierCurveTo(r * 0.42, -r * 0.16, r * 0.68, -r * 0.84, r * 0.16, -r);
        ctx.lineTo(0, -r * 0.82);
        ctx.lineTo(-r * 0.16, -r);
        ctx.bezierCurveTo(-r * 0.68, -r * 0.84, -r * 0.42, -r * 0.16, 0, -1);
        ctx.fillStyle = grad;
        ctx.fill();

        // Subtle delicate petal vein sheen
        ctx.strokeStyle = pal.vein;
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.12);
        ctx.lineTo(0, -r * 0.68);
        ctx.stroke();
        ctx.restore();
      }

      // Rosy crimson calyx throat + fine golden anthers
      const throat = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 0.34);
      throat.addColorStop(0, pal.throat);
      throat.addColorStop(1, 'transparent');
      ctx.fillStyle = throat;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.34, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = pal.stamen;
      ctx.lineWidth = 0.85;
      for (let i = 0; i < 9; i++) {
        const a = ((Math.PI * 2) / 9) * i + 0.15;
        const len = r * (i % 2 === 0 ? 0.36 : 0.27);
        const sx = Math.cos(a) * len;
        const sy = Math.sin(a) * len;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(sx, sy);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(sx, sy, 1.35, 0, Math.PI * 2);
        ctx.fillStyle = pal.anther;
        ctx.fill();
      }

      out.front.push(off);

      // 3. Angled / 3/4-profile sakura bloom (breaks flat stamp look!)
      const aOff = document.createElement('canvas');
      aOff.width = size;
      aOff.height = size;
      const actx = aOff.getContext('2d');
      actx.translate(half, half);
      actx.scale(1, 0.68);
      actx.drawImage(off, -half, -half);
      out.angled.push(aOff);
    });

    // 4. Delicate unopened sakura rosebuds (dark calyx + plump pink bud)
    paletteSet.buds.forEach(function (b) {
      const size = 36;
      const off = document.createElement('canvas');
      off.width = size;
      off.height = size;
      const ctx = off.getContext('2d');
      ctx.translate(size / 2, size / 2);

      // Tiny dark reddish sepal cup
      ctx.fillStyle = b.calyx;
      ctx.beginPath();
      ctx.ellipse(0, 5, 3.6, 5.2, 0, 0, Math.PI * 2);
      ctx.fill();

      // Plump sakura bud
      const g = ctx.createRadialGradient(-2, -3, 1, 0, -2, 8);
      g.addColorStop(0, b.light);
      g.addColorStop(1, b.deep);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.bezierCurveTo(6.5, -5, 5.5, 4, 0, 6);
      ctx.bezierCurveTo(-5.5, 4, -6.5, -5, 0, -10);
      ctx.fill();

      out.bud.push(off);
    });

    return out;
  }

  /* Tumbling 3D falling sakura petal */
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
     1. Full-Viewport Ambient Petals, Golden Fireflies & Cinematic Bursts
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
        ? ['rgba(251, 198, 214, 0.74)', 'rgba(241, 148, 177, 0.64)', 'rgba(247, 225, 181, 0.54)', 'rgba(255, 232, 240, 0.68)']
        : ['rgba(232, 134, 162, 0.58)', 'rgba(246, 184, 202, 0.72)', 'rgba(202, 152, 74, 0.42)', 'rgba(206, 98, 130, 0.48)'];
    }

    function spawnPetal(randomY) {
      const colors = getColors();
      const depth = rand(0.55, 1.32);
      return {
        x: rand(-30, width + 30),
        y: randomY ? rand(0, height) : rand(-60, -10),
        size: rand(4.2, 8.2) * depth,
        vx: rand(-12, 24) * depth,
        vy: rand(16, 36) * depth,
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
        r: rand(1.1, 2.5),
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
          size: isGoldSpark ? rand(1.8, 3.8) : rand(5.5, 10.8),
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

      const petalCount = width < 640 ? 18 : 28;
      const fireflyCount = width < 640 ? 14 : 24;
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
        for (let i = 0; i < fireflies.length; i++) {
          const f = fireflies[i];
          f.x += (f.vx + Math.sin(t * 0.8 + f.phase) * 10) * dt;
          f.y += f.vy * dt;
          if (f.y < -20 || f.x < -20 || f.x > width + 20) {
            fireflies[i] = spawnFirefly(false);
            continue;
          }
          const alpha = (0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * f.twinkle + f.phase))) * (isDark ? 0.88 : 0.42);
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
     2. Realistic Multi-Layer Botanical Sakura Tree Stage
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
    let backClouds = [];
    let backBlossoms = [];
    let midBlossoms = [];
    let frontBlossoms = [];
    let groundPetals = [];
    let driftingPetals = [];
    let ripples = [];
    let sparkles = [];
    let treeFireflies = [];
    let sprites = null;
    let pointer = { x: -999, y: -999, active: false };
    let lastTrailTime = 0;

    function getThemeConfig() {
      const dark = document.documentElement.getAttribute('data-theme') !== 'light';
      return {
        dark: dark,
        barkShadow: dark ? '#261419' : '#332024',
        barkBase: dark ? '#41252C' : '#4C3137',
        barkMid: dark ? '#5D3942' : '#68464E',
        barkRim: dark ? '#B8848E' : '#9B737B',
        lenticel: dark ? 'rgba(186, 140, 148, 0.28)' : 'rgba(215, 180, 186, 0.34)',
        moundTop: dark ? '#2A141C' : '#E7D8CE',
        moundEdge: dark ? 'rgba(16, 7, 11, 0)' : 'rgba(250, 245, 240, 0)',
        horizon: dark ? 'rgba(230, 199, 139, 0.46)' : 'rgba(154, 112, 48, 0.38)',
        moonDisk: dark ? 'rgba(255, 244, 224, 0.2)' : 'rgba(255, 246, 232, 0.62)',
        moonHalo1: dark ? 'rgba(247, 212, 222, 0.16)' : 'rgba(255, 232, 236, 0.45)',
        moonHalo2: dark ? 'rgba(208, 92, 132, 0.12)' : 'rgba(236, 174, 194, 0.2)',
        reflectionColor: dark ? 'rgba(242, 146, 176, 0.16)' : 'rgba(218, 128, 156, 0.14)',
        petalColors: dark
          ? ['#FCD5E1', '#F29EB8', '#FFF0F5', '#E8769A', '#F6D9A6']
          : ['#F5B0C6', '#E07596', '#FDE5ED', '#C95479', '#DEB572'],
        paletteSet: dark
          ? {
              clouds: [
                { inner: 'rgba(158, 52, 86, 0.48)', mid: 'rgba(122, 34, 66, 0.24)' },
                { inner: 'rgba(212, 102, 138, 0.42)', mid: 'rgba(168, 62, 98, 0.2)' },
                { inner: 'rgba(248, 182, 204, 0.36)', mid: 'rgba(218, 118, 152, 0.16)' },
              ],
              blooms: [
                // Deep shaded blossom
                { base: '#C64C74', mid: '#E37E9F', tip: '#F8BDD0', throat: '#7D1938', vein: 'rgba(255,220,232,0.32)', stamen: 'rgba(247,225,181,0.75)', anther: '#FFF0C4' },
                // Classic Somei-Yoshino sakura blush
                { base: '#E489A7', mid: '#F9C4D6', tip: '#FFF4F8', throat: '#A82E55', vein: 'rgba(255,255,255,0.45)', stamen: 'rgba(247,225,181,0.85)', anther: '#FFF6D8' },
                // Moonlit luminous ivory-pink
                { base: '#F4B4C9', mid: '#FDE4EC', tip: '#FFFFFF', throat: '#C2466D', vein: 'rgba(255,255,255,0.55)', stamen: 'rgba(247,225,181,0.9)', anther: '#FFFAE6' },
                // Soft warm rose-champagne bloom
                { base: '#D96D8E', mid: '#F5B5C5', tip: '#FFF0E6', throat: '#8F2042', vein: 'rgba(255,236,225,0.42)', stamen: 'rgba(250,224,174,0.85)', anther: '#FFF2CC' },
              ],
              buds: [
                { calyx: '#5E2334', light: '#FBBFD3', deep: '#C9426D' },
                { calyx: '#4F1D2C', light: '#F8A9C2', deep: '#A82851' },
              ],
            }
          : {
              clouds: [
                { inner: 'rgba(214, 118, 148, 0.34)', mid: 'rgba(196, 98, 130, 0.14)' },
                { inner: 'rgba(244, 174, 196, 0.42)', mid: 'rgba(228, 146, 172, 0.16)' },
                { inner: 'rgba(255, 224, 234, 0.5)', mid: 'rgba(246, 192, 210, 0.18)' },
              ],
              blooms: [
                { base: '#BF4A6F', mid: '#DF7F9F', tip: '#F8C4D4', throat: '#7A1A38', vein: 'rgba(255,232,240,0.35)', stamen: 'rgba(198,142,58,0.72)', anther: '#E6AE4C' },
                { base: '#DC7F9E', mid: '#F6BED0', tip: '#FFF6F9', throat: '#9E294E', vein: 'rgba(255,255,255,0.55)', stamen: 'rgba(198,142,58,0.75)', anther: '#F0BD62' },
                { base: '#EEA8BF', mid: '#FDE2EB', tip: '#FFFFFF', throat: '#B83F65', vein: 'rgba(255,255,255,0.65)', stamen: 'rgba(198,142,58,0.7)', anther: '#F4C977' },
                { base: '#CE6285', mid: '#F0AEBF', tip: '#FFF2E8', throat: '#871E3F', vein: 'rgba(255,240,232,0.45)', stamen: 'rgba(194,136,52,0.75)', anther: '#E8B356' },
              ],
              buds: [
                { calyx: '#6A2E3F', light: '#F8B9CE', deep: '#BA3A62' },
                { calyx: '#5B2535', light: '#F39DB9', deep: '#992248' },
              ],
            },
      };
    }

    function rebuildSprites() {
      sprites = createSakuraSprites(getThemeConfig().paletteSet);
    }

    function setStage(nextStage) {
      if (stage === nextStage) return;
      stage = nextStage;
      if (typeof cb.onStageChange === 'function') {
        cb.onStageChange(stage);
      }
    }

    /* ----------------------------------------------------------------------
       Organic Recursive Botanical Sakura Tree Skeleton + Branch-Anchored Clusters
       ---------------------------------------------------------------------- */
    function buildGeometry() {
      const rng = createRng(20102026);
      const rRand = function (a, b) { return a + rng() * (b - a); };

      const baseX = width * 0.48;
      const baseY = height * 0.85;
      const scale = Math.min(width / 540, height / 530);

      branches = [];
      backClouds = [];
      backBlossoms = [];
      midBlossoms = [];
      frontBlossoms = [];

      function addBranch(p0, p1, p2, r0, r1, depth, t0, t1) {
        const lenticels = [];
        if (depth <= 1) {
          const count = depth === 0 ? 11 : 5;
          for (let i = 0; i < count; i++) {
            lenticels.push({
              t: rRand(0.14, 0.88),
              offset: rRand(-0.35, 0.35),
              len: rRand(0.32, 0.58),
            });
          }
        }
        const b = { p0: p0, p1: p1, p2: p2, r0: r0, r1: r1, depth: depth, t0: t0, t1: t1, lenticels: lenticels };
        branches.push(b);
        return b;
      }

      /* Recursive organic twig builder branching from a parent limb */
      function spawnSubBranches(startPt, baseAngle, length, radius, depth, tStart) {
        if (depth > 3 || length < 16 * scale) return;

        // Slight natural upward lift for inner boughs, graceful weeping droop for outer twigs
        const curveBias = depth === 3 ? rRand(0.16, 0.36) : rRand(-0.18, 0.14);
        const endX = startPt.x + Math.cos(baseAngle) * length;
        const endY = startPt.y + Math.sin(baseAngle) * length;
        const midX = (startPt.x + endX) * 0.5 + Math.cos(baseAngle - Math.PI / 2) * length * curveBias;
        const midY = (startPt.y + endY) * 0.5 + Math.sin(baseAngle - Math.PI / 2) * length * curveBias;

        // Clamp within comfortable canvas margins
        const p2 = {
          x: Math.max(width * 0.08, Math.min(width * 0.92, endX)),
          y: Math.max(height * 0.09, Math.min(baseY - 56 * scale, endY)),
        };
        const p1 = { x: midX, y: midY };

        const r1 = radius * (depth === 3 ? 0.34 : 0.56);
        const tEnd = Math.min(1, tStart + (depth === 2 ? 0.24 : 0.18));
        const br = addBranch(startPt, p1, p2, radius, r1, depth, tStart, tEnd);

        // Anchor lush full-bloom (Mankai) blossom clusters along upper boughs & all outer limbs/twigs
        if (depth >= 1) {
          populateBranchBlossoms(br, scale, rng);
        }

        if (depth < 3) {
          const childCount = depth === 1 ? 3 : 2;
          for (let i = 0; i < childCount; i++) {
            const attachT = childCount === 3 ? (0.46 + i * 0.24) : (0.58 + i * 0.34);
            const origin = quadPoint(br.p0, br.p1, br.p2, Math.min(0.96, attachT));
            const spread = (i % 2 === 0 ? -1 : 1) * rRand(0.32, 0.62) + (depth === 2 ? 0.08 : 0);
            const childAngle = baseAngle + spread;
            const childLen = length * rRand(0.56, 0.74);
            const childRad = lerp(radius, r1, attachT) * 0.72;
            spawnSubBranches(origin, childAngle, childLen, childRad, depth + 1, lerp(tStart, tEnd, attachT));
          }
        }
      }

      function populateBranchBlossoms(br, sc, randFn) {
        const rr = function (a, b) { return a + randFn() * (b - a); };
        const isPrimary = br.depth === 1;
        const isTwig = br.depth === 3;
        const clusterNodes = isPrimary
          ? [0.68, 0.94]
          : isTwig
            ? [0.28, 0.56, 0.82, 1.0]
            : [0.35, 0.65, 0.92];

        clusterNodes.forEach(function (tNode) {
          const pt = quadPoint(br.p0, br.p1, br.p2, tNode);
          const distTop = clamp01(1 - (pt.y - height * 0.08) / (height * 0.62));
          const bloomDelay = clamp01((1 - distTop) * 0.3 + br.t0 * 0.44 + rr(0, 0.24));

          // 1. Soft painterly blossom cloud puffs (lush Mankai canopy volume)
          const cloudCount = isPrimary ? 1 : 2;
          for (let c = 0; c < cloudCount; c++) {
            backClouds.push({
              x: pt.x + rr(-24, 24) * sc,
              y: pt.y + rr(-20, 14) * sc,
              size: rr(isTwig ? 66 : 82, isTwig ? 104 : 126) * sc,
              cloudIdx: Math.floor(randFn() * 3),
              alpha: rr(0.56, 0.84),
              delay: bloomDelay * 0.84,
              swayPhase: rr(0, Math.PI * 2),
              swayAmp: rr(1.2, 2.8) * sc,
            });
          }

          // 2. Abundant layered sakura blossoms & rosebuds clinging to limbs
          const flowerCount = isPrimary
            ? Math.floor(rr(9, 14))
            : isTwig
              ? Math.floor(rr(10, 16))
              : Math.floor(rr(12, 18));
          const spreadR = isPrimary ? 44 : isTwig ? 38 : 48;

          for (let f = 0; f < flowerCount; f++) {
            const ang = rr(0, Math.PI * 2);
            const dist = Math.pow(randFn(), 0.64) * spreadR * sc;
            const fx = pt.x + Math.cos(ang) * dist;
            const fy = pt.y + Math.sin(ang) * dist * 0.8;
            const layerRoll = randFn();

            // Upper/outer blossoms catch brighter moon/sunlight
            const isLit = fy < pt.y + 6 * sc || distTop > 0.52;
            const spriteIdx = layerRoll < 0.26
              ? 0
              : isLit
                ? (randFn() < 0.55 ? 2 : 1)
                : (randFn() < 0.52 ? 1 : 3);

            const isBud = isTwig && f >= flowerCount - 2 && randFn() < 0.55;
            const item = {
              x: fx,
              y: fy,
              size: isBud ? rr(12, 18) * sc : rr(13.5, 26.5) * sc,
              rotation: rr(0, Math.PI * 2),
              spriteIdx: spriteIdx,
              kind: isBud ? 'bud' : (randFn() < 0.42 ? 'angled' : 'front'),
              alpha: layerRoll < 0.28 ? rr(0.7, 0.88) : rr(0.86, 1),
              delay: clamp01(bloomDelay + rr(0, 0.22)),
              swayPhase: rr(0, Math.PI * 2),
              swayAmp: rr(1.4, 3.6) * sc,
            };

            if (layerRoll < 0.26) backBlossoms.push(item);
            else if (layerRoll < 0.62) midBlossoms.push(item);
            else frontBlossoms.push(item);
          }
        });
      }

      /* 1. Sculpted Gnarled Trunk with Natural Lean & Root Flares */
      const rootBase = { x: baseX, y: baseY };
      const trunkCtrl = { x: baseX + 26 * scale, y: baseY - 108 * scale };
      const trunkCrown = { x: baseX - 10 * scale, y: baseY - 208 * scale };

      // Exposed organic surface roots gripping the mossy earth
      addBranch(
        { x: baseX - 4 * scale, y: baseY - 14 * scale },
        { x: baseX - 24 * scale, y: baseY - 3 * scale },
        { x: baseX - 48 * scale, y: baseY + 6 * scale },
        9.5 * scale, 1.8 * scale, 0, 0.0, 0.22
      );
      addBranch(
        { x: baseX + 6 * scale, y: baseY - 16 * scale },
        { x: baseX + 28 * scale, y: baseY - 4 * scale },
        { x: baseX + 52 * scale, y: baseY + 5 * scale },
        8.5 * scale, 1.6 * scale, 0, 0.0, 0.22
      );
      addBranch(
        { x: baseX + 1 * scale, y: baseY - 10 * scale },
        { x: baseX - 6 * scale, y: baseY + 1 * scale },
        { x: baseX - 18 * scale, y: baseY + 8 * scale },
        6.2 * scale, 1.4 * scale, 0, 0.0, 0.18
      );

      // Primary Trunk
      const trunk = addBranch(rootBase, trunkCtrl, trunkCrown, 18.5 * scale, 8.8 * scale, 0, 0.0, 0.44);

      /* 2. Five Art-Directed Sweeping Primary Boughs (Authentic Japanese Sakura Form) */
      const boughSpecs = [
        // Wide sweeping left bough (graceful arching sakura arm)
        { attachT: 0.62, angle: -2.42, len: 134 * scale, rad: 8.6 * scale, t0: 0.26 },
        // Sweeping right bough reaching outward
        { attachT: 0.72, angle: -0.66, len: 142 * scale, rad: 8.4 * scale, t0: 0.30 },
        // Upper-left crown bough
        { attachT: 0.88, angle: -1.96, len: 118 * scale, rad: 7.4 * scale, t0: 0.36 },
        // Upper-right high crown bough (gives natural organic asymmetry!)
        { attachT: 0.94, angle: -1.16, len: 126 * scale, rad: 7.2 * scale, t0: 0.38 },
        // Lower dramatic side branch reaching gently rightward
        { attachT: 0.50, angle: -0.34, len: 102 * scale, rad: 5.6 * scale, t0: 0.34 },
      ];

      boughSpecs.forEach(function (spec) {
        const origin = quadPoint(trunk.p0, trunk.p1, trunk.p2, spec.attachT);
        spawnSubBranches(origin, spec.angle, spec.len, spec.rad, 1, spec.t0);
      });

      /* 3. Scattered Fallen Petals Resting Naturally on the Ground Mound */
      groundPetals = Array.from({ length: 56 }, function () {
        const gx = baseX + rRand(-195, 205) * scale;
        const gy = baseY + rRand(-4, 24) * scale;
        return {
          x: gx,
          y: gy,
          size: rRand(3.2, 6.2) * scale,
          rot: rRand(0, Math.PI * 2),
          colorIdx: Math.floor(rng() * 4),
          alpha: rRand(0.35, 0.78),
        };
      });

      /* 4. Soft Orbiting Golden Fireflies */
      treeFireflies = Array.from({ length: 16 }, function () {
        return {
          x: rRand(width * 0.08, width * 0.92),
          y: rRand(height * 0.1, baseY - 14),
          r: rRand(1.1, 2.3),
          phase: rRand(0, Math.PI * 2),
          speed: rRand(0.55, 1.3),
          ampX: rRand(10, 26),
          ampY: rRand(8, 20),
        };
      });
    }

    /* Seamless Tapered Organic Wood Polygon Renderer (Zero Rings / Seams) */
    function drawBranch(b, progress, cfg) {
      if (progress <= 0) return;
      const steps = b.depth === 0 ? 36 : b.depth === 1 ? 26 : 18;
      const maxStep = Math.max(2, Math.floor(steps * progress));

      const leftPts = [];
      const rightPts = [];
      const coreLeft = [];
      const coreRight = [];
      const rimPts = [];

      for (let i = 0; i <= maxStep; i++) {
        const t = (i / steps);
        const pt = quadPoint(b.p0, b.p1, b.p2, t);
        const ptNext = quadPoint(b.p0, b.p1, b.p2, Math.min(1, t + 0.02));
        const ptPrev = quadPoint(b.p0, b.p1, b.p2, Math.max(0, t - 0.02));
        const dx = ptNext.x - ptPrev.x;
        const dy = ptNext.y - ptPrev.y;
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len;
        const ny = dx / len;
        const r = Math.max(0.65, lerp(b.r0, b.r1, Math.pow(t, 0.85)));

        leftPts.push({ x: pt.x + nx * r, y: pt.y + ny * r });
        rightPts.push({ x: pt.x - nx * r, y: pt.y - ny * r });

        coreLeft.push({ x: pt.x + nx * (r * 0.72), y: pt.y + ny * (r * 0.72) });
        coreRight.push({ x: pt.x - nx * (r * 0.32), y: pt.y - ny * (r * 0.32) });

        rimPts.push({ x: pt.x + nx * (r * 0.62), y: pt.y + ny * (r * 0.62), r: r });
      }

      ctx.save();

      // 1. Continuous tapered outer wood silhouette
      ctx.beginPath();
      ctx.moveTo(leftPts[0].x, leftPts[0].y);
      for (let i = 1; i < leftPts.length; i++) ctx.lineTo(leftPts[i].x, leftPts[i].y);
      for (let i = rightPts.length - 1; i >= 0; i--) ctx.lineTo(rightPts[i].x, rightPts[i].y);
      ctx.closePath();
      ctx.fillStyle = b.depth >= 2 ? cfg.barkBase : cfg.barkShadow;
      ctx.fill();

      // 2. Smooth warm wood volume shading on lit side
      if (b.r0 > 2.2) {
        ctx.beginPath();
        ctx.moveTo(coreLeft[0].x, coreLeft[0].y);
        for (let i = 1; i < coreLeft.length; i++) ctx.lineTo(coreLeft[i].x, coreLeft[i].y);
        for (let i = coreRight.length - 1; i >= 0; i--) ctx.lineTo(coreRight[i].x, coreRight[i].y);
        ctx.closePath();
        ctx.fillStyle = cfg.barkMid;
        ctx.globalAlpha = 0.78;
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      // 3. Soft continuous moonlit rim highlight along trunk & primary boughs
      if (b.depth <= 1 && rimPts.length > 2) {
        ctx.beginPath();
        ctx.moveTo(rimPts[0].x, rimPts[0].y);
        for (let i = 1; i < rimPts.length; i++) ctx.lineTo(rimPts[i].x, rimPts[i].y);
        ctx.strokeStyle = cfg.barkRim;
        ctx.globalAlpha = 0.22;
        ctx.lineWidth = Math.max(1, b.r1 * 0.34);
        ctx.lineCap = 'round';
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      // 4. Subtle cherry-bark horizontal lenticels (main trunk only, whisper-soft)
      if (b.depth === 0 && b.lenticels && b.lenticels.length && progress > 0.25) {
        ctx.strokeStyle = cfg.lenticel;
        ctx.globalAlpha = 0.55;
        ctx.lineWidth = 1;
        ctx.lineCap = 'round';
        for (let l = 0; l < b.lenticels.length; l++) {
          const mark = b.lenticels[l];
          if (mark.t > progress) continue;
          const pt = quadPoint(b.p0, b.p1, b.p2, mark.t);
          const ptNext = quadPoint(b.p0, b.p1, b.p2, Math.min(1, mark.t + 0.03));
          const ang = Math.atan2(ptNext.y - pt.y, ptNext.x - pt.x) + Math.PI / 2;
          const rad = lerp(b.r0, b.r1, mark.t);
          const halfLen = rad * mark.len * 0.75;
          const cx = pt.x + Math.cos(ang) * rad * mark.offset;
          const cy = pt.y + Math.sin(ang) * rad * mark.offset;
          ctx.beginPath();
          ctx.moveTo(cx - Math.cos(ang) * halfLen, cy - Math.sin(ang) * halfLen);
          ctx.lineTo(cx + Math.cos(ang) * halfLen, cy + Math.sin(ang) * halfLen);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }

      ctx.restore();
    }

    function drawBlossomList(list, bloomNorm, swayTime) {
      if (!sprites) return;
      for (let i = 0; i < list.length; i++) {
        const bl = list[i];
        const localP = clamp01((bloomNorm - bl.delay * 0.72) / 0.28);
        if (localP <= 0) continue;

        const s = easeOutBack(localP);
        let swayX = reducedMotion.matches ? 0 : Math.sin(swayTime + bl.swayPhase) * bl.swayAmp;
        let swayY = reducedMotion.matches ? 0 : Math.cos(swayTime * 0.8 + bl.swayPhase) * (bl.swayAmp * 0.45);

        if (pointer.active && !reducedMotion.matches) {
          const dx = bl.x - pointer.x;
          const dy = bl.y - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 8400 && d2 > 1) {
            const dist = Math.sqrt(d2);
            const force = (1 - dist / 92) * 11;
            swayX += (dx / dist) * force;
            swayY += (dy / dist) * force;
          }
        }

        const pool = bl.kind === 'bud'
          ? sprites.bud
          : bl.kind === 'angled'
            ? sprites.angled
            : sprites.front;
        const img = pool[bl.spriteIdx % pool.length];
        if (!img) continue;

        const drawSize = bl.size * s;
        ctx.save();
        ctx.globalAlpha = bl.alpha * Math.min(1, localP * 1.35);
        ctx.translate(bl.x + swayX, bl.y + swayY);
        ctx.rotate(bl.rotation + swayX * 0.025);
        ctx.drawImage(img, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
        ctx.restore();
      }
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
          gravity: rand(22, 46),
          size: rand(4.5, 8.8),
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

      ripples.push({ x: originX, y: originY, r: 8, maxR: 84, alpha: 0.72 });
      ripples.push({ x: originX, y: originY, r: 2, maxR: 50, alpha: 0.5 });

      for (let s = 0; s < 14; s++) {
        const a = rand(0, Math.PI * 2);
        const sp = rand(24, 78);
        sparkles.push({
          x: originX,
          y: originY,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          size: rand(1.5, 3.2),
          alpha: 1,
          life: 0,
          maxLife: rand(0.65, 1.25),
        });
      }
    }

    function spawnCanopyDriftPetal() {
      const pool = frontBlossoms.length ? frontBlossoms : midBlossoms;
      if (!pool.length) return;
      const b = pool[Math.floor(Math.random() * pool.length)];
      const cfg = getThemeConfig();
      driftingPetals.push({
        x: b.x,
        y: b.y,
        vx: rand(-18, 38),
        vy: rand(14, 28),
        gravity: rand(5, 13),
        size: rand(4.2, 7.6),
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

    const T_SEED = 0.9;
    const T_GROW = 1.75;
    const T_BLOOM = 2.05;

    function renderFrame(timeSec, dt) {
      const cfg = getThemeConfig();
      const baseX = width * 0.48;
      const baseY = height * 0.85;
      const scale = Math.min(width / 540, height / 530);

      ctx.clearRect(0, 0, width, height);

      /* 1. Soft Moon Disk & Atmospheric Glow behind the Sakura Crown */
      const auraAlpha = clamp01((timeSec - 0.35) / 2.0);
      if (auraAlpha > 0) {
        const moonX = baseX - 52 * scale;
        const moonY = baseY - 295 * scale;
        const pulse = reducedMotion.matches ? 1 : 1 + Math.sin(timeSec * 0.9) * 0.03;

        ctx.save();
        ctx.globalAlpha = auraAlpha;
        const halo = ctx.createRadialGradient(moonX, moonY, 10, moonX, moonY, 240 * scale * pulse);
        halo.addColorStop(0, cfg.moonHalo1);
        halo.addColorStop(0.5, cfg.moonHalo2);
        halo.addColorStop(1, 'transparent');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(moonX, moonY, 240 * scale * pulse, 0, Math.PI * 2);
        ctx.fill();

        // Subtle luminous full moon behind the upper-left boughs
        const moonGrad = ctx.createRadialGradient(moonX, moonY, 4, moonX, moonY, 54 * scale);
        moonGrad.addColorStop(0, cfg.moonDisk);
        moonGrad.addColorStop(0.75, cfg.moonHalo1);
        moonGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = moonGrad;
        ctx.beginPath();
        ctx.arc(moonX, moonY, 54 * scale, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      /* 2. Ground Mossy Hillock, Gilded Horizon & Mirror Reflection */
      const groundProg = clamp01((timeSec - T_SEED * 0.55) / 0.85);
      if (groundProg > 0) {
        const easeG = easeOutCubic(groundProg);
        const halfW = width * 0.42 * easeG;

        // Soft mossy mound supporting the tree roots
        ctx.save();
        ctx.globalAlpha = easeG * 0.88;
        const moundGrad = ctx.createRadialGradient(baseX, baseY + 6 * scale, 8, baseX, baseY + 12 * scale, 150 * scale);
        moundGrad.addColorStop(0, cfg.moundTop);
        moundGrad.addColorStop(1, cfg.moundEdge);
        ctx.fillStyle = moundGrad;
        ctx.beginPath();
        ctx.ellipse(baseX, baseY + 10 * scale, 152 * scale, 26 * scale, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Subtle reflection beneath horizon once tree blooms
        const bloomRefAlpha = clamp01((timeSec - (T_SEED + T_GROW * 0.7)) / 2.0);
        if (bloomRefAlpha > 0) {
          ctx.save();
          ctx.globalAlpha = bloomRefAlpha;
          const refGrad = ctx.createRadialGradient(baseX, baseY + 24 * scale, 8, baseX, baseY + 34 * scale, 175 * scale);
          refGrad.addColorStop(0, cfg.reflectionColor);
          refGrad.addColorStop(1, 'transparent');
          ctx.fillStyle = refGrad;
          ctx.beginPath();
          ctx.ellipse(baseX, baseY + 28 * scale, 178 * scale, 36 * scale, 0, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = cfg.horizon;
          ctx.lineWidth = 1;
          for (let r = 0; r < 3; r++) {
            const ry = baseY + (15 + r * 12) * scale;
            const rw = (96 - r * 26 + (reducedMotion.matches ? 0 : Math.sin(timeSec * 1.3 + r) * 8)) * scale;
            ctx.globalAlpha = bloomRefAlpha * (0.3 - r * 0.08);
            ctx.beginPath();
            ctx.moveTo(baseX - rw, ry);
            ctx.lineTo(baseX + rw, ry);
            ctx.stroke();
          }
          ctx.restore();
        }

        // Gilded Horizon Line
        ctx.save();
        const lineGrad = ctx.createLinearGradient(baseX - halfW, baseY + 6 * scale, baseX + halfW, baseY + 6 * scale);
        lineGrad.addColorStop(0, 'transparent');
        lineGrad.addColorStop(0.22, cfg.horizon);
        lineGrad.addColorStop(0.5, '#F7E1B5');
        lineGrad.addColorStop(0.78, cfg.horizon);
        lineGrad.addColorStop(1, 'transparent');
        ctx.strokeStyle = lineGrad;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(baseX - halfW, baseY + 6 * scale);
        ctx.lineTo(baseX + halfW, baseY + 6 * scale);
        ctx.stroke();
        ctx.restore();
      }

      /* 3. Seed of Light Drop */
      if (timeSec < T_SEED) {
        setStage('seed');
        const p = easeOutCubic(clamp01(timeSec / T_SEED));
        const seedY = lerp(height * 0.26, baseY - 6, p);
        const seedScale = lerp(1.35, 0.5, p);

        ctx.save();
        const glow = ctx.createRadialGradient(baseX, seedY, 2, baseX, seedY, 44 * seedScale);
        glow.addColorStop(0, 'rgba(247, 225, 181, 0.72)');
        glow.addColorStop(0.45, 'rgba(242, 139, 168, 0.35)');
        glow.addColorStop(1, 'transparent');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(baseX, seedY, 44 * seedScale, 0, Math.PI * 2);
        ctx.fill();

        if (sprites && sprites.front[1]) {
          const s = 36 * seedScale;
          ctx.translate(baseX, seedY);
          ctx.rotate(timeSec * 1.8);
          ctx.drawImage(sprites.front[1], -s / 2, -s / 2, s, s);
        }
        ctx.restore();
      }

      /* Compute Grow & Bloom Phase Progress */
      const growElapsed = timeSec - T_SEED;
      const growNorm = growElapsed >= 0 ? clamp01(growElapsed / T_GROW) : 0;
      const bloomElapsed = timeSec - (T_SEED + T_GROW * 0.56);
      const bloomNorm = bloomElapsed >= 0 ? clamp01(bloomElapsed / T_BLOOM) : 0;

      if (growElapsed >= 0 && growNorm < 1) setStage('grow');
      else if (bloomElapsed >= 0 && bloomNorm < 1) setStage('bloom');
      else if (bloomNorm >= 1) setStage('drift');

      const swayTime = reducedMotion.matches ? 0 : timeSec * 1.25;

      /* 4. Layer A — Soft Background Blossom Clouds & Deep Shadow Blooms (BEHIND branches!) */
      if (bloomNorm > 0 && sprites) {
        for (let i = 0; i < backClouds.length; i++) {
          const cl = backClouds[i];
          const lp = clamp01((bloomNorm - cl.delay * 0.65) / 0.35);
          if (lp <= 0) continue;
          const s = easeOutCubic(lp);
          const sx = reducedMotion.matches ? 0 : Math.sin(swayTime * 0.8 + cl.swayPhase) * cl.swayAmp;
          const img = sprites.cloud[cl.cloudIdx % sprites.cloud.length];
          const sz = cl.size * s;
          ctx.save();
          ctx.globalAlpha = cl.alpha * lp;
          ctx.drawImage(img, cl.x + sx - sz / 2, cl.y - sz / 2, sz, sz);
          ctx.restore();
        }
        drawBlossomList(backBlossoms, bloomNorm, swayTime);
      }

      /* 5. Layer B — Trunk & Primary Boughs (depth 0 & 1) */
      if (growNorm > 0) {
        for (let i = 0; i < branches.length; i++) {
          const b = branches[i];
          if (b.depth > 1) continue;
          const localP = clamp01((growNorm - b.t0) / Math.max(0.05, b.t1 - b.t0));
          if (localP > 0) drawBranch(b, easeOutCubic(localP), cfg);
        }
      }

      /* 6. Layer C — Mid-Depth Sakura Blossoms interwoven between boughs & twigs */
      if (bloomNorm > 0) {
        drawBlossomList(midBlossoms, bloomNorm, swayTime);
      }

      /* 7. Layer D — Fine Outer Branches & Drooping Twigs (depth 2 & 3) */
      if (growNorm > 0) {
        for (let i = 0; i < branches.length; i++) {
          const b = branches[i];
          if (b.depth < 2) continue;
          const localP = clamp01((growNorm - b.t0) / Math.max(0.05, b.t1 - b.t0));
          if (localP > 0) drawBranch(b, easeOutCubic(localP), cfg);
        }
      }

      /* 8. Layer E — Foreground Moonlit Blossoms & Rosebuds (IN FRONT of twigs!) */
      if (bloomNorm > 0) {
        drawBlossomList(frontBlossoms, bloomNorm, swayTime);

        // Resting fallen petals on the ground mound
        for (let i = 0; i < groundPetals.length; i++) {
          const gp = groundPetals[i];
          drawSinglePetal(
            ctx,
            gp.x,
            gp.y,
            gp.size,
            gp.rot,
            1.15,
            cfg.petalColors[gp.colorIdx % cfg.petalColors.length],
            gp.alpha * bloomNorm
          );
        }
      }

      /* 9. Orbiting Golden Fireflies */
      if (!reducedMotion.matches && stage === 'drift') {
        for (let i = 0; i < treeFireflies.length; i++) {
          const f = treeFireflies[i];
          const fx = f.x + Math.sin(timeSec * f.speed + f.phase) * f.ampX;
          const fy = f.y + Math.cos(timeSec * f.speed * 0.8 + f.phase) * f.ampY;
          const a = (0.28 + 0.62 * (0.5 + 0.5 * Math.sin(timeSec * 2.4 + f.phase))) * (cfg.dark ? 0.92 : 0.48);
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

      /* 10. Continuous Drifting Petals Detaching from Real Twigs */
      if (stage === 'drift' && !petalsPaused && !reducedMotion.matches) {
        if (driftingPetals.length < 38 && Math.random() < dt * 6.5) {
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

      /* 11. Interactive Ripples & Gold Sparkles */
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
        spawnBurst(width * 0.48, height * 0.34, 34);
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
