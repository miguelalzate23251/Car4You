"use client";

import { useEffect, useRef, useState } from "react";
import { MapPin, Loader2, Check, Building2, Navigation, Home } from "lucide-react";
import { searchPlaces, type Lugar, type CategoriaLugar } from "@/lib/geocode-medellin";

function IconoCategoria({ cat, color }: { cat?: CategoriaLugar; color: string }) {
  const cls = "w-4 h-4 shrink-0";
  if (cat === "via") return <Navigation className={cls} style={{ color }} />;
  if (cat === "barrio") return <Home className={cls} style={{ color }} />;
  return <Building2 className={cls} style={{ color }} />;
}

interface Props {
  label: string;
  placeholder?: string;
  /** Lugar seleccionado actual (controlado) */
  value: Lugar | null;
  onSelect: (lugar: Lugar | null) => void;
  /** Color del pin/acento (opcional) */
  tone?: string;
}

export default function PlaceAutocomplete({ label, placeholder, value, onSelect, tone }: Props) {
  const [text, setText] = useState(value?.label ?? "");
  const [results, setResults] = useState<Lugar[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const boxRef = useRef<HTMLDivElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  // Sincroniza el texto si cambia el valor desde fuera (ej. al limpiar)
  useEffect(() => {
    setText(value?.label ?? "");
  }, [value]);

  // Búsqueda con debounce
  useEffect(() => {
    // Si el texto coincide con el valor seleccionado, no buscamos
    if (value && text === value.label) {
      setResults([]);
      return;
    }
    if (text.trim().length < 3) {
      setResults([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const t = setTimeout(async () => {
      abortRef.current?.abort();
      const ctrl = new AbortController();
      abortRef.current = ctrl;
      const r = await searchPlaces(text, ctrl.signal);
      setResults(r);
      setOpen(true);
      setLoading(false);
    }, 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  // Cerrar al click afuera / Escape
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("mousedown", onClick);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onClick);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const pick = (l: Lugar) => {
    onSelect(l);
    setText(l.label);
    setResults([]);
    setOpen(false);
  };

  const accent = tone || "var(--accent-500)";
  const selected = value && text === value.label;

  return (
    <div className="field-ac relative" ref={boxRef}>
      <label className="field-label mb-1 block">{label}</label>
      <div className="field">
        <span className="field-ic" style={{ background: `color-mix(in srgb, ${accent} 14%, transparent)`, color: accent }}>
          {selected ? <Check className="w-5 h-5" /> : <MapPin className="w-5 h-5" />}
        </span>
        <div className="field-body">
          <input
            type="text"
            value={text}
            placeholder={placeholder || "Escribe un lugar de Medellín..."}
            className="field-input"
            autoComplete="off"
            onChange={(e) => {
              setText(e.target.value);
              if (value) onSelect(null); // invalida la selección al editar
            }}
            onFocus={() => results.length > 0 && setOpen(true)}
          />
        </div>
        {loading && <Loader2 className="w-4 h-4 mr-1 animate-spin text-(--text-subtle) shrink-0" />}
      </div>

      {/* Sugerencias */}
      {open && (results.length > 0 || (!loading && text.trim().length >= 3)) && (
        <div className="absolute z-30 left-0 right-0 mt-1.5 rounded-xl border border-(--border) bg-(--bg-card) shadow-2xl overflow-hidden">
          {results.length === 0 ? (
            <p className="px-4 py-3 text-sm text-(--text-muted)">Sin resultados en Medellín. Prueba otro nombre.</p>
          ) : (
            results.map((r, i) => (
              <button
                key={`${r.lat}-${r.lng}-${i}`}
                type="button"
                onClick={() => pick(r)}
                className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-left hover:bg-(--bg-tertiary) transition-colors border-b border-(--border) last:border-0"
              >
                <IconoCategoria cat={r.categoria} color={accent} />
                <span className="text-sm text-(--text) leading-snug">{r.label}</span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
