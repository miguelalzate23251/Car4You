"use client";

import { useParams } from "next/navigation";
import TableCRUD from "@/components/TableCRUD";

const tableConfig: Record<
  string,
  {
    titulo: string;
    columnas: Array<{ key: string; label: string }>;
    campos: Array<{ key: string; label: string; type?: string }>;
  }
> = {
  "tipos-roles": {
    titulo: "Tipos de Roles",
    columnas: [
      { key: "id_rol", label: "ID" },
      { key: "nombre", label: "Nombre" },
    ],
    campos: [
      { key: "nombre", label: "Nombre del Rol", type: "text" },
    ],
  },
  ciudades: {
    titulo: "Ciudades",
    columnas: [
      { key: "id_ciudad", label: "ID" },
      { key: "nombre", label: "Ciudad" },
      { key: "departamento", label: "Departamento" },
    ],
    campos: [
      { key: "nombre", label: "Nombre de la Ciudad", type: "text" },
      { key: "departamento", label: "Departamento", type: "text" },
    ],
  },
  "estados-pago": {
    titulo: "Estados de Pago",
    columnas: [
      { key: "id_estado", label: "ID" },
      { key: "nombre", label: "Nombre" },
    ],
    campos: [
      { key: "nombre", label: "Nombre del Estado", type: "text" },
    ],
  },
  "estados-reserva": {
    titulo: "Estados de Reserva",
    columnas: [
      { key: "id_estado", label: "ID" },
      { key: "nombre", label: "Nombre" },
    ],
    campos: [
      { key: "nombre", label: "Nombre del Estado", type: "text" },
    ],
  },
  "estados-viaje": {
    titulo: "Estados de Viaje",
    columnas: [
      { key: "id_estado", label: "ID" },
      { key: "nombre", label: "Nombre" },
    ],
    campos: [
      { key: "nombre", label: "Nombre del Estado", type: "text" },
    ],
  },
  "marcas-vehiculos": {
    titulo: "Marcas de Vehículos",
    columnas: [
      { key: "id_marca", label: "ID" },
      { key: "nombre", label: "Marca" },
    ],
    campos: [
      { key: "nombre", label: "Nombre de la Marca", type: "text" },
    ],
  },
  "metodos-pago": {
    titulo: "Métodos de Pago",
    columnas: [
      { key: "id_metodo", label: "ID" },
      { key: "nombre", label: "Nombre" },
    ],
    campos: [
      { key: "nombre", label: "Nombre del Método", type: "text" },
    ],
  },
};

export default function TablaDinamicaPage() {
  const params = useParams();
  const tabla = Array.isArray(params.tabla) ? params.tabla[0] : params.tabla;

  if (!tabla || !tableConfig[tabla as string]) {
    return (
      <div className="p-6 text-center">
        <h1 className="text-2xl font-bold text-(--danger)">Tabla no encontrada</h1>
        <p className="text-(--text-secondary) mt-2">La tabla que buscas no existe.</p>
      </div>
    );
  }

  const config = tableConfig[tabla as string];

  return (
    <TableCRUD
      tabla={tabla as string}
      titulo={config.titulo}
      columnas={config.columnas}
      campos={config.campos}
    />
  );
}
