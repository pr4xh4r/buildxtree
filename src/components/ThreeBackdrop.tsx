import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Lightweight ambient Three.js starfield calibrated for high frame rates
 * across both desktop and mobile devices without heavy wireframe passes.
 */
export const ThreeBackdrop: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      48,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      140
    );

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const disposables: Array<{ dispose: () => void }> = [];
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    const getThemePalette = () => {
      const isDark = document.documentElement.classList.contains('dark');
      return {
        wire: isDark ? 0xdbe6f2 : 0x1e293b,
        accent: isDark ? 0x70e627 : 0x158024,
        particleOpacity: isDark ? 0.24 : 0.10,
        accentOpacity: isDark ? 0.28 : 0.12,
      };
    };

    let palette = getThemePalette();

    const cameraCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.2, 8.5),
      new THREE.Vector3(0.35, 0.3, -4.0),
      new THREE.Vector3(-0.3, 0.1, -16.0),
      new THREE.Vector3(0.25, -0.1, -28.0),
      new THREE.Vector3(0, 0.8, -42.0),
    ]);

    const particleCount = 340;
    const starPositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      starPositions[i * 3] = (Math.random() - 0.5) * 38;
      starPositions[i * 3 + 1] = (Math.random() - 0.5) * 26;
      starPositions[i * 3 + 2] = 6 - Math.random() * 68;
    }
    const starGeo = track(new THREE.BufferGeometry());
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = track(
      new THREE.PointsMaterial({
        color: palette.wire,
        size: 0.065,
        transparent: true,
        opacity: palette.particleOpacity,
        sizeAttenuation: true,
        depthWrite: false,
      })
    );
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    const moteCount = 60;
    const motePos = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      motePos[i * 3] = (Math.random() - 0.5) * 30;
      motePos[i * 3 + 1] = (Math.random() - 0.5) * 20;
      motePos[i * 3 + 2] = 4 - Math.random() * 64;
    }
    const moteGeo = track(new THREE.BufferGeometry());
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
    const moteMat = track(
      new THREE.PointsMaterial({
        color: palette.accent,
        size: 0.085,
        transparent: true,
        opacity: palette.accentOpacity,
        sizeAttenuation: true,
        depthWrite: false,
      })
    );
    const motes = new THREE.Points(moteGeo, moteMat);
    scene.add(motes);

    let docHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    let targetScroll = Math.min(1, Math.max(0, window.scrollY / docHeight));
    let smoothScroll = targetScroll;

    const updateTargetScroll = () => {
      targetScroll = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
    };

    const onResize = () => {
      if (!container) return;
      docHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const w = container.clientWidth;
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const themeObserver = new MutationObserver(() => {
      palette = getThemePalette();
      starMat.color.setHex(palette.wire);
      starMat.opacity = palette.particleOpacity;
      moteMat.color.setHex(palette.accent);
      moteMat.opacity = palette.accentOpacity;
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    window.addEventListener('scroll', updateTargetScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    const lookTarget = new THREE.Vector3();
    const startTime = performance.now();
    let lastRender = 0;
    let rafId = 0;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      if (document.hidden) return;
      // Smoothly cap to ~45fps for minimal GPU load while preserving motion
      if (now - lastRender < 22) return;
      lastRender = now;

      const t = (now - startTime) * 0.001;
      smoothScroll += (targetScroll - smoothScroll) * 0.1;

      const camPoint = cameraCurve.getPointAt(smoothScroll);
      const aheadPoint = cameraCurve.getPointAt(Math.min(1, smoothScroll + 0.06));
      camera.position.copy(camPoint);
      lookTarget.set(aheadPoint.x, aheadPoint.y, aheadPoint.z - 8);
      camera.lookAt(lookTarget);

      stars.rotation.z = t * 0.006 + smoothScroll * 0.2;
      motes.rotation.z = -t * 0.01;

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      themeObserver.disconnect();
      window.removeEventListener('scroll', updateTargetScroll);
      window.removeEventListener('resize', onResize);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    />
  );
};
