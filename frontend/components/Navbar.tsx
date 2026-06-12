import NavbarClient from "./NavbarClient";
import type { SessionData } from "@/lib/types";
import { getSession } from "@/app/actions/auth";

export default async function Navbar() {
  const session: SessionData | null = await getSession();
  return <NavbarClient session={session} />;
}
