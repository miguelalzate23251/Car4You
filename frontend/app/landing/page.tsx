import { redirect } from "next/navigation";

/**
 * /landing → / (canónica)
 *
 * Tras la fusión de landings, la home pasó a ser `/`.
 * Mantenemos esta ruta para no romper enlaces antiguos.
 */
export default function LandingRedirect(): never {
  redirect("/");
}
