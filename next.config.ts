import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "firebasestorage.googleapis.com", // ✅ Real Firebase image domain
      },
      {
        protocol: "https",
        hostname: "firebase.url", // ✅ Include this if your dev/test images use this hostname
      },
    ],
  },
};

export default nextConfig;
