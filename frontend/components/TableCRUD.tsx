"use client";

import { useState, useEffect } from "react";
import { Plus, Trash2, Edit2, ArrowUpDown, AlertCircle, CheckCircle2, X } from "lucide-react";

interface TableRow {
  id: number;
  [key: string]: any;
}

interface SessionData {
  userId: number;
  nombre: string;
  correo: string;
  rol: string;
}

interface TableCRUDProps {
  tabla: string;
  titulo: string;
  columnas: Array<{ key: string; label: string }>;
  campos?: Array<{ key: string; label: string; type?: string }>;
}

export default function TableCRUD({
  tabla,
  titulo,
  columnas,
  campos,
}: TableCRUDProps) {
  const [data, setData] = useState<TableRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState<"ASC" | "DESC">("ASC");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [, setSession] = useState<SessionData | null>(null);
  const [displayTitulo, setDisplayTitulo] = useState(titulo);

  // Feedback en la app (sin alert/confirm nativos)
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<TableRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:3001";

  const flashSuccess = (msg: string) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(null), 2800);
  };

  // Cargar sesión desde /api/me (Next.js API route, lee la cookie httpOnly)
  useEffect(() => {
    const loadSession = async () => {
      try {
        const response = await fetch(`/api/me`, { credentials: "include" });
        const data = await response.json();
        if (data.success && data.data) setSession(data.data);
      } catch (error) {
        console.error("Error loading session:", error);
      } finally {
        setDisplayTitulo(titulo);
      }
    };
    loadSession();
  }, [tabla, titulo]);

  // Cargar datos
  const loadData = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(
        `${BACKEND_URL}/api/admin/tablas/${tabla}?sort=${sortOrder}`,
        { credentials: "include" }
      );
      const result = await response.json();
      if (result.success) {
        setData(result.data);
        setError(null);
      } else {
        setError(result.message || "No se pudieron cargar los datos");
      }
    } catch (err) {
      setError("Error al cargar los datos");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sortOrder]);

  const toggleSort = () => setSortOrder(sortOrder === "ASC" ? "DESC" : "ASC");

  const openCreate = () => {
    setActionError(null);
    setEditingId(null);
    setFormData({});
    setIsFormOpen(true);
  };

  const handleEdit = (row: TableRow) => {
    setActionError(null);
    setEditingId(row.id);
    const newFormData: Record<string, string> = {};
    if (campos) campos.forEach((campo) => { newFormData[campo.key] = row[campo.key] ?? ""; });
    setFormData(newFormData);
    setIsFormOpen(true);
  };

  // Crear / Actualizar
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError(null);
    setSubmitting(true);
    try {
      const method = editingId ? "PUT" : "POST";
      const url = editingId
        ? `${BACKEND_URL}/api/admin/tablas/${tabla}/${editingId}`
        : `${BACKEND_URL}/api/admin/tablas/${tabla}`;
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(formData),
      });
      const result = await response.json();
      if (result.success) {
        const wasEdit = editingId !== null;
        setIsFormOpen(false);
        setFormData({});
        setEditingId(null);
        await loadData();
        flashSuccess(wasEdit ? "Registro actualizado exitosamente" : "Registro creado exitosamente");
      } else {
        setActionError(result.message || "No se pudo guardar el registro");
      }
    } catch (err) {
      setActionError("Error de conexión al guardar los datos");
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  // Borrar (confirmación in-app)
  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setActionError(null);
    setDeleting(true);
    try {
      const response = await fetch(
        `${BACKEND_URL}/api/admin/tablas/${tabla}/${deleteTarget.id}`,
        { method: "DELETE", credentials: "include" }
      );
      const result = await response.json();
      if (result.success) {
        setDeleteTarget(null);
        await loadData();
        flashSuccess("Registro eliminado exitosamente");
      } else {
        setActionError(result.message || "No se pudo eliminar el registro");
        setDeleteTarget(null);
      }
    } catch (err) {
      setActionError("Error de conexión al eliminar");
      setDeleteTarget(null);
      console.error(err);
    } finally {
      setDeleting(false);
    }
  };

  const nombreDe = (row: TableRow | null) =>
    row ? String(row.nombre ?? row[columnas[1]?.key] ?? `#${row.id}`) : "";

  return (
    <div className="space-y-6">
      {/* Header Section with Gradient Background */}
      <div className="rounded-2xl overflow-hidden bg-gradient-to-br from-(--accent-600)/10 to-(--violet-500)/5 border border-(--border) p-6 md:p-8 animate-fade-in">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between md:gap-6">
          <div className="flex-1">
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-(--accent-400) to-(--violet-400) bg-clip-text text-transparent mb-2">
              {displayTitulo}
            </h1>
            <p className="text-(--text-secondary) text-base">
              Gestiona los registros de {displayTitulo.toLowerCase()} con facilidad
            </p>
          </div>
          <button
            onClick={openCreate}
            className="btn-base btn-primary gap-2 shrink-0 hover:shadow-lg hover:shadow-(--accent-600)/40 transform hover:scale-105 transition-all duration-300"
          >
            <Plus size={18} strokeWidth={2.5} />
            <span>Agregar</span>
          </button>
        </div>
      </div>

      {/* Banner de éxito */}
      {successMessage && (
        <div className="flex items-center gap-3 rounded-xl border border-(--success)/40 bg-(--success)/10 p-4 animate-fade-in">
          <CheckCircle2 className="h-5 w-5 flex-shrink-0 text-(--success)" />
          <p className="text-sm font-semibold text-(--success)">{successMessage}</p>
        </div>
      )}

      {/* Banner de error de acción (crear/editar/borrar) — fuera del formulario */}
      {actionError && !isFormOpen && (
        <div className="flex items-start gap-3 rounded-xl border border-(--danger)/40 bg-(--danger)/10 p-4 animate-fade-in">
          <AlertCircle className="h-5 w-5 flex-shrink-0 text-(--danger) mt-0.5" />
          <p className="text-sm font-medium text-(--danger) flex-1">{actionError}</p>
          <button onClick={() => setActionError(null)} className="text-(--text-subtle) hover:text-(--text)" aria-label="Cerrar">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Error de carga */}
      {error && (
        <div className="flex items-start gap-4 rounded-xl border border-(--danger)/40 bg-gradient-to-r from-(--danger)/10 to-(--danger)/5 p-5 animate-fade-in shadow-lg shadow-(--danger)/10">
          <div className="mt-1 h-6 w-6 rounded-full bg-(--danger)/20 flex items-center justify-center flex-shrink-0 animate-pulse">
            <div className="h-3 w-3 rounded-full bg-(--danger) animate-pulse" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-(--danger)">⚠️ Error al cargar datos</p>
            <p className="text-sm text-(--text-secondary) mt-1.5">{error}</p>
          </div>
        </div>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="flex items-center justify-center py-16 rounded-2xl bg-gradient-to-br from-(--accent-600)/5 to-(--violet-500)/5 border border-(--border) animate-fade-in">
          <div className="text-center">
            <div className="mx-auto w-14 h-14 rounded-xl bg-gradient-to-br from-(--accent-600)/20 to-(--violet-500)/10 flex items-center justify-center mb-4">
              <div className="w-7 h-7 rounded-full border-3 border-(--accent-600)/30 border-t-(--accent-500) animate-spin" />
            </div>
            <p className="text-(--text-secondary) font-medium">Cargando datos...</p>
            <p className="text-(--text-subtle) text-sm mt-1">Por favor espera un momento</p>
          </div>
        </div>
      )}

      {/* Table Section */}
      {!isLoading && data.length > 0 && (
        <div className="overflow-hidden rounded-2xl border border-(--border) bg-(--surface) animate-fade-in shadow-lg shadow-(--accent-600)/10">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-(--border) bg-gradient-to-r from-(--accent-600)/15 to-(--violet-500)/10">
                  {columnas.map((col) => (
                    <th
                      key={col.key}
                      className="px-6 py-4 text-left text-xs font-semibold text-(--text-secondary) uppercase tracking-wider"
                    >
                      <button
                        onClick={toggleSort}
                        className="flex items-center gap-2 text-(--text-secondary) hover:text-(--accent-500) transition-colors duration-200"
                        title={`Ordenar por ${col.label}`}
                      >
                        {col.label}
                        <ArrowUpDown size={14} strokeWidth={2} className="opacity-50" />
                      </button>
                    </th>
                  ))}
                  <th className="px-6 py-4 text-left text-xs font-semibold text-(--text-secondary) uppercase tracking-wider">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-(--border)">
                {data.map((row, idx) => (
                  <tr
                    key={row.id}
                    className="hover:bg-gradient-to-r hover:from-(--accent-600)/10 hover:to-(--violet-500)/5 transition-all duration-200 group border-b border-(--border)/50 hover:border-(--accent-500)/30"
                    style={{ animationDelay: `${idx * 0.05}s` }}
                  >
                    {columnas.map((col) => (
                      <td
                        key={col.key}
                        className="px-6 py-4 text-sm text-(--text-secondary) group-hover:text-(--text)"
                      >
                        {row[col.key]}
                      </td>
                    ))}
                    <td className="px-6 py-4 text-sm">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleEdit(row)}
                          className="p-2 rounded-lg text-(--text-secondary) hover:bg-(--accent-600)/10 hover:text-(--accent-500) transition-all duration-200"
                          title="Editar registro"
                          aria-label="Editar"
                        >
                          <Edit2 size={16} strokeWidth={2} />
                        </button>
                        <button
                          onClick={() => { setActionError(null); setDeleteTarget(row); }}
                          className="p-2 rounded-lg text-(--text-secondary) hover:bg-(--danger)/10 hover:text-(--danger) transition-all duration-200"
                          title="Eliminar registro"
                          aria-label="Eliminar"
                        >
                          <Trash2 size={16} strokeWidth={2} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !error && data.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-(--accent-500)/30 bg-gradient-to-br from-(--accent-600)/5 to-(--violet-500)/5 py-16 px-6 animate-fade-in hover:border-(--accent-500)/50 transition-all duration-300">
          <div className="mb-6 h-16 w-16 rounded-xl bg-gradient-to-br from-(--accent-600)/20 to-(--violet-500)/10 flex items-center justify-center animate-float">
            <Plus size={32} className="text-(--accent-500)" />
          </div>
          <p className="text-center text-(--text) font-semibold mb-2 text-lg">No hay registros aún</p>
          <p className="text-center text-(--text-secondary) text-sm max-w-xs">
            Comienza creando tu primer registro. Haz clic en el botón &quot;Agregar&quot; para empezar
          </p>
        </div>
      )}

      {/* Form Modal (Crear / Editar) */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-lg animate-fade-in">
          <div className="glass-panel rounded-2xl max-w-md w-full p-6 sm:p-8 max-h-[90vh] overflow-y-auto border-(--accent-500)/30 shadow-2xl shadow-(--accent-600)/20 animate-scale-in">
            {/* Header */}
            <div className="mb-6 pb-6 border-b border-(--border)">
              <h2 className="text-3xl font-bold bg-gradient-to-r from-(--accent-400) to-(--violet-400) bg-clip-text text-transparent mb-2">
                {editingId ? "Editar" : "Agregar"} {displayTitulo}
              </h2>
              <p className="text-(--text-secondary) text-sm">
                {editingId ? "Modifica los datos y guarda los cambios" : "Completa todos los campos requeridos"}
              </p>
            </div>

            {/* Error dentro del formulario */}
            {actionError && (
              <div className="mb-5 flex items-start gap-3 rounded-xl border border-(--danger)/40 bg-(--danger)/10 p-3.5 animate-fade-in">
                <AlertCircle className="h-4 w-4 flex-shrink-0 text-(--danger) mt-0.5" />
                <p className="text-sm font-medium text-(--danger)">{actionError}</p>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-5">
              {campos?.map((campo, idx) => (
                <div key={campo.key} className="group" style={{ animationDelay: `${idx * 0.1}s` }}>
                  <label className="block text-sm font-semibold text-(--text) mb-2.5 group-hover:text-(--accent-500) transition-colors">
                    {campo.label}
                    <span className="text-(--danger) ml-1">*</span>
                  </label>
                  {campo.type === "textarea" ? (
                    <textarea
                      value={formData[campo.key] !== undefined ? formData[campo.key] : ""}
                      onChange={(e) => setFormData({ ...formData, [campo.key]: e.target.value })}
                      className="w-full px-4 py-3 rounded-lg border border-(--border) bg-(--bg-secondary) text-(--text) placeholder-(--text-subtle) transition-all duration-200 hover:border-(--accent-500)/50 focus:border-(--accent-500) focus:bg-(--bg-tertiary) focus:ring-2 focus:ring-(--accent-500)/30 resize-vertical min-h-28 focus:shadow-lg focus:shadow-(--accent-600)/10"
                      rows={4}
                      placeholder={`Ingresa ${campo.label.toLowerCase()}...`}
                      required
                    />
                  ) : (
                    <input
                      type={campo.type || "text"}
                      value={formData[campo.key] !== undefined ? formData[campo.key] : ""}
                      onChange={(e) => setFormData({ ...formData, [campo.key]: e.target.value })}
                      className="w-full px-4 py-3 rounded-lg border border-(--border) bg-(--bg-secondary) text-(--text) placeholder-(--text-subtle) transition-all duration-200 hover:border-(--accent-500)/50 focus:border-(--accent-500) focus:bg-(--bg-tertiary) focus:ring-2 focus:ring-(--accent-500)/30 focus:shadow-lg focus:shadow-(--accent-600)/10"
                      placeholder={`Ingresa ${campo.label.toLowerCase()}...`}
                      required
                      autoFocus={idx === 0}
                    />
                  )}
                </div>
              ))}

              {/* Actions */}
              <div className="flex gap-3 pt-6 border-t border-(--border)">
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 btn-base btn-primary shadow-lg shadow-(--accent-600)/40 hover:shadow-(--accent-600)/60 transform hover:scale-105 hover:-translate-y-0.5 transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100"
                >
                  {submitting ? "Guardando..." : editingId ? "Actualizar" : "Guardar"}
                </button>
                <button
                  type="button"
                  onClick={() => { setIsFormOpen(false); setActionError(null); }}
                  className="flex-1 btn-base btn-secondary hover:scale-105 hover:-translate-y-0.5 transition-all duration-300"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de confirmación de borrado */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-lg animate-fade-in">
          <div className="glass-panel rounded-2xl max-w-sm w-full p-6 sm:p-7 border-(--danger)/30 shadow-2xl shadow-(--danger)/10 animate-scale-in">
            <div className="flex items-start gap-3 mb-2">
              <span className="grid place-items-center h-11 w-11 rounded-xl bg-(--danger)/15 text-(--danger) shrink-0">
                <Trash2 className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-xl font-bold text-(--text) m-0">Eliminar registro</h2>
                <p className="text-sm text-(--text-secondary) mt-1 m-0">Esta acción no se puede deshacer.</p>
              </div>
            </div>
            <p className="text-sm text-(--text-secondary) my-4">
              ¿Seguro que deseas eliminar <span className="font-bold text-(--text)">{nombreDe(deleteTarget)}</span>?
            </p>
            <div className="flex gap-3">
              <button
                onClick={confirmDelete}
                disabled={deleting}
                className="flex-1 btn-base text-white shadow-lg transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed"
                style={{ background: "linear-gradient(135deg,#EF4444,#DC2626)" }}
              >
                {deleting ? "Eliminando..." : "Sí, eliminar"}
              </button>
              <button
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className="flex-1 btn-base btn-secondary"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
