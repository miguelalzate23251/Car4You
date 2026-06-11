"use client";

import { useEffect, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  opacity: number;
  baseOpacity: number;
  color: string;
}

export default function StarBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let mouseX = -1000;
    let mouseY = -1000;
    let rafId: number;

    canvas.width = width;
    canvas.height = height;

    const COLORS = [
      "rgba(255,255,255,", // white — más visible en fondo oscuro
      "rgba(255,255,255,", // white (doble peso)
      "rgba(99,102,241,",  // indigo
      "rgba(168,85,247,",  // violet
      "rgba(34,211,238,",  // cyan
    ];

    const particles: Particle[] = Array.from({ length: 110 }, () => {
      const op = Math.random() * 0.55 + 0.18;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        radius: Math.random() * 2.0 + 1.0,
        opacity: op,
        baseOpacity: op,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
      };
    });

    const onMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    };
    const onResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("resize", onResize);

    const MOUSE_RADIUS = 170;
    const LINE_DIST = 115;

    const animate = () => {
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        const dx = mouseX - p.x;
        const dy = mouseY - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < MOUSE_RADIUS) {
          const force = (MOUSE_RADIUS - dist) / MOUSE_RADIUS;
          // Turbulencia pura: impulso aleatorio que escala con la proximidad.
          // Sin dirección fija → las partículas nunca convergen en un punto.
          p.vx += (Math.random() - 0.5) * force * 1.4;
          p.vy += (Math.random() - 0.5) * force * 1.4;
          p.opacity = Math.min(p.baseOpacity + force * 0.28, 0.88);
        } else {
          // Deriva suave fuera del radio
          p.vx += (Math.random() - 0.5) * 0.008;
          p.vy += (Math.random() - 0.5) * 0.008;
          p.opacity = p.opacity * 0.97 + p.baseOpacity * 0.03;
        }

        // Limitar velocidad para que no abandonen el canvas bruscamente
        const spd = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
        if (spd > 2.5) { p.vx = (p.vx / spd) * 2.5; p.vy = (p.vy / spd) * 2.5; }

        p.vx *= 0.965;
        p.vy *= 0.965;
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0) p.x = width;
        else if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        else if (p.y > height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `${p.color}${p.opacity.toFixed(2)})`;
        ctx.fill();
      }

      // Líneas de constelación entre partículas cercanas
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < LINE_DIST) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(99,102,241,${((1 - d / LINE_DIST) * 0.11).toFixed(3)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }

      rafId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none" }}
    />
  );
}
