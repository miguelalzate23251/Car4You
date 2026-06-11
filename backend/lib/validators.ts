/**
 * Validadores de entrada para endpoints
 */

export interface ValidationError {
  field: string;
  message: string;
}

/**
 * Validar correo electrónico
 */
export function validateEmail(email: unknown): { valid: boolean; error?: string } {
  const emailStr = String(email).trim().toLowerCase();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(emailStr)) {
    return { valid: false, error: "Invalid email format" };
  }

  if (emailStr.length > 255) {
    return { valid: false, error: "Email too long" };
  }

  return { valid: true };
}

/**
 * Validar contraseña
 */
export function validatePassword(password: unknown): { valid: boolean; error?: string } {
  const passwordStr = String(password);

  if (passwordStr.length < 6) {
    return { valid: false, error: "Password must be at least 6 characters" };
  }

  if (passwordStr.length > 255) {
    return { valid: false, error: "Password too long" };
  }

  return { valid: true };
}

/**
 * Validar nombre
 */
export function validateName(name: unknown): { valid: boolean; error?: string } {
  const nameStr = String(name).trim();

  if (nameStr.length < 2) {
    return { valid: false, error: "Name must be at least 2 characters" };
  }

  if (nameStr.length > 255) {
    return { valid: false, error: "Name too long" };
  }

  return { valid: true };
}

/**
 * Validar ID de usuario
 */
export function validateUserId(userId: unknown): { valid: boolean; value?: number; error?: string } {
  try {
    const id = Number(userId);

    if (!Number.isInteger(id) || id <= 0) {
      return { valid: false, error: "Invalid user ID" };
    }

    return { valid: true, value: id };
  } catch {
    return { valid: false, error: "Invalid user ID format" };
  }
}

/**
 * Validar datos de vehículo
 */
export function validateVehicleData(data: any): { valid: boolean; errors?: ValidationError[] } {
  const errors: ValidationError[] = [];

  if (!data.marca || String(data.marca).trim().length === 0) {
    errors.push({ field: "marca", message: "Brand is required" });
  }

  if (!data.modelo || String(data.modelo).trim().length === 0) {
    errors.push({ field: "modelo", message: "Model is required" });
  }

  if (!data.placa || String(data.placa).trim().length === 0) {
    errors.push({ field: "placa", message: "License plate is required" });
  }

  if (data.placa && String(data.placa).length > 20) {
    errors.push({ field: "placa", message: "License plate too long" });
  }

  if (data.anio) {
    const year = Number(data.anio);
    const currentYear = new Date().getFullYear();

    if (!Number.isInteger(year) || year < 1900 || year > currentYear + 1) {
      errors.push({ field: "anio", message: "Invalid year" });
    }
  }

  if (data.capacidad) {
    const capacity = Number(data.capacidad);
    if (!Number.isInteger(capacity) || capacity < 1 || capacity > 20) {
      errors.push({ field: "capacidad", message: "Capacity must be between 1 and 20" });
    }
  }

  return {
    valid: errors.length === 0,
    errors: errors.length > 0 ? errors : undefined,
  };
}

/**
 * Validar datos de perfil de usuario
 */
export function validateProfileData(data: any): { valid: boolean; errors?: ValidationError[] } {
  const errors: ValidationError[] = [];

  if (data.nombre) {
    const nameValidation = validateName(data.nombre);
    if (!nameValidation.valid) {
      errors.push({ field: "nombre", message: nameValidation.error || "Invalid name" });
    }
  }

  if (data.correo) {
    const emailValidation = validateEmail(data.correo);
    if (!emailValidation.valid) {
      errors.push({ field: "correo", message: emailValidation.error || "Invalid email" });
    }
  }

  if (data.telefono && String(data.telefono).length > 20) {
    errors.push({ field: "telefono", message: "Phone number too long" });
  }

  if (data.documento && String(data.documento).length > 50) {
    errors.push({ field: "documento", message: "Document number too long" });
  }

  if (data.ciudad && String(data.ciudad).length > 100) {
    errors.push({ field: "ciudad", message: "City name too long" });
  }

  if (data.direccion && String(data.direccion).length > 255) {
    errors.push({ field: "direccion", message: "Address too long" });
  }

  return {
    valid: errors.length === 0,
    errors: errors.length > 0 ? errors : undefined,
  };
}

/**
 * Sanitizar string (remover caracteres peligrosos)
 */
export function sanitizeString(str: unknown): string {
  return String(str)
    .trim()
    .replace(/[<>]/g, "") // Remover < y >
    .substring(0, 1000); // Limitar longitud
}

/**
 * Validar número en rango
 */
export function validateNumberInRange(
  value: unknown,
  min: number,
  max: number
): { valid: boolean; value?: number; error?: string } {
  try {
    const num = Number(value);

    if (!Number.isInteger(num) || num < min || num > max) {
      return {
        valid: false,
        error: `Value must be between ${min} and ${max}`,
      };
    }

    return { valid: true, value: num };
  } catch {
    return { valid: false, error: "Invalid number" };
  }
}
