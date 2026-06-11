"use client";

import React, { useState } from "react";
import Modal from "./Modal";
import { MapPin, Clock, DollarSign, User, Phone, MessageSquare, Check, X } from "lucide-react";

interface Trip {
  id: string;
  origen: string;
  destino: string;
  fecha: string;
  hora: string;
  conductor: string;
  precio: number;
  cupos: number;
  estado: string;
  telefonoConductor?: string;
}

interface TripManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
  trip: Trip | null;
  onAccept: (tripId: string) => void;
  onReject: (tripId: string) => void;
  onNegotiate: (tripId: string, message: string) => void;
}

export default function TripManagementModal({
  isOpen,
  onClose,
  trip,
  onAccept,
  onReject,
  onNegotiate,
}: TripManagementModalProps) {
  const [negotiationMessage, setNegotiationMessage] = useState("");
  const [showNegotiationForm, setShowNegotiationForm] = useState(false);

  const handleAccept = () => {
    if (trip) {
      onAccept(trip.id);
    }
  };

  const handleReject = () => {
    if (trip) {
      onReject(trip.id);
    }
  };

  const handleNegotiate = () => {
    if (trip && negotiationMessage.trim()) {
      onNegotiate(trip.id, negotiationMessage);
      setNegotiationMessage("");
      setShowNegotiationForm(false);
    }
  };

  if (!trip) return null;

  const totalCupos = Math.max(0, Number(trip.cupos || 0));
  const cuposLabel =
    totalCupos > 0 ? `${totalCupos} disponible${totalCupos === 1 ? "" : "s"}` : "Sin cupos";
  const cuposProgress = totalCupos > 0 ? 100 : 0;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Detalles del Viaje" size="lg">
      <div className="space-y-6">
        {/* Ruta */}
        <div className="flex items-center gap-4 p-4 rounded-xl bg-(--bg-tertiary)/50 border border-(--border)">
          <MapPin className="h-6 w-6 text-(--accent-500)" />
          <div className="flex-1">
            <p className="text-sm text-(--text-secondary)">Ruta</p>
            <p className="text-lg font-bold text-(--text)">
              {trip.origen} → {trip.destino}
            </p>
          </div>
        </div>

        {/* Grid de detalles */}
        <div className="grid grid-cols-2 gap-4">
          {/* Fecha y Hora */}
          <div className="p-4 rounded-xl bg-(--bg-tertiary)/50 border border-(--border)">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="h-4 w-4 text-(--accent-400)" />
              <p className="text-sm text-(--text-secondary)">Fecha y Hora</p>
            </div>
            <p className="text-base font-bold text-(--text)">
              {trip.fecha} {trip.hora}
            </p>
          </div>

          {/* Precio */}
          <div className="p-4 rounded-xl bg-(--bg-tertiary)/50 border border-(--border)">
            <div className="flex items-center gap-2 mb-2">
              <DollarSign className="h-4 w-4 text-(--accent-400)" />
              <p className="text-sm text-(--text-secondary)">Precio por Cupo</p>
            </div>
            <p className="text-base font-bold text-(--text)">
              ${trip.precio.toLocaleString()}
            </p>
          </div>
        </div>

        {/* Información del Conductor */}
        <div className="p-4 rounded-xl bg-gradient-to-br from-(--accent-600)/10 to-(--violet-500)/5 border border-(--accent-500)/30">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-full bg-(--accent-600)/30 flex items-center justify-center">
              <User className="h-6 w-6 text-(--accent-500)" />
            </div>
            <div>
              <p className="text-sm text-(--text-secondary)">Conductor</p>
              <p className="font-bold text-(--text)">{trip.conductor}</p>
            </div>
          </div>

          {/* Mostrar teléfono solo si el viaje está aceptado */}
          {trip.telefonoConductor && (
            <div className="p-3 rounded-lg bg-(--bg-tertiary) border border-(--border)">
              <div className="flex items-center gap-2 text-sm">
                <Phone className="h-4 w-4 text-(--accent-500)" />
                <span className="text-(--text-secondary)">Contacto:</span>
                <span className="font-semibold text-(--text)">
                  {trip.telefonoConductor}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Cupos Disponibles */}
        <div className="p-4 rounded-xl bg-(--bg-tertiary)/50 border border-(--border)">
          <p className="text-sm text-(--text-secondary) mb-2">Cupos Disponibles</p>
          <div className="flex items-center gap-2">
            <div className="flex-1 h-2 bg-(--bg-tertiary) rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-(--accent-600) to-(--accent-500)"
                style={{
                  width: `${cuposProgress}%`,
                }}
              />
            </div>
            <span className="text-sm font-bold text-(--text)">
              {cuposLabel}
            </span>
          </div>
        </div>

        {/* Negociación */}
        {showNegotiationForm && (
          <div className="space-y-3 p-4 rounded-xl bg-(--bg-tertiary)/50 border border-(--border)">
            <label className="block text-sm font-semibold text-(--text)">
              Propuesta de Negociación
            </label>
            <textarea
              value={negotiationMessage}
              onChange={(e) => setNegotiationMessage(e.target.value)}
              placeholder="Ej: ¿Podrías bajar el precio a $20,000? Viajo con dos amigas..."
              rows={3}
              className="w-full px-4 py-2 rounded-lg border border-(--border) bg-(--bg) text-(--text) placeholder-(--text-subtle) focus:border-(--accent-500) focus:ring-2 focus:ring-(--accent-500)/30"
            />
          </div>
        )}

        {/* Acciones */}
        <div className="flex gap-3 pt-4 border-t border-(--border)">
          <button
            onClick={handleAccept}
            disabled={totalCupos === 0}
            className="flex-1 px-4 py-3 rounded-lg bg-gradient-to-r from-(--success)/30 to-(--success)/20 text-(--success) font-bold hover:from-(--success)/40 hover:to-(--success)/30 border border-(--success)/50 transition-all flex items-center justify-center gap-2"
          >
            <Check className="h-5 w-5" />
            {totalCupos === 0 ? "Sin cupos" : "Aceptar Viaje"}
          </button>

          <button
            onClick={handleReject}
            className="flex-1 px-4 py-3 rounded-lg bg-gradient-to-r from-(--error)/30 to-(--error)/20 text-(--error) font-bold hover:from-(--error)/40 hover:to-(--error)/30 border border-(--error)/50 transition-all flex items-center justify-center gap-2"
          >
            <X className="h-5 w-5" />
            Rechazar
          </button>

          <button
            onClick={() => setShowNegotiationForm(!showNegotiationForm)}
            className="flex-1 px-4 py-3 rounded-lg bg-(--accent-600)/20 text-(--accent-400) font-bold hover:bg-(--accent-600)/30 border border-(--accent-500)/50 transition-all flex items-center justify-center gap-2"
          >
            <MessageSquare className="h-5 w-5" />
            Negociar
          </button>
        </div>

        {/* Botón Enviar Negociación */}
        {showNegotiationForm && (
          <button
            onClick={handleNegotiate}
            disabled={!negotiationMessage.trim()}
            className="w-full px-4 py-3 rounded-lg bg-gradient-to-r from-(--accent-600) to-(--accent-500) text-white font-bold hover:shadow-lg hover:shadow-(--accent-600)/40 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Enviar Propuesta
          </button>
        )}
      </div>
    </Modal>
  );
}
