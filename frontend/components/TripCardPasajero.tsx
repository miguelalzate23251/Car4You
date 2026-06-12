import React from "react";
import Link from "next/link";

type Viaje = {
  id: string;
  conductor: string;
  vehiculo?: string;
  ruta: string;
  fecha: string;
  precio: number;
  cupos: number;
};

export default function TripCardPasajero({ viaje }: { viaje: Viaje }) {
  return (
    <div className="rounded-xl bg-gradient-to-br from-indigo-950/40 to-indigo-900/20 border border-indigo-700/50 p-1">
      <div className="bg-[#1a1a2e] rounded-lg p-4 text-white">
        <div className="flex items-start justify-between">
          <div>
            <div className="text-xs text-(--muted)">Conductor</div>
            <div className="font-semibold text-lg">{viaje.conductor}</div>
            <div className="text-sm text-(--muted)">{viaje.vehiculo}</div>
          </div>

          <div className="text-right">
            <div className="text-sm text-(--muted)">{viaje.ruta}</div>
            <div className="font-semibold">{viaje.fecha}</div>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="rounded-md bg-gradient-to-r from-indigo-600 to-indigo-500 px-2 py-1 text-xs font-medium text-white">{viaje.cupos} cupos</div>
            <div className="text-sm text-(--muted)">Ruta: {viaje.ruta}</div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-xl font-bold text-indigo-400">${viaje.precio.toLocaleString()}</div>
            <Link href={`/dashboard/pasajero/pago?viaje=${viaje.id}`} className="rounded-full bg-gradient-to-r from-indigo-600 to-indigo-500 px-4 py-2 text-sm font-semibold text-white hover:shadow-lg hover:shadow-indigo-600/50 transition-all">Reservar</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
