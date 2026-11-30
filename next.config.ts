import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Imagem enxuta para o EasyPanel (Dockerfile copia .next/standalone).
  output: "standalone",
  poweredByHeader: false,
};

export default nextConfig;
