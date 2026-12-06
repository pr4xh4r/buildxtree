import React, { useEffect, useRef } from 'react';

interface BorderPixelCell {
  x: number;
  y: number;
  /** Normalized clockwise position along the perimeter loop [0, 1) */
  u: number;
  hoverEnergy: number;
}

interface PixelBorderProps {
  /** Number of pixel rings fitted inside the channel (default 1) */
  rings?: number;
  /** Target spacing step between pixel centers in CSS px */
  step?: number;
  /** Square pixel size in CSS px */
  pixelSize?: number;
  /** Optional normalized phase offset [0, 1) so adjacent cards stagger smoothly */
  phaseOffset?: number;
}

/**
 * Single-pixel clockwise series animation fitted cleanly between a card's
 * outer border and inner hairline border, using the Build X green palette.
 */
export const PixelBorder: React.FC<PixelBorderProps> = ({
  rings = 1,
  step = 5,
  pixelSize = 3,
  phaseOffset = 0,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cardEl = container.parentElement;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let isVisible = true;
    let cells: BorderPixelCell[] = [];
    let width = 0;
    let height = 0;
    let pointerX = -9999;
    let pointerY = -9999;
    let pointerActive = false;

    const getPalette = () => {
      const isDark = document.documentElement.classList.contains('dark');
      return {
        isDark,
        base: isDark ? [255, 255, 255, 0.08] : [14, 19, 14, 0.09],
        mid: isDark ? [30, 160, 18] : [21, 128, 36],
        bright: isDark ? [112, 230, 39] : [30, 160, 18],
        peak: isDark ? [168, 255, 102] : [71, 200, 50],
      };
    };

    let palette = getPalette();

    const buildPerimeterGrid = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(40, Math.floor(rect.width));
      height = Math.max(40, Math.floor(rect.height));

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const nCols = Math.max(6, Math.round((width - pixelSize) / step) + 1);
      const nRows = Math.max(6, Math.round((height - pixelSize) / step) + 1);
      const dx = (width - pixelSize) / Math.max(1, nCols - 1);
      const dy = (height - pixelSize) / Math.max(1, nRows - 1);

      const orderedCoords: Array<{ x: number; y: number }> = [];
      const maxRing = Math.max(1, Math.min(rings, Math.floor(Math.min(nCols, nRows) / 2)));

      for (let ring = 0; ring < maxRing; ring++) {
        const minC = ring;
        const maxC = nCols - 1 - ring;
        const minR = ring;
        const maxR = nRows - 1 - ring;
        if (minC >= maxC || minR >= maxR) continue;

        // 1. Top edge (left -> right)
        for (let c = minC; c <= maxC; c++) {
          orderedCoords.push({ x: c * dx, y: minR * dy });
        }
        // 2. Right edge (top + 1 -> bottom)
        for (let r = minR + 1; r <= maxR; r++) {
          orderedCoords.push({ x: maxC * dx, y: r * dy });
        }
        // 3. Bottom edge (right - 1 -> left)
        for (let c = maxC - 1; c >= minC; c--) {
          orderedCoords.push({ x: c * dx, y: maxR * dy });
        }
        // 4. Left edge (bottom - 1 -> top + 1)
        for (let r = maxR - 1; r >= minR + 1; r--) {
          orderedCoords.push({ x: minC * dx, y: r * dy });
        }
      }

      const total = Math.max(1, orderedCoords.length);
      cells = orderedCoords.map((pt, idx) => ({
        x: pt.x,
        y: pt.y,
        u: idx / total,
        hoverEnergy: 0,
      }));
    };

    const drawFrame = (nowMs: number) => {
      ctx.clearRect(0, 0, width, height);
      const t = nowMs * 0.001;
      const hoverRadius = 64;

      // Two opposing chasing pulses sweeping clockwise in series
      const head1 = (t * 0.24 + phaseOffset) % 1;
      const head2 = (head1 + 0.5) % 1;
      const tailLen = 0.22;

      const trailIntensity = (u: number, head: number) => {
        // Distance behind the clockwise head in [0, 1)
        const behind = (head - u + 1) % 1;
        if (behind > tailLen) return 0;
        const norm = 1 - behind / tailLen;
        return Math.pow(norm, 1.8);
      };

      for (let i = 0; i < cells.length; i++) {
        const cell = cells[i];

        if (prefersReducedMotion) {
          const staticGreen = i % 4 === 0;
          ctx.fillStyle = staticGreen
            ? `rgba(${palette.bright[0]}, ${palette.bright[1]}, ${palette.bright[2]}, 0.5)`
            : `rgba(${palette.base[0]}, ${palette.base[1]}, ${palette.base[2]}, ${palette.base[3]})`;
          ctx.fillRect(cell.x, cell.y, pixelSize, pixelSize);
          continue;
        }

        const seriesEnergy = Math.max(
          trailIntensity(cell.u, head1),
          trailIntensity(cell.u, head2)
        );

        if (pointerActive) {
          const dx = cell.x - pointerX;
          const dy = cell.y - pointerY;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < hoverRadius) {
            cell.hoverEnergy = Math.max(cell.hoverEnergy, 1 - dist / hoverRadius);
          }
        }
        cell.hoverEnergy *= 0.91;

        const energy = Math.min(1, Math.max(seriesEnergy, cell.hoverEnergy));

        if (energy < 0.04) {
          ctx.fillStyle = `rgba(${palette.base[0]}, ${palette.base[1]}, ${palette.base[2]}, ${palette.base[3]})`;
          ctx.fillRect(cell.x, cell.y, pixelSize, pixelSize);
        } else {
          let r = palette.mid[0];
          let g = palette.mid[1];
          let b = palette.mid[2];
          if (energy > 0.72) {
            const k = (energy - 0.72) / 0.28;
            r = Math.round(palette.bright[0] + (palette.peak[0] - palette.bright[0]) * k);
            g = Math.round(palette.bright[1] + (palette.peak[1] - palette.bright[1]) * k);
            b = Math.round(palette.bright[2] + (palette.peak[2] - palette.bright[2]) * k);
          } else if (energy > 0.3) {
            const k = (energy - 0.3) / 0.42;
            r = Math.round(palette.mid[0] + (palette.bright[0] - palette.mid[0]) * k);
            g = Math.round(palette.mid[1] + (palette.bright[1] - palette.mid[1]) * k);
            b = Math.round(palette.mid[2] + (palette.bright[2] - palette.mid[2]) * k);
          }

          const alpha = palette.isDark ? 0.16 + energy * 0.84 : 0.18 + energy * 0.74;
          const pop = pixelSize * (0.9 + energy * 0.2);
          const offset = (pixelSize - pop) * 0.5;
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
          ctx.fillRect(cell.x + offset, cell.y + offset, pop, pop);
        }
      }
    };

    let lastFrameTime = 0;
    const tick = (now: number) => {
      if (!isVisible) {
        rafId = 0;
        return;
      }
      if (now - lastFrameTime >= 30) {
        lastFrameTime = now;
        drawFrame(now);
      }
      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const startLoop = () => {
      if (prefersReducedMotion) {
        drawFrame(0);
        return;
      }
      if (!rafId && isVisible) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      pointerX = e.clientX - rect.left;
      pointerY = e.clientY - rect.top;
      pointerActive = true;
    };

    const onPointerLeave = () => {
      pointerActive = false;
    };

    buildPerimeterGrid();
    startLoop();

    const resizeObserver = new ResizeObserver(() => {
      buildPerimeterGrid();
      if (prefersReducedMotion) drawFrame(0);
    });
    resizeObserver.observe(container);

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) startLoop();
      },
      { threshold: 0.01 }
    );
    io.observe(container);

    const themeObserver = new MutationObserver(() => {
      palette = getPalette();
      if (prefersReducedMotion) drawFrame(0);
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    cardEl?.addEventListener('pointermove', onPointerMove);
    cardEl?.addEventListener('pointerleave', onPointerLeave);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      io.disconnect();
      themeObserver.disconnect();
      cardEl?.removeEventListener('pointermove', onPointerMove);
      cardEl?.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [rings, step, pixelSize, phaseOffset]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-[4px] z-0 overflow-hidden"
    >
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  );
};
