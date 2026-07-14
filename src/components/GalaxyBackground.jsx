import { useEffect, useRef } from "react";
import { useJournal } from "../context/JournalContext";

const INTENSITY = {
  off: { stars: 0, particles: 0, nebula: 0 },
  low: { stars: 70, particles: 8, nebula: 0.1 },
  medium: { stars: 140, particles: 16, nebula: 0.16 },
  high: { stars: 220, particles: 26, nebula: 0.24 },
};

export default function GalaxyBackground() {
  const canvasRef = useRef(null);
  const { settings } = useJournal();
  const { galaxyIntensity, particlesEnabled, animationLevel } = settings;

  useEffect(() => {
    const conf = INTENSITY[galaxyIntensity] ?? INTENSITY.medium;
    document.documentElement.style.setProperty("--nebula-opacity", conf.nebula);

    const canvas = canvasRef.current;
    if (!canvas || conf.stars === 0) return;

    const reduced =
      animationLevel === "off" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const animate = !reduced && animationLevel === "full";

    const ctx = canvas.getContext("2d");
    let w, h, dpr;
    let stars = [];
    let particles = [];
    let raf = 0;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function init() {
      stars = Array.from({ length: conf.stars }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.1 + 0.2,
        base: Math.random() * 0.5 + 0.15,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.8 + 0.3,
      }));
      const pCount = particlesEnabled ? conf.particles : 0;
      particles = Array.from({ length: pCount }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.6 + 0.6,
        vx: (Math.random() - 0.5) * 0.12,
        vy: (Math.random() - 0.5) * 0.08 - 0.03,
        alpha: Math.random() * 0.25 + 0.08,
      }));
    }

    function draw(t) {
      ctx.clearRect(0, 0, w, h);
      for (const s of stars) {
        const tw = animate ? s.base * (0.65 + 0.35 * Math.sin(t * 0.001 * s.speed + s.phase)) : s.base;
        ctx.globalAlpha = tw;
        ctx.fillStyle = "#e8e6ff";
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      for (const p of particles) {
        if (animate) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < -5) p.x = w + 5;
          if (p.x > w + 5) p.x = -5;
          if (p.y < -5) p.y = h + 5;
          if (p.y > h + 5) p.y = -5;
        }
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = "#b7a5f7";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    function loop(t) {
      draw(t);
      raf = requestAnimationFrame(loop);
    }

    function onVisibility() {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        raf = 0;
      } else if (animate && !raf) {
        raf = requestAnimationFrame(loop);
      }
    }

    resize();
    init();
    if (animate) {
      raf = requestAnimationFrame(loop);
      document.addEventListener("visibilitychange", onVisibility);
    } else {
      draw(0);
    }
    window.addEventListener("resize", resize);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [galaxyIntensity, particlesEnabled, animationLevel]);

  if (galaxyIntensity === "off") return null;

  return (
    <>
      <div className="nebula" aria-hidden="true" />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-1"
        style={{ zIndex: -1 }}
      />
    </>
  );
}
