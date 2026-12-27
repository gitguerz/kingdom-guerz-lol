// Hair Kingdom Feliche — Two-Layer 3D Gaussian-Splat Crown-Gold & Velvet-Crimson Atmosphere
// Normal + AdditiveBlending layered splats reacting to scroll scenes, wing tabs, and Pause motion.
(() => {
  const canvas = document.getElementById('splat-canvas');
  if (!canvas) return;

  const isMobile = window.matchMedia('(max-width: 720px)').matches;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let paused = window.kingdomMotion ? window.kingdomMotion.isPaused() : prefersReduced;

  const SCENES = {
    hero:     { a: [0.83, 0.67, 0.28], b: [0.70, 0.13, 0.16], c: [0.98, 0.96, 0.92], speed: 0.22 },
    why:      { a: [0.70, 0.13, 0.16], b: [0.83, 0.67, 0.28], c: [0.95, 0.90, 0.80], speed: 0.18 },
    services: { a: [0.83, 0.67, 0.28], b: [0.55, 0.09, 0.12], c: [1.00, 0.95, 0.84], speed: 0.24 },
    inside:   { a: [0.76, 0.58, 0.24], b: [0.64, 0.14, 0.18], c: [0.96, 0.94, 0.90], speed: 0.19 },
    reviews:  { a: [0.88, 0.72, 0.34], b: [0.72, 0.16, 0.20], c: [0.98, 0.96, 0.92], speed: 0.17 },
    visit:    { a: [0.70, 0.13, 0.16], b: [0.86, 0.69, 0.30], c: [0.92, 0.88, 0.82], speed: 0.20 }
  };

  const WINGS = {
    barber:     { a: [0.74, 0.14, 0.18], b: [0.85, 0.68, 0.28], c: [0.98, 0.96, 0.92] },
    salon:      { a: [0.88, 0.72, 0.32], b: [0.68, 0.15, 0.24], c: [1.00, 0.95, 0.88] },
    treatments: { a: [0.92, 0.78, 0.40], b: [0.58, 0.14, 0.18], c: [0.98, 0.96, 0.92] }
  };

  let target = { ...SCENES.hero };
  let curA = [...SCENES.hero.a];
  let curB = [...SCENES.hero.b];
  let curC = [...SCENES.hero.c];
  let burst = 0;
  let pointerX = 0;
  let pointerY = 0;

  window.addEventListener('kingdom:scene', (e) => {
    const s = SCENES[e.detail && e.detail.scene];
    if (s) {
      target = { ...s };
      burst = Math.min(1, burst + 0.32);
    }
  });

  window.addEventListener('kingdom:wing', (e) => {
    const w = WINGS[e.detail && e.detail.wing];
    if (w) {
      target = { ...target, a: w.a, b: w.b, c: w.c };
      burst = 0.85;
    }
  });

  if (!isMobile) {
    window.addEventListener('pointermove', (e) => {
      pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });
  }

  function makeSplatTexture(THREE) {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    g.addColorStop(0.0, 'rgba(255,255,255,1.0)');
    g.addColorStop(0.28, 'rgba(255,255,255,0.68)');
    g.addColorStop(0.62, 'rgba(255,255,255,0.18)');
    g.addColorStop(1.0, 'rgba(255,255,255,0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  import('https://esm.sh/three@0.170.0').then((THREE) => {
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'low-power' });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
    renderer.setSize(window.innerWidth, window.innerHeight, false);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.z = 18;

    const tex = makeSplatTexture(THREE);

    function buildLayer(count, size, opacity, blending, spreadZ) {
      const geom = new THREE.BufferGeometry();
      const pos = new Float32Array(count * 3);
      const col = new Float32Array(count * 3);
      const seed = new Float32Array(count * 3);

      for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        const angle = Math.random() * Math.PI * 2;
        const radius = 2.5 + Math.random() * 14.5;
        pos[i3]     = Math.cos(angle) * radius;
        pos[i3 + 1] = (Math.random() - 0.5) * 16;
        pos[i3 + 2] = (Math.random() - 0.5) * spreadZ;

        seed[i3]     = Math.random() * Math.PI * 2;
        seed[i3 + 1] = 0.25 + Math.random() * 0.65;
        seed[i3 + 2] = i % 3;

        col[i3]     = curA[0];
        col[i3 + 1] = curA[1];
        col[i3 + 2] = curA[2];
      }

      geom.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geom.setAttribute('color', new THREE.BufferAttribute(col, 3));

      const mat = new THREE.PointsMaterial({
        size,
        map: tex,
        vertexColors: true,
        transparent: true,
        opacity,
        depthWrite: false,
        blending
      });

      const pts = new THREE.Points(geom, mat);
      pts.userData = { seed, basePos: Float32Array.from(pos), count };
      scene.add(pts);
      return pts;
    }

    const baseLayer = buildLayer(isMobile ? 42 : 95, isMobile ? 3.8 : 4.6, 0.34, THREE.NormalBlending, 10);
    const glowLayer = buildLayer(isMobile ? 28 : 65, isMobile ? 2.6 : 3.2, 0.44, THREE.AdditiveBlending, 14);
    const layers = [baseLayer, glowLayer];

    let rafId = 0;
    let t = 0;
    let last = performance.now();

    function applyColorsAndMotion(dt) {
      const lerp = Math.min(1, dt * 2.4);
      for (let k = 0; k < 3; k++) {
        curA[k] += (target.a[k] - curA[k]) * lerp;
        curB[k] += (target.b[k] - curB[k]) * lerp;
        curC[k] += (target.c[k] - curC[k]) * lerp;
      }
      burst = Math.max(0, burst - dt * 1.15);

      const speed = (target.speed || 0.2) + burst * 0.55;
      t += dt * speed;

      layers.forEach((pts, layerIdx) => {
        const pos = pts.geometry.attributes.position.array;
        const col = pts.geometry.attributes.color.array;
        const { seed, basePos, count } = pts.userData;
        const amp = (layerIdx === 0 ? 0.85 : 1.25) + burst * 0.7;

        for (let i = 0; i < count; i++) {
          const i3 = i * 3;
          const phase = seed[i3] + t * seed[i3 + 1];
          pos[i3]     = basePos[i3] + Math.sin(phase) * amp;
          pos[i3 + 1] = basePos[i3 + 1] + Math.cos(phase * 0.85) * amp * 0.75;
          pos[i3 + 2] = basePos[i3 + 2] + Math.sin(phase * 0.6) * 0.5;

          const bucket = seed[i3 + 2];
          const src = bucket === 0 ? curA : bucket === 1 ? curB : curC;
          col[i3]     = src[0];
          col[i3 + 1] = src[1];
          col[i3 + 2] = src[2];
        }

        pts.geometry.attributes.position.needsUpdate = true;
        pts.geometry.attributes.color.needsUpdate = true;
        pts.rotation.z = t * (layerIdx === 0 ? 0.04 : -0.06);
      });

      if (!isMobile) {
        camera.position.x += (pointerX * 0.95 - camera.position.x) * 0.04;
        camera.position.y += (-pointerY * 0.65 - camera.position.y) * 0.04;
      }
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
    }

    function tick(now) {
      if (paused) {
        rafId = 0;
        return;
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      applyColorsAndMotion(dt);
      rafId = requestAnimationFrame(tick);
    }

    function start() {
      if (!rafId && !paused) {
        last = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    }

    window.addEventListener('kingdom:motion', (e) => {
      paused = Boolean(e.detail && e.detail.paused);
      if (paused && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (!paused) {
        start();
      }
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (!document.hidden && !paused) {
        start();
      }
    });

    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight, false);
      renderer.render(scene, camera);
    }, { passive: true });

    // Initial render frame (even when paused, so static soft backdrop shows)
    applyColorsAndMotion(0.016);
    if (!paused) start();
  }).catch(() => {});
})();
