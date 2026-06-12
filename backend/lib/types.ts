export type UserRole = "pasajero" | "conductor" | "admin";

export type User = {
  id: string;
  nombre: string;
  correo: string;
  rol: UserRole;
};

export type SessionData = {
  userId: string;
  nombre: string;
  correo: string;
  rol: UserRole;
};

export type AuthResponse = {
  success: boolean;
  message: string;
  user?: User;
  error?: string;
};
