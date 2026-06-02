import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Car images are locally-generated SVGs (/api/car-image/[id]); allow SVG
    // and skip optimization so they render with zero external dependencies.
    dangerouslyAllowSVG: true,
    contentDispositionType: "inline",
    unoptimized: true,
  },
};

export default nextConfig;
