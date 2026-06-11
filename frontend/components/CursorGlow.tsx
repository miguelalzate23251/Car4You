"use client";
import { useEffect, useState } from "react";

/**
 * Ambient cursor glow that follows the mouse.
 * Very low opacity (5%) so it's a subtle depth cue, not a distraction.
 */
export default function CursorGlow() {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      setPos({ x: e.clientX, y: e.clientY });
      if (!visible) setVisible(true);
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 transition-opacity duration-700"
      style={{
        background: `radial-gradient(
          500px circle at ${pos.x}px ${pos.y}px,
          rgba(99,102,241,0.05) 0%,
          transparent 70%
        )`,
      }}
    />
  );
}
