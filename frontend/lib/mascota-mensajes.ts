/**
 * Mensajes contextuales de la mascota (Robi 🤖) según la ruta actual.
 * `saludo` se muestra al entrar; `tips` rotan cuando el usuario está inactivo.
 */

export interface MascotaContenido {
  saludo: string;
  tips: string[];
}

interface RutaConfig extends MascotaContenido {
  /** Prefijo de ruta al que aplica (se elige el más específico que coincida). */
  match: string;
}

const RUTAS: RutaConfig[] = [
  {
    match: "/dashboard/pasajero/reservas",
    saludo: "Aquí están tus reservas. ¿Quieres escribirle a tu conductor?",
    tips: [
      "Puedes chatear con el conductor desde cada reserva 💬",
      "Cancela una reserva si tus planes cambian.",
      "Revisa la hora de salida para no llegar tarde ⏰",
    ],
  },
  {
    match: "/dashboard/pasajero/logros",
    saludo: "¡Mira tus logros! Cada viaje suma puntos 🏆",
    tips: [
      "Mantén una buena calificación para ganar más puntos ⭐",
      "Completa viajes para subir de nivel.",
      "¿Ya desbloqueaste 'Amigo del Medio Ambiente'? 💚",
    ],
  },
  {
    match: "/dashboard/pasajero",
    saludo: "¡Hola! Busca tu próximo viaje o míralo en el mapa 🗺️",
    tips: [
      "Escribe tu origen y destino para encontrar viajes.",
      "Revisa el mapa para ver las rutas disponibles.",
      "Cuando reserves, podrás chatear con tu conductor 💬",
    ],
  },
  {
    match: "/dashboard/conductor/logros",
    saludo: "¡Tus logros como conductor! Sigue sumando 🏆",
    tips: [
      "Publica viajes para ganar puntos y subir de nivel.",
      "Una buena calificación te da insignias especiales ⭐",
    ],
  },
  {
    match: "/dashboard/conductor/pasajeros",
    saludo: "Estos son tus pasajeros. ¡Salúdalos por el chat! 💬",
    tips: [
      "Coordina el punto de encuentro con tus pasajeros.",
      "Responder rápido mejora tu reputación 😊",
    ],
  },
  {
    match: "/dashboard/conductor",
    saludo: "¡Publica un viaje y empieza a generar ingresos! 🚗",
    tips: [
      "Llena origen, destino y precio para publicar.",
      "Mira la vista previa de tu ruta en el mapa.",
      "Revisa tus logros para ver tu progreso 🏆",
    ],
  },
  {
    match: "/dashboard/admin",
    saludo: "Panel de control listo. Gestiona usuarios y viajes 🛡️",
    tips: [
      "Revisa las solicitudes pendientes de cambio de rol.",
      "Consulta las métricas globales de la plataforma.",
    ],
  },
  {
    match: "/pasajeros",
    saludo: "¿Buscas viaje? Te muestro cómo ahorrar siendo pasajero 🚗",
    tips: [
      "Hasta 60% más barato que un taxi 💸",
      "Reservas en segundos y chateas con tu conductor 💬",
      "Conductores verificados y calificados ⭐",
    ],
  },
  {
    match: "/conductores",
    saludo: "¿Tienes carro? Aprovecha los asientos vacíos y genera ingresos 🚘",
    tips: [
      "Tú eliges horario, ruta y precio.",
      "Cubre la gasolina compartiendo el camino ⛽",
      "Recibe pagos seguros y buenas calificaciones ⭐",
    ],
  },
  {
    match: "/registro",
    saludo: "¡Crea tu cuenta! Elige tu rol y empieza 🤖",
    tips: [
      "Puedes registrarte como Pasajero, Conductor o Admin.",
      "El color cambia según el rol que elijas 🎨",
    ],
  },
  {
    match: "/login",
    saludo: "¡Bienvenido de vuelta! Inicia sesión para continuar 👋",
    tips: ["¿Olvidaste tu contraseña? Pronto podrás recuperarla."],
  },
  {
    match: "/",
    saludo: "¡Hola! Soy Robi 🤖. ¿Listo para tu primer viaje?",
    tips: [
      "Regístrate gratis en menos de un minuto ✨",
      "Comparte el camino y ahorra hasta un 60% 💰",
      "Mira cómo funciona en solo 3 pasos 👇",
    ],
  },
];

/** Frases divertidas que Robi suelta al hacer clic en él (rotan al azar). */
export const REACCIONES: string[] = [
  "¡Hey! ¿Listo para tu próximo viaje? 🚗",
  "Beep boop… ¡soy tu copiloto! 🤖",
  "Pst… compartir el camino es más barato y más divertido 😉",
  "¿Sabías que ahorras hasta un 60%? 💸",
  "¡Vamos! Regístrate gratis y te muestro todo ✨",
  "Cada viaje compartido = menos CO₂ 🌱",
  "Estoy aquí si necesitas ayuda 💙",
];

/** Mensaje cuando el usuario baja bastante en la página (cerca del CTA). */
export const MENSAJE_SCROLL = "¡Te está gustando! Regístrate gratis y empieza 🎉";

/** Devuelve el contenido de la mascota para una ruta (match por prefijo más largo). */
export function getMascotaContenido(pathname: string): MascotaContenido {
  const ruta =
    RUTAS.filter((r) => pathname === r.match || pathname.startsWith(r.match))
      .sort((a, b) => b.match.length - a.match.length)[0] ?? RUTAS[RUTAS.length - 1];
  return { saludo: ruta.saludo, tips: ruta.tips };
}
