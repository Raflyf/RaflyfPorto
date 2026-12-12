import React, { useEffect, useRef } from 'react';

interface GridNode {
  ox: number;
  oy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
}

interface PulseWave {
  x: number;
  y: number;
  radius: number;
  alpha: number;
}

/**
 * Demand-driven interactive coordinate matrix for #hero.
 * - Renders once at rest (0% idle CPU/GPU).
 * - Wakes its rAF loop only on pointer move or click ripple inside #hero,
 *   and automatically stops once all spring nodes settle back to origin.
 * - Also pauses immediately when scrolled off-screen or when document.hidden.
 */
export default function HeroMagneticGrid() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let isDarkTheme = document.documentElement.classList.contains('dark');
    let nodes: GridNode[] = [];
    const pulses: PulseWave[] = [];
    let rafId = 0;
    let inView = true;
    let isHovered = false;
    let pointerX = -9999;
    let pointerY = -9999;
    let lastInteraction = 0;
    let lastTime = performance.now();

    const drawFrame = (now: number): boolean => {
      const dt = Math.min(28, Math.max(8, now - lastTime)) / 16.667;
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      const activePointer = isHovered && now - lastInteraction < 2200;
      const fx = activePointer ? pointerX : -9999;
      const fy = activePointer ? pointerY : -9999;
      const influence = 180;
      const influenceSq = influence * influence;

      for (let i = pulses.length - 1; i >= 0; i -= 1) {
        const p = pulses[i];
        p.radius += 7.2 * dt;
        p.alpha *= Math.pow(0.935, dt);
        if (p.alpha < 0.02) {
          pulses.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        const pulseRgb = isDarkTheme ? '217, 119, 87' : '184, 77, 43';
        ctx.strokeStyle = `rgba(${pulseRgb}, ${(p.alpha * (isDarkTheme ? 0.42 : 0.52)).toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      const spring = 0.11;
      const damping = 0.78;
      let stillMoving = pulses.length > 0;

      for (let i = 0; i < nodes.length; i += 1) {
        const n = nodes[i];
        let energy = 0;

        if (activePointer) {
          const dx = n.ox - fx;
          const dy = n.oy - fy;
          const distSq = dx * dx + dy * dy;
          if (distSq < influenceSq && distSq > 1) {
            const dist = Math.sqrt(distSq);
            const ratio = 1 - dist / influence;
            energy = ratio;
            const push = ratio * ratio * 20;
            n.vx += (n.ox + (dx / dist) * push - n.x) * spring * dt;
            n.vy += (n.oy + (dy / dist) * push - n.y) * spring * dt;
          } else {
            n.vx += (n.ox - n.x) * spring * dt;
            n.vy += (n.oy - n.y) * spring * dt;
          }
        } else {
          n.vx += (n.ox - n.x) * spring * dt;
          n.vy += (n.oy - n.y) * spring * dt;
        }

        for (let pIdx = 0; pIdx < pulses.length; pIdx += 1) {
          const p = pulses[pIdx];
          const pdx = n.x - p.x;
          const pdy = n.y - p.y;
          const pDist = Math.sqrt(pdx * pdx + pdy * pdy);
          const band = Math.abs(pDist - p.radius);
          if (band < 26 && pDist > 1) {
            const waveForce = (1 - band / 26) * p.alpha * 4.4;
            n.vx += (pdx / pDist) * waveForce * dt;
            n.vy += (pdy / pDist) * waveForce * dt;
            energy = Math.max(energy, (1 - band / 26) * p.alpha);
          }
        }

        n.vx *= Math.pow(damping, dt);
        n.vy *= Math.pow(damping, dt);
        n.x += n.vx * dt;
        n.y += n.vy * dt;

        if (
          Math.abs(n.vx) > 0.04 ||
          Math.abs(n.vy) > 0.04 ||
          Math.abs(n.x - n.ox) > 0.08 ||
          Math.abs(n.y - n.oy) > 0.08
        ) {
          stillMoving = true;
        } else if (!activePointer && pulses.length === 0) {
          n.x = n.ox;
          n.y = n.oy;
          n.vx = 0;
          n.vy = 0;
        }

        const edgeX = 1 - Math.abs(n.ox / width - 0.5) * 1.48;
        const edgeY = 1 - Math.abs(n.oy / height - 0.5) * 1.38;
        const vignette = Math.max(0, Math.min(1, Math.min(edgeX, edgeY) + 0.3));
        if (vignette <= 0.04) continue;

        if (energy > 0.14) {
          const accentRgb = isDarkTheme ? '217, 119, 87' : '184, 77, 43';
          const alpha = Math.min(0.75, (0.14 + energy * 0.55) * vignette);
          if (activePointer && energy > 0.38) {
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(fx, fy);
            ctx.strokeStyle = `rgba(${accentRgb}, ${(energy * 0.18 * vignette).toFixed(3)})`;
            ctx.lineWidth = 0.85;
            ctx.stroke();
          }

          const arm = 1.4 + energy * 2.4;
          ctx.strokeStyle = `rgba(${accentRgb}, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(n.x - arm, n.y);
          ctx.lineTo(n.x + arm, n.y);
          ctx.moveTo(n.x, n.y - arm);
          ctx.lineTo(n.x, n.y + arm);
          ctx.stroke();
        } else {
          ctx.fillStyle = isDarkTheme
            ? `rgba(236, 231, 221, ${(0.095 * vignette).toFixed(3)})`
            : `rgba(22, 20, 18, ${(0.14 * vignette).toFixed(3)})`;
          ctx.fillRect(n.x - 0.85, n.y - 0.85, 1.7, 1.7);
        }
      }

      return stillMoving || (activePointer && now - lastInteraction < 280);
    };

    const tick = (now: number) => {
      if (!inView || document.hidden) {
        rafId = 0;
        return;
      }
      const keepRunning = drawFrame(now);
      if (keepRunning) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const wake = () => {
      if (!rafId && inView && !document.hidden) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const buildGrid = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(1.5, window.devicePixelRatio || 1);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const gap = width < 640 ? 48 : 54;
      const cols = Math.ceil(width / gap) + 1;
      const rows = Math.ceil(height / gap) + 1;
      const offsetX = (width - (cols - 1) * gap) / 2;
      const offsetY = (height - (rows - 1) * gap) / 2;

      const next: GridNode[] = [];
      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          const ox = offsetX + c * gap;
          const oy = offsetY + r * gap;
          next.push({ ox, oy, x: ox, y: oy, vx: 0, vy: 0 });
        }
      }
      nodes = next;
      drawFrame(performance.now());
    };

    const section = canvas.closest('section') ?? canvas.parentElement;

    const onPointerMove = (e: PointerEvent) => {
      if (!inView) return;
      const rect = canvas.getBoundingClientRect();
      pointerX = e.clientX - rect.left;
      pointerY = e.clientY - rect.top;
      const inside = pointerX >= 0 && pointerX <= rect.width && pointerY >= 0 && pointerY <= rect.height;
      if (inside) {
        isHovered = true;
        lastInteraction = performance.now();
        wake();
      } else if (isHovered) {
        isHovered = false;
        wake();
      }
    };

    const onPointerLeave = () => {
      if (!isHovered) return;
      isHovered = false;
      wake();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!inView) return;
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (x >= 0 && x <= rect.width && y >= 0 && y <= rect.height) {
        pulses.push({ x, y, radius: 10, alpha: 0.6 });
        if (pulses.length > 3) pulses.shift();
        lastInteraction = performance.now();
        wake();
      }
    };

    const onVisibility = () => {
      if (document.hidden) stopLoop();
      else if (inView) drawFrame(performance.now());
    };

    buildGrid();

    const resizeObs = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(buildGrid) : null;
    if (section && resizeObs) resizeObs.observe(section);

    const io =
      typeof IntersectionObserver !== 'undefined' && section
        ? new IntersectionObserver(
            (entries) => {
              inView = entries.some((entry) => entry.isIntersecting);
              if (!inView) stopLoop();
            },
            { threshold: 0.01 },
          )
        : null;
    if (section && io) io.observe(section);

    const themeObs =
      typeof MutationObserver !== 'undefined'
        ? new MutationObserver(() => {
            const nextDark = document.documentElement.classList.contains('dark');
            if (nextDark !== isDarkTheme) {
              isDarkTheme = nextDark;
              drawFrame(performance.now());
            }
          })
        : null;
    themeObs?.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    section?.addEventListener('pointermove', onPointerMove, { passive: true });
    section?.addEventListener('pointerdown', onPointerDown, { passive: true });
    section?.addEventListener('pointerleave', onPointerLeave, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      stopLoop();
      resizeObs?.disconnect();
      io?.disconnect();
      themeObs?.disconnect();
      section?.removeEventListener('pointermove', onPointerMove);
      section?.removeEventListener('pointerdown', onPointerDown);
      section?.removeEventListener('pointerleave', onPointerLeave);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 h-full w-full"
    />
  );
}
