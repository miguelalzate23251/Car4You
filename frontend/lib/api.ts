/**
 * Cliente único para hablar con el backend Express.
 *
 * Centraliza la URL base y `credentials: "include"` (cookie de sesión httpOnly),
 * para no repetir `process.env.NEXT_PUBLIC_BACKEND_URL` ni el manejo de fetch en
 * cada página/hook. Devuelve el JSON ya parseado del backend
 * (forma `{ success, data?, message?, error? }`).
 *
 * Uso:
 *   const { success, data } = await apiGet(`/api/conductor/viajes/${uid}`);
 *   await apiPost("/api/pasajero/reservas", { id_viaje, id_pasajero });
 */

export const BACKEND_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:3001";

export interface ApiResult<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: { code: string; details?: unknown };
}

function url(path: string): string {
  return path.startsWith("http")
    ? path
    : `${BACKEND_URL}${path.startsWith("/") ? "" : "/"}${path}`;
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown
): Promise<ApiResult<T>> {
  try {
    const res = await fetch(url(path), {
      method,
      credentials: "include",
      headers: body != null ? { "Content-Type": "application/json" } : undefined,
      body: body != null ? JSON.stringify(body) : undefined,
    });
    const json = (await res.json().catch(() => ({}))) as ApiResult<T>;
    if (typeof json.success === "boolean") return json;
    return { success: res.ok, data: json as T };
  } catch {
    return { success: false, error: { code: "NETWORK_ERROR" }, message: "No se pudo conectar con el servidor." };
  }
}

export const apiGet = <T = any>(path: string) => request<T>("GET", path);
export const apiPost = <T = any>(path: string, body?: unknown) => request<T>("POST", path, body);
export const apiPut = <T = any>(path: string, body?: unknown) => request<T>("PUT", path, body);
export const apiDelete = <T = any>(path: string) => request<T>("DELETE", path);
