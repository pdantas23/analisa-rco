import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Sora } from "next/font/google";
import "./globals.css";

// PROVISÓRIA: substituta web da Pacaembu/Setar do manual (fontes comerciais sem licença web).
const fonteMarca = Plus_Jakarta_Sans({ variable: "--fonte-marca", subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], display: "swap" });
// Títulos: Sora, geométrica e firme no peso extra negrito (provisória no lugar da Setar ExtraBold).
const fonteTitulo = Sora({ variable: "--fonte-titulo", subsets: ["latin"], weight: ["500", "600", "700", "800"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3600"),
  title: "Analisa, laboratório e clínica | Oeiras (PI)",
  description: "Exames laboratoriais e consultas em Oeiras desde 1999. Deixe seu contato e a Analisa chama você no WhatsApp.",
  openGraph: {
    title: "Analisa, laboratório e clínica",
    description: "Exames e consultas em Oeiras desde 1999, com calibragem diária dos equipamentos.",
    locale: "pt_BR",
    type: "website",
  },
};

export const viewport: Viewport = { themeColor: "#0059ad" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${fonteMarca.variable} ${fonteTitulo.variable}`}>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
