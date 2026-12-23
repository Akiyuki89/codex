import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
