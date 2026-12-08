import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@electric-sql/pglite"],
  allowedDevOrigins: ["127.0.0.1", "localhost"],
  // The default bottom-left "N" badge sits on the RTL tab bar (اللوحة).
  devIndicators: false,
};

export default nextConfig;
