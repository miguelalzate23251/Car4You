import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google";
import ThemeProvider from "../components/ThemeProvider";
import PandaMascot from "../components/PandaMascot";
import StarBackground from "../components/StarBackground";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
  weight: ["400", "500", "600", "700", "800"],
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
  weight: ["500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Car4You — Viajes Compartidos Premium",
  description:
    "La plataforma moderna y segura para compartir viajes. Conecta, ahorra y viaja con tu comunidad.",
  authors: [{ name: "Car4You Team" }],
  keywords: ["viajes compartidos", "transporte", "carpooling", "movilidad"],
  icons: { icon: "/favicon.ico" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="es"
      className={`${plusJakartaSans.variable} ${spaceGrotesk.variable} h-full antialiased scroll-smooth`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col font-sans bg-(--bg) text-(--text)">
        <ThemeProvider>
          <StarBackground />
          <div className="relative flex flex-col min-h-screen" style={{ zIndex: 1 }}>
            {children}
            <PandaMascot />
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
