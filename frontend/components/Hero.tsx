"use client";
import React, { useState } from "react";
import Button from "./Button";
import Input from "./Input";
import { MapPin, Calendar, Search } from "lucide-react";

export default function Hero() {
  const [origin, setOrigin] = useState("");
  const [dest, setDest] = useState("");
  const [date, setDate] = useState("");

  function onSearch(e: React.FormEvent) {
    e.preventDefault();
    console.log("Buscar:", { origin, dest, date });
  }

  return (
    <section className="container mt-12 lg:mt-24 animate-fade-in">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 items-center">
        {/* Left Content */}
        <div className="space-y-6">
          <h1 className="text-5xl lg:text-6xl font-extrabold leading-[1.1] text-white tracking-tight">
            Transporte colaborativo
            <br />
            <span className="text-gradient">confiable y seguro</span>
          </h1>
          <p className="text-lg text-(--muted) leading-relaxed max-w-xl">
            Comparte viajes, ahorra dinero y viaja seguro con la comunidad de Car4You. Conecta con conductores verificados en tu ruta de manera rápida y eficiente.
          </p>

          {/* Search Form */}
          <form onSubmit={onSearch} className="glass-panel p-8 rounded-[2rem] mt-8 animate-fade-in-delayed">
            <h3 className="text-white font-semibold mb-6 text-lg">Busca tu próximo viaje</h3>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-xs font-semibold text-(--muted) uppercase tracking-wider">
                  <MapPin className="h-4 w-4 text-indigo-400" />
                  Origen
                </label>
                <Input placeholder="Ciudad origen" value={origin} onChange={(e) => setOrigin(e.target.value)} className="w-full bg-(--surface) border-(--border) focus:border-indigo-500 rounded-xl px-4 py-3" />
              </div>
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-xs font-semibold text-(--muted) uppercase tracking-wider">
                  <MapPin className="h-4 w-4 text-indigo-400" />
                  Destino
                </label>
                <Input placeholder="Ciudad destino" value={dest} onChange={(e) => setDest(e.target.value)} className="w-full bg-(--surface) border-(--border) focus:border-indigo-500 rounded-xl px-4 py-3" />
              </div>
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-xs font-semibold text-(--muted) uppercase tracking-wider">
                  <Calendar className="h-4 w-4 text-indigo-400" />
                  Fecha
                </label>
                <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full bg-(--surface) border-(--border) focus:border-indigo-500 rounded-xl px-4 py-3" />
              </div>
            </div>
            <Button type="submit" size="lg" className="w-full mt-6 flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white rounded-xl py-4 shadow-[0_0_20px_rgba(99,102,241,0.3)] hover:shadow-[0_0_30px_rgba(99,102,241,0.5)] transition-all duration-300 hover:-translate-y-1">
              <Search className="h-5 w-5" />
              Buscar Viajes
            </Button>
          </form>
        </div>

        {/* Right Image / Example Card */}
        <div className="hidden lg:flex justify-center items-center relative animate-fade-in-delayed">
          {/* Background Glow */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 bg-indigo-600/20 rounded-full blur-[80px]"></div>
          
          <div className="w-full max-w-sm glass-panel rounded-[2rem] p-8 animate-float border border-indigo-500/20 shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-white tracking-tight">Viaje de Ejemplo</h3>
                  <p className="text-sm text-indigo-300 mt-1 font-medium">Bogotá → Medellín</p>
                </div>
                <div className="text-right bg-(--surface) px-3 py-1.5 rounded-lg border border-(--border)">
                  <p className="text-[10px] text-(--muted) uppercase tracking-wider font-semibold">Salida</p>
                  <p className="text-sm font-bold text-white">24 May, 08:00</p>
                </div>
              </div>

              <div className="h-px w-full bg-gradient-to-r from-transparent via-(--border) to-transparent" />

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-(--muted)">Conductor</span>
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-indigo-500/20 border border-indigo-500/50 flex items-center justify-center text-[10px] font-bold text-indigo-300">JP</div>
                    <span className="font-semibold text-white">Juan Pérez</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-(--muted)">Vehículo</span>
                  <span className="font-semibold text-white">Toyota Corolla</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-(--muted)">Cupos</span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/30 px-3 py-1 text-xs font-semibold text-indigo-300">
                    <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse"></div>
                    3 disponibles
                  </span>
                </div>
              </div>

              <div className="h-px w-full bg-gradient-to-r from-transparent via-(--border) to-transparent" />

              <div className="flex items-center justify-between pt-2">
                <span className="text-3xl font-extrabold text-white tracking-tight">
                  <span className="text-indigo-400 text-lg align-top">$</span>25.000
                </span>
                <Button size="sm" className="bg-(--surface) hover:bg-indigo-500/20 border border-(--border) hover:border-indigo-500/50 text-white rounded-xl transition-all">Ver Detalles</Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
