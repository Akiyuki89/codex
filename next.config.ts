import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // `npm run build:estatico` gera a pasta `out`, que a Netlify publica sem servidor.
  output: process.env.CODEX_ESTATICO === "1" ? "export" : undefined,
  // Todo o conteúdo é local e gerado no build. `cacheComponents` fica desligado
  // para que `dynamicParams = false` devolva 404 real em slugs desconhecidos.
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
