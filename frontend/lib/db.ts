/**
 * Stub: el frontend ya NO accede a Oracle directamente.
 *
 * En la arquitectura híbrida actual:
 *  - Toda la lógica de BD vive en el backend Express (`car4you/backend/`).
 *  - El frontend solo consume el backend vía `fetch` (REST con cookies httpOnly).
 *
 * Este archivo se conserva para compatibilidad con imports antiguos
 * (`EJEMPLOS_ORACLE.ts`, docs) pero cualquier llamada en runtime arrojará
 * un error explicando qué hacer en su lugar.
 */

export interface QueryResult {
  rows: Record<string, any>[];
  rowCount: number;
}

function notImplemented(): never {
  throw new Error(
    "frontend/lib/db.ts está deshabilitado. " +
      "Usa server actions o fetch al backend (BACKEND_URL/api/...) en su lugar."
  );
}

export async function query(
  _sql: string,
  _params: (string | number | boolean | null | undefined)[] = []
): Promise<QueryResult> {
  notImplemented();
}

export async function getClient(): Promise<never> {
  notImplemented();
}

export async function getPool(): Promise<never> {
  notImplemented();
}

export async function closePool(): Promise<void> {
  /* no-op */
}

export async function transaction(
  _operations: Array<{ sql: string; params?: (string | number | boolean | null)[] }>
): Promise<QueryResult[]> {
  notImplemented();
}

export default getPool;
