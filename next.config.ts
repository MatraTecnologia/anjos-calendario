import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Docker define NEXT_OUTPUT=standalone; no Windows (Abrir calendario.bat) segue o build normal
  output: process.env.NEXT_OUTPUT === "standalone" ? "standalone" : undefined,
  // o material (fotos/vídeos) é montado como volume: nunca entra no build
  outputFileTracingExcludes: { "*": ["./material/**/*", "./.omc/**/*", "./jks-limpeza/**/*"] },
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
