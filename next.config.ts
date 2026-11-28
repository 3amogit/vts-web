import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Lesson files are read from disk at request time, so make sure they are
  // bundled with the server code on any host (Vercel, Netlify, etc.).
  outputFileTracingIncludes: {
    "/**": ["./content/**/*"],
  },
};

export default nextConfig;
