"use client";
import { useEffect, useRef, useState } from "react";

/**
 * useCountUp — anima un número de 0 a `end` cuando el elemento entra en viewport.
 * Devuelve el valor actual y la ref a colgar del nodo observado.
 */
export function useCountUp(end: number, duration = 1600) {
  const [value, setValue] = useState(0);
  const ref = useRef<HTMLElement | null>(null);
  const started = useRef(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !started.current) {
          started.current = true;
          const start = performance.now();
          const tick = (now: number) => {
            const p = Math.min((now - start) / duration, 1);
            // easeOutCubic
            const eased = 1 - Math.pow(1 - p, 3);
            setValue(Math.round(end * eased));
            if (p < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }
      },
      { threshold: 0.4 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [end, duration]);

  return { value, ref };
}

/**
 * useReveal — añade la clase `in-view` a los hijos con `.reveal-on-scroll`
 * de un contenedor cuando entran en viewport (animación de aparición).
 */
export function useReveal<T extends HTMLElement = HTMLDivElement>(deps: unknown[] = []) {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;

    const targets = root.querySelectorAll<HTMLElement>(".reveal-on-scroll:not(.in-view)");
    if (targets.length === 0) return;

    // Sin soporte de IntersectionObserver: mostrar todo de inmediato.
    if (typeof IntersectionObserver === "undefined") {
      targets.forEach((t) => t.classList.add("in-view"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );

    targets.forEach((t) => observer.observe(t));

    // Red de seguridad: si algo falla, revelar tras 1.2s para no dejar huecos.
    const fallback = window.setTimeout(() => {
      targets.forEach((t) => t.classList.add("in-view"));
    }, 1200);

    return () => {
      observer.disconnect();
      window.clearTimeout(fallback);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return ref;
}
