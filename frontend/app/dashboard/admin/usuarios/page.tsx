"use client";

import React, { useEffect, useState } from "react";
import { Users, Mail, Shield, Phone } from "lucide-react";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:3001";

interface Usuario {
  id_usuario: number;
  nombre: string;
  correo: string;
  id_rol: number;
  rol?: string;
  telefono?: string;
}

const roleMap: Record<string, string> = {
  "administrador": "Administrador",
  "conductor": "Conductor",
  "pasajero": "Pasajero",
  "admin": "Administrador",
  "ADMINISTRADOR": "Administrador",
  "CONDUCTOR": "Conductor",
  "PASAJERO": "Pasajero",
};

export default function UsuariosPage() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadUsuarios = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/admin/usuarios`, { credentials: "include" });
      const data = await response.json();

      if (data.success && Array.isArray(data.data)) {
        setUsuarios(data.data);
      } else {
        console.error("Invalid response format:", data);
        setUsuarios([]);
      }
    } catch (error) {
      console.error("Error loading usuarios:", error);
      setUsuarios([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadUsuarios();
  }, []);

  return (
    <div className="space-y-8 reveal">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="space-y-1">
          <p className="section-eyebrow">Gestión</p>
          <h1 style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.03em" }}
              className="text-3xl font-bold text-(--text)">
            Usuarios
          </h1>
          <p className="text-sm text-(--text-secondary)">Consulta los usuarios registrados, sus roles y contacto.</p>
        </div>
        <div className="card-interactive flex items-center gap-2 px-4 py-3 rounded-2xl bg-(--bg-secondary) border border-(--border)">
          <Users className="h-4 w-4 text-(--accent-400)" />
          <span className="stat-number text-xl font-bold text-(--text)">{usuarios.length}</span>
          <span className="text-xs text-(--text-secondary) font-medium">usuarios</span>
        </div>
      </div>

      {/* Loading State */}
      {isLoading ? (
        <div className="rounded-2xl border border-(--border) bg-(--surface) p-8">
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="mx-auto w-14 h-14 rounded-xl bg-gradient-to-br from-(--accent-600)/20 to-(--violet-500)/10 flex items-center justify-center mb-4">
                <div className="w-7 h-7 rounded-full border-3 border-(--accent-600)/30 border-t-(--accent-500) animate-spin" />
              </div>
              <p className="text-(--text-secondary) font-medium">Cargando usuarios...</p>
            </div>
          </div>
        </div>
      ) : usuarios.length > 0 ? (
        <div className="overflow-hidden rounded-2xl border border-(--border) bg-(--surface) animate-fade-in shadow-lg shadow-(--accent-600)/10">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-(--border) bg-gradient-to-r from-(--accent-600)/15 to-(--violet-500)/10">
                  <th className="px-6 py-4 text-left text-xs font-semibold text-(--text-secondary) uppercase tracking-wider">
                    Nombre
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-(--text-secondary) uppercase tracking-wider">
                    Correo
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-(--text-secondary) uppercase tracking-wider">
                    Rol
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-(--text-secondary) uppercase tracking-wider">
                    Teléfono
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-(--border)">
                {usuarios.map((usuario, idx) => (
                  <tr
                    key={usuario.id_usuario}
                    className="hover:bg-gradient-to-r hover:from-(--accent-600)/10 hover:to-(--violet-500)/5 transition-all duration-200 group border-b border-(--border)/50 hover:border-(--accent-500)/30"
                    style={{ animationDelay: `${idx * 0.05}s` }}
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-(--accent-600) to-(--violet-600) flex items-center justify-center flex-shrink-0 group-hover:shadow-lg group-hover:shadow-(--accent-600)/30 transition-all duration-200">
                          <span className="text-white text-sm font-bold">
                            {usuario.nombre.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <span className="font-semibold text-(--text) group-hover:text-(--accent-400) transition-colors">
                          {usuario.nombre}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-(--text-secondary)">
                      <div className="flex items-center gap-2">
                        <Mail size={16} className="text-(--text-subtle)" />
                        {usuario.correo}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Shield size={16} className="text-(--accent-500)" />
                        <span className="text-(--text-secondary)">
                          {roleMap[usuario.rol?.toLowerCase() || "pasajero"] || usuario.rol || "Pasajero"}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-(--text-secondary)">
                      <div className="flex items-center gap-2">
                        <Phone size={16} className="text-(--text-subtle)" />
                        {usuario.telefono?.trim() ? usuario.telefono : <span className="text-(--text-subtle)">—</span>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Footer Stats */}
          <div className="px-6 py-4 border-t border-(--border) bg-gradient-to-r from-(--accent-600)/5 to-(--violet-500)/5">
            <p className="text-sm text-(--text-secondary)">
              Total de usuarios: <span className="font-bold text-(--accent-400)">{usuarios.length}</span>
            </p>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-(--accent-500)/30 bg-gradient-to-br from-(--accent-600)/5 to-(--violet-500)/5 py-16 px-6 animate-fade-in">
          <div className="mb-6 h-16 w-16 rounded-xl bg-gradient-to-br from-(--accent-600)/20 to-(--violet-500)/10 flex items-center justify-center animate-float">
            <Users size={32} className="text-(--accent-500)" />
          </div>
          <p className="text-center text-(--text) font-semibold mb-2 text-lg">No hay usuarios registrados</p>
          <p className="text-center text-(--text-secondary) text-sm max-w-xs">
            Los usuarios registrados aparecerán aquí
          </p>
        </div>
      )}
    </div>
  );
}
