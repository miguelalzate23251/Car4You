import React from "react";

type Viaje = {
  id: string;
  conductor: string;
  vehiculo?: string;
  ruta: string;
  fecha: string;
  precio: number;
  cupos: number;
};

export default function CardViaje({ viaje }: { viaje: Viaje }) {
  return (
    <div className="card p-4">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm text-gray-500">Conductor</div>
          <div className="font-semibold">{viaje.conductor}</div>
          <div className="text-sm text-gray-500">{viaje.vehiculo}</div>
        </div>
        <div className="text-right">
          <div className="text-sm text-gray-500">{viaje.ruta}</div>
          <div className="font-semibold">{viaje.fecha}</div>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <div className="text-sm text-gray-600">Cupos: {viaje.cupos}</div>
        <div className="flex items-center gap-3">
          <div className="font-semibold">${viaje.precio.toLocaleString()}</div>
          <button className="rounded-md bg-brand-700 px-3 py-1 text-white">Reservar Cupo</button>
        </div>
      </div>
    </div>
  );
}
