import type { NextConfig } from "next";

/**
 * Next.js отвечает только за клиентскую часть: все данные приходят из PHP REST API.
 * Адрес API задаётся переменной NEXT_PUBLIC_API_URL (см. .env.example).
 */
const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  agentRules: false,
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
